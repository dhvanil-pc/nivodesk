'use strict';
/* Live tasks. Notion is the only home of a task: every change goes to Notion
   first, and the copy kept in the data folder just makes the app open fast. */

const crypto = require('crypto');
const store = require('./store');
const schemas = require('./schema');
const { call } = require('./notion-client');
const { env, notionId, AppError, wall, moment, stamp } = require('./config');

const PAGE = 100;
const MAX_PAGES = 30;

const cacheKey = () => crypto.createHash('sha256').update(env('NOTION_API_KEY') + '|' + notionId(env('NOTION_DATABASE_ID'))).digest('hex');
const plain = (rich) => rich.map((r) => r.plain_text).join('').trim();

/** The saved copy, or null when there is none for these Notion details. */
function cached() {
  const c = store.read('tasks');
  return c && c.key === cacheKey() ? c : null;
}

async function reading(method, path, body) {
  try {
    return await call(method, path, body);
  } catch (e) {
    throw e.code === 'err.permission' ? new AppError('err.read', 502) : e;
  }
}

/** NOTION_DATABASE_ID can be a database or one of its data sources. */
async function findSource() {
  let id = notionId(env('NOTION_DATABASE_ID'));
  let others = 0;
  let url = '';
  try {
    const db = await reading('GET', 'databases/' + id);
    if (!db.data_sources || !db.data_sources.length) throw new AppError('err.database', 502);
    id = db.data_sources[0].id;
    others = db.data_sources.length - 1;
    url = db.url || '';
  } catch (e) {
    if (!['err.database', 'err.rejected'].includes(e.code)) throw e;
  }
  let ds;
  try {
    ds = await reading('GET', 'data_sources/' + id);
  } catch (e) {
    throw e.code === 'err.rejected' ? new AppError('err.database', 502) : e;
  }
  return { id: ds.id, name: plain(ds.title || []), url: url || ds.url || '', others, properties: ds.properties };
}

/** When projects live in their own database, read their names. */
async function addProjects(schema) {
  const f = schema.fields.project;
  if (!f || f.type !== 'relation') return;
  try {
    let cursor = null;
    for (let i = 0; i < 5; i++) {
      const res = await reading('POST', 'data_sources/' + f.source + '/query', { page_size: PAGE, ...(cursor ? { start_cursor: cursor } : {}) });
      for (const page of res.results) {
        const t = Object.values(page.properties || {}).find((p) => p.type === 'title');
        f.options.push({ id: page.id, name: (t && plain(t.title)) || 'Untitled project', color: 'default' });
      }
      cursor = res.has_more ? res.next_cursor : null;
      if (!cursor) break;
    }
  } catch (e) {
    if (!(e instanceof AppError)) throw e;
    // The projects database is not shared with the connection. Tasks still work.
    f.blocked = true;
  }
  f.options.sort((a, b) => a.name.localeCompare(b.name));
}

async function runSync() {
  const started = Date.now();
  const key = cacheKey();
  const source = await findSource();
  const choices = (store.read('fields') || {})[key] || {};
  const schema = schemas.build(source.properties, choices);
  await addProjects(schema);

  const tasks = new Map();
  let cursor = null;
  let more = false;
  for (let i = 0; i < MAX_PAGES; i++) {
    const res = await reading('POST', 'data_sources/' + source.id + '/query', {
      page_size: PAGE,
      sorts: [{ timestamp: 'last_edited_time', direction: 'descending' }],
      ...(cursor ? { start_cursor: cursor } : {})
    });
    for (const page of res.results) {
      if ((!page.object || page.object === 'page') && page.properties) tasks.set(page.id, toTask(page, schema));
    }
    more = !!res.has_more;
    cursor = res.next_cursor;
    if (!more || !cursor) break;
  }
  return store.change('tasks', null, (old) => {
    // A newer sync (new field matches, for example) may have finished first.
    if (old && old.key === key && old.synced > started) return old;
    // A task changed here while the sync was running is newer than what the sync read.
    if (old && old.key === key) for (const t of old.tasks) if (t.at >= started) tasks.set(t.id, t);
    return {
      key, synced: started, schema, partial: more,
      source: { id: source.id, name: source.name, url: source.url, others: source.others },
      tasks: [...tasks.values()]
    };
  });
}

// Two devices asking at the same moment share one sync.
let running = null;
function sync() {
  const key = cacheKey();
  if (!running || running.key !== key) {
    const mine = { key };
    mine.promise = runSync().finally(() => { if (running === mine) running = null; });
    running = mine;
  }
  return running.promise;
}

function choose(choices) {
  const key = cacheKey();
  store.change('fields', {}, (all) => {
    if (Object.keys(choices).length) all[key] = choices; else delete all[key];
    return all;
  });
  running = null; // a sync already under way used the old choices
  return sync();
}

function prop(page, field) {
  const p = field && Object.values(page.properties).find((x) => x.id === field.id && x.type === field.type);
  return p ? p[p.type] : null;
}

/** A Notion time, moved to the app's time zone. Dates without a time stay as they are. */
function point(value, zone) {
  if (!value) return null;
  if (value.length === 10) return { day: value, time: null };
  const ms = /(Z|[+-]\d\d:?\d\d)$/.test(value) ? Date.parse(value) : moment(value.slice(0, 10), value.slice(11, 19), zone || undefined);
  return wall(ms);
}

/** A range gives a start and a due date. A single date is the due date. */
function dates(raw) {
  if (!raw || !raw.start) return [null, null];
  const a = point(raw.start, raw.time_zone);
  const b = point(raw.end, raw.time_zone);
  return b ? [a, b] : [null, a];
}

function toTask(page, schema) {
  const f = schema.fields;
  const t = {
    id: page.id, title: plain(prop(page, f.title) || []), url: page.url || '',
    status: null, priority: null, projects: [], start: null, due: null, time: null
  };
  for (const k of ['status', 'priority']) {
    const v = prop(page, f[k]);
    if (f[k] && f[k].type === 'checkbox') t[k] = v ? 'true' : 'false';
    else if (v) t[k] = v.id;
  }
  const v = prop(page, f.project);
  if (v) t.projects = (Array.isArray(v) ? v : [v]).map((o) => o.id);
  const [start, due] = dates(prop(page, f.date));
  if (start) t.start = start.day;
  if (due) { t.due = due.day; t.time = due.time; }
  return t;
}

/** Move a date but keep the parts the person did not touch: the time of day and the range. */
function newDate(old, start, due) {
  if (!due) return null;
  const [a, b] = dates(old);
  const time = b ? b.time : null;
  const end = time ? stamp(due, time) : due;
  if (!start) return { start: end, end: null };
  const begin = time ? stamp(start, (a && a.time) || time) : start;
  if (time && Date.parse(begin) >= Date.parse(end)) return { start: end, end: null };
  return { start: begin, end };
}

/** Turn checked form values into Notion properties. Only changed fields are sent. */
function properties(input, schema, page) {
  const f = schema.fields;
  const out = {};
  if ('title' in input) out[f.title.id] = { title: [{ type: 'text', text: { content: input.title } }] };
  for (const k of ['status', 'priority']) {
    if (!(k in input) || !f[k]) continue;
    out[f[k].id] = f[k].type === 'checkbox' ? { checkbox: input[k] === 'true' }
      : { [f[k].type]: input[k] === null ? null : { id: input[k] } };
  }
  if ('project' in input && f.project) {
    const one = input.project === null ? null : { id: input.project };
    out[f.project.id] = { [f.project.type]: f.project.type === 'select' ? one : (one ? [one] : []) };
  }
  if ('due' in input && f.date) out[f.date.id] = { date: newDate(page ? prop(page, f.date) : null, input.start, input.due) };
  return out;
}

function keep(page, schema) {
  const task = { ...toTask(page, schema), at: Date.now() };
  store.change('tasks', null, (c) => {
    if (c) c.tasks = [task, ...c.tasks.filter((t) => t.id !== task.id)];
    return c;
  });
  return task;
}

async function create(input) {
  const c = cached() || await sync();
  return keep(await call('POST', 'pages', {
    parent: { type: 'data_source_id', data_source_id: c.source.id },
    properties: properties(input, c.schema)
  }, false), c.schema);
}

async function update(id, input) {
  const c = cached() || await sync();
  let page = null;
  try {
    if ('due' in input || 'project' in input) {
      page = await call('GET', 'pages/' + id);
      if ('project' in input && toTask(page, c.schema).projects.length > 1) throw new AppError('err.readonly', 409);
    }
    page = await call('PATCH', 'pages/' + id, { properties: properties(input, c.schema, page) });
  } catch (e) {
    throw e.code === 'err.database' ? new AppError('err.gone', 404) : e;
  }
  if (page.in_trash) throw new AppError('err.gone', 404);
  return keep(page, c.schema);
}

module.exports = { cached, sync, choose, create, update };
