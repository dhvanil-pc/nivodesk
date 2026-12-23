'use strict';
/* Works out which Notion property is the status, priority, due date and project.
   Nothing is fixed: it reads the property types and names, and the person can
   change any match in Settings.
   The result ("schema") is the same shape for Notion and for demo mode. */

const TYPES = {
  status: ['status', 'select', 'checkbox'],
  priority: ['select', 'status'],
  date: ['date'],
  project: ['select', 'multi_select', 'relation']
};

const NAMES = {
  status: [/^status$/i, /status|state|stage|progress/i, /^(done|completed?|finished)\??$/i],
  priority: [/^priority$/i, /priority|urgency|importance/i],
  date: [/^(due|due date|deadline)$/i, /due|deadline/i, /^(date|when|timeline|schedule)$/i, /date|when|timeline|schedule|day/i],
  project: [/^projects?$/i, /project/i, /^(client|area|category|goal)s?$/i]
};

function rank(name) {
  const n = name.toLowerCase();
  if (/urgent|critical|highest|asap|\bp0\b/.test(n)) return 0;
  if (/high|important|\bp1\b/.test(n)) return 1;
  if (/med|normal|\bp2\b/.test(n)) return 2;
  if (/lowest|\bp4\b|someday/.test(n)) return 4;
  if (/low|\bp3\b/.test(n)) return 3;
  return 9;
}

function guess(field, fit) {
  if (field === 'status') {
    // A real Notion status property always wins.
    const real = fit.filter((p) => p.type === 'status');
    if (real.length) fit = real;
  }
  if (field === 'date') fit = fit.filter((p) => !/created|completed|finished|closed|edited|updated|^done/i.test(p.name));
  for (const re of NAMES[field]) {
    const hit = fit.find((p) => re.test(p.name));
    if (hit) return hit;
  }
  if (field === 'status' && fit.length && fit[0].type === 'status') return fit[0];
  if (field === 'date' && fit.length) return fit[0];
  if (field === 'priority') {
    return fit.find((p) => p.raw[p.type].options.filter((o) => rank(o.name) < 9).length >= 2
      && !/effort|size|energy|impact|cost/i.test(p.name)) || null;
  }
  return null;
}

/** Sort each status option into todo, doing or done. */
function groups(out, raw, done) {
  const byId = {};
  (raw.groups || []).forEach((g, i) => {
    const name = g.name.toLowerCase();
    let key = ['todo', 'doing', 'done'][i] || 'doing';
    if (/^(complete|done)/.test(name)) key = 'done';
    else if (/^in.?progress/.test(name)) key = 'doing';
    else if (/^to.?do/.test(name)) key = 'todo';
    for (const id of g.option_ids) byId[id] = key;
  });
  for (const o of out.options) {
    let g = byId[o.id];
    if (!g) {
      if (/\b(not|un)[ -]?(started|done|finished|complete)|incomplete|to.?do|backlog|inbox|later|next/i.test(o.name)) g = 'todo';
      else if (/\b(done|completed?|finished|closed|shipped|cancell?ed|archived?)\b/i.test(o.name)) g = 'done';
      else if (/progress|doing|started|active|review|wip|working|block|hold|waiting|testing/i.test(o.name)) g = 'doing';
      else g = 'todo';
    }
    o.group = o.id === done ? 'done' : g;
  }
  // Keep Notion's own order inside each group: todo, doing, done.
  const of = (g) => out.options.filter((o) => o.group === g);
  out.options = [...of('todo'), ...of('doing'), ...of('done')];
  const ends = of('done');
  const end = ends.find((o) => o.id === done) || ends.find((o) => /^(done|completed?)$/i.test(o.name)) || ends[0];
  const starts = of('todo');
  const start = starts.find((o) => raw.default_option && (o.name === raw.default_option || o.id === raw.default_option)) || starts[0];
  out.done = end ? end.id : null;
  out.first = start ? start.id : null;
  return out;
}

function describe(field, p, done) {
  const out = { id: p.id, name: p.name, type: p.type };
  if (p.type === 'date') return out;
  if (p.type === 'relation') {
    out.source = p.raw.relation.data_source_id || '';
    out.options = [];
    return out;
  }
  if (p.type === 'checkbox') {
    out.options = [
      { id: 'false', name: 'To do', color: 'gray', group: 'todo' },
      { id: 'true', name: 'Done', color: 'green', group: 'done' }
    ];
    out.done = 'true';
    out.first = 'false';
    return out;
  }
  out.options = p.raw[p.type].options.map((o) => ({ id: o.id, name: o.name, color: o.color || 'default' }));
  if (field === 'priority') {
    out.options.forEach((o, i) => { const r = rank(o.name); o.rank = r < 9 ? r : 10 + i; });
    out.options.sort((a, b) => a.rank - b.rank);
  }
  return field === 'status' ? groups(out, p.raw[p.type], done) : out;
}

/**
 * @param props    the data source's properties, straight from Notion
 * @param choices  matches picked in Settings: field -> property id, '' for not used
 */
function build(props, choices = {}) {
  const list = Object.keys(props).map((name) => ({ id: props[name].id, name: props[name].name || name, type: props[name].type, raw: props[name] }));
  const schema = { fields: {}, choices: {} };
  const used = [];
  const title = list.find((p) => p.type === 'title');
  schema.fields.title = { id: title.id, name: title.name, type: 'title' };
  for (const field of Object.keys(TYPES)) {
    const fit = list.filter((p) => TYPES[field].includes(p.type));
    schema.choices[field] = fit.map((p) => ({ id: p.id, name: p.name }));
    let pick = choices[field] ? fit.find((p) => p.id === choices[field]) : null;
    if (!pick && choices[field] !== '') pick = guess(field, fit.filter((p) => !used.includes(p.id)));
    if (pick) used.push(pick.id);
    schema.fields[field] = pick ? describe(field, pick, choices.done || '') : null;
  }
  return schema;
}

const option = (field, id) => (field && field.options ? field.options.find((o) => o.id === id) || null : null);

module.exports = { build, option };
