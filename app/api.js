'use strict';
/* Every request from the screens comes through here. */

const auth = require('./auth');
const store = require('./store');
const focus = require('./focus');
const notion = require('./notion-tasks');
const demoTasks = require('./demo-tasks');
const message = require('./messages');
const { option } = require('./schema');
const { AppError, HOSTED, VERSION, setupProblem, hasEnvFile, appZone, offsetAt, today, isDay, cutText } = require('./config');

const ACTIONS = {
  GET: ['boot', 'tasks', 'focus', 'stats'],
  POST: ['sign-in', 'sign-out', 'task', 'session', 'goal', 'fields', 'demo-reset']
};

function boot(signedIn) {
  // A visitor who is not signed in learns only whether sign-in is ready to use.
  if (!signedIn) {
    const ready = auth.configured();
    return { signedIn, ready, message: ready ? '' : message('setup.signin') };
  }
  const problem = setupProblem();
  return {
    signedIn, password: true, version: VERSION, problem, message: problem ? message(problem) : '',
    env: hasEnvFile(), hosted: HOSTED, storage: store.ready(),
    time: { now: Date.now(), offset: offsetAt(Date.now()), zone: appZone() }
  };
}

const taskOut = ({ at, ...t }) => t;
const tasksOut = (c) => ({
  synced: c.synced, schema: c.schema, partial: c.partial, tasks: c.tasks.map(taskOut),
  source: { name: c.source.name, url: c.source.url, others: c.source.others }
});

/** Check what the form sent against the properties that really exist. */
function checkTask(input, schema, isNew) {
  const f = schema.fields;
  const out = {};
  if (isNew || 'title' in input) {
    const title = typeof input.title === 'string' ? cutText(input.title, 1000) : '';
    if (!title) throw new AppError('check.name', 422);
    if (Array.from(title).length > 200) throw new AppError('check.name.long', 422);
    out.title = title;
  }
  for (const k of ['status', 'priority', 'project']) {
    if (!(k in input) || !f[k]) continue;
    const v = input[k] === '' ? null : input[k];
    if (v !== null && (typeof v !== 'string' || !option(f[k], v))) throw new AppError('err.rejected', 422);
    if (isNew && v === null) continue; // Let Notion use its own default.
    out[k] = v;
  }
  if (f.date && ('due' in input || 'start' in input)) {
    const start = input.start || null;
    const due = input.due || null;
    if ((start && !isDay(start)) || (due && !isDay(due))) throw new AppError('check.date', 422);
    if (start && !due) throw new AppError('check.start.only', 422);
    if (start && start > due) throw new AppError('check.dates', 422);
    if (!isNew || due) {
      out.start = start === due ? null : start;
      out.due = due;
    }
  }
  if (!Object.keys(out).length) throw new AppError('err.rejected', 422);
  return out;
}

async function handle(req, res, query, input) {
  const action = query.get('do') || '';
  if (!(ACTIONS[req.method] || []).includes(action)) throw new AppError('err.notfound', 404);
  // Other websites cannot send this header, so they cannot act as the owner.
  if (req.method === 'POST' && !req.headers['x-nivodesk']) throw new AppError('err.unexpected', 403);
  if (/^(cross-site|same-site)$/.test(req.headers['sec-fetch-site'] || '')) throw new AppError('err.unexpected', 403);

  const signedIn = auth.signedIn(req, res);
  if (action === 'boot') return boot(signedIn);
  if (action === 'sign-in') {
    if (typeof input.email !== 'string' || !input.email.trim()) throw new AppError('sign.email', 422);
    if (typeof input.password !== 'string' || !input.password) throw new AppError('sign.empty', 422);
    auth.signIn(req, res, input.email, input.password);
    return {};
  }
  if (action === 'sign-out') {
    auth.signOut(req, res);
    return {};
  }
  if (!signedIn) throw new AppError('sign.expired', 401);

  const demo = query.get('mode') === 'demo';
  if (!demo) {
    const problem = setupProblem();
    if (problem) throw new AppError(problem, 409);
  }
  const tasks = demo ? demoTasks : notion;

  switch (action) {
    case 'tasks': {
      const saved = tasks.cached();
      if (query.has('saved') && saved) return { data: tasksOut(saved) };
      try {
        return { data: tasksOut(await tasks.sync()) };
      } catch (e) {
        if (!saved || !(e instanceof AppError)) throw e;
        return { data: tasksOut(saved), problem: { code: e.code, message: message(e.code) } };
      }
    }
    case 'task': {
      const id = typeof input.id === 'string' && /^[A-Za-z0-9-]{1,60}$/.test(input.id) ? input.id : '';
      const now = tasks.cached() || await tasks.sync();
      const clean = checkTask(input, now.schema, !id);
      return { task: taskOut(id ? await tasks.update(id, clean) : await tasks.create(clean)) };
    }
    case 'fields': {
      if (demo) throw new AppError('err.unexpected', 409);
      const choices = {};
      for (const k of ['status', 'priority', 'date', 'project', 'done']) {
        if (typeof input[k] === 'string') choices[k] = cutText(input[k], 100);
      }
      return { data: tasksOut(await notion.choose(choices)) };
    }
    case 'session':
      return { session: focus.save(demo, input), stats: focus.stats(demo) };
    case 'goal':
      if (demo) throw new AppError('err.unexpected', 409);
      focus.setGoal(input.hours);
      return { stats: focus.stats(demo) };
    case 'stats':
      return { stats: focus.stats(demo) };
    case 'focus': {
      const from = query.get('from') || today(-6);
      const to = query.get('to') || today();
      if (!isDay(from) || !isDay(to)) throw new AppError('check.date', 422);
      if (from > to) throw new AppError('history.range.error', 422);
      return { sessions: focus.between(demo, from < '2020-01-01' ? '2020-01-01' : from, to > today(1) ? today(1) : to) };
    }
    default: // demo-reset
      if (demo) store.removeDemo();
      return {};
  }
}

module.exports = { handle };
