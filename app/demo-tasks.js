'use strict';
/* Sample tasks for demo mode. They live in the data folder and never reach Notion.
   Sample dates count from today, so the demo always looks current. */

const crypto = require('crypto');
const store = require('./store');
const { today, AppError } = require('./config');

const MAX = 200;
const o = (id, name, color, more) => ({ id, name, color, ...more });

const SCHEMA = {
  fields: {
    title: { id: 'title', name: 'Task name', type: 'title' },
    status: {
      id: 's', name: 'Status', type: 'status', first: 'todo', done: 'done', options: [
        o('todo', 'To do', 'yellow', { group: 'todo' }), o('doing', 'In progress', 'blue', { group: 'doing' }),
        o('blocked', 'Blocked', 'red', { group: 'doing' }), o('done', 'Done', 'green', { group: 'done' })]
    },
    priority: {
      id: 'p', name: 'Priority', type: 'select', options: [
        o('high', 'High', 'red', { rank: 1 }), o('medium', 'Medium', 'yellow', { rank: 2 }), o('low', 'Low', 'gray', { rank: 3 })]
    },
    date: { id: 'd', name: 'Due date', type: 'date' },
    project: {
      id: 'j', name: 'Project', type: 'select', options: [
        o('admin', 'Admin', 'gray'), o('client', 'Client work', 'blue'), o('sales', 'Sales', 'orange'), o('website', 'Website', 'purple')]
    }
  },
  choices: {}
};

// name, project, status, priority, day counted from today
const ROWS = [
  ['Send the revised proposal to the dental clinic', 'sales', 'todo', 'high', -2],
  ['Get calendar access from the salon owner', 'client', 'blocked', 'medium', -1],
  ['Fix the missed call text for the clinic demo', 'client', 'doing', 'high', 0],
  ['Test the booking flow from start to finish', 'client', 'todo', 'high', 0],
  ['Write the FAQ answers for the services page', 'website', 'doing', 'medium', 0],
  ['Reply to two new leads from the contact form', 'sales', 'todo', 'medium', 0],
  ["Send this month's invoices", 'admin', 'done', 'high', 0],
  ['Check the website contact form on a phone', 'website', 'done', 'low', 0],
  ["Prepare questions for tomorrow's sales call", 'sales', 'todo', 'high', 1],
  ['Record a short demo video for the homepage', 'website', 'todo', 'medium', 3],
  ['Write a handover guide for the reminder system', 'client', 'todo', 'medium', 5],
  ['Compare the cost of three text message services', 'admin', 'todo', 'low', null],
  ['Set up review requests after each appointment', 'client', 'done', 'medium', -1],
  ['Update the price list with the new setup fee', 'sales', 'done', 'low', -3]
];

const samples = () => ROWS.map((r, i) => ({ id: 'demo-' + (i + 1), title: r[0], projects: [r[1]], status: r[2], priority: r[3], rel: r[4], start: null, due: null }));
const sampleTitle = (n) => ROWS[n - 1][0];

function show(task) {
  const { rel, ...t } = task;
  if (typeof rel === 'number') t.due = today(rel);
  return { url: '', time: null, ...t };
}

function cached() {
  return {
    synced: Date.now(), schema: SCHEMA, partial: false,
    source: { name: 'Sample tasks', url: '', others: 0 },
    tasks: store.read('demo-tasks', samples()).map(show)
  };
}

function apply(task, input) {
  const t = { ...task };
  for (const k of ['title', 'status', 'priority']) if (k in input) t[k] = input[k];
  if ('project' in input) t.projects = input.project === null ? [] : [input.project];
  if ('due' in input) { t.start = input.start; t.due = input.due; delete t.rel; }
  return t;
}

async function create(input) {
  const t = apply({ id: 'demo-' + crypto.randomBytes(6).toString('hex'), title: '', projects: [], status: 'todo', priority: null, start: null, due: null }, input);
  store.change('demo-tasks', samples(), (all) => [t, ...all].slice(0, MAX));
  return show(t);
}

async function update(id, input) {
  let found = null;
  store.change('demo-tasks', samples(), (all) => all.map((t) => (t.id === id ? (found = apply(t, input)) : t)));
  if (!found) throw new AppError('err.gone', 404);
  return show(found);
}

module.exports = { cached, sync: async () => cached(), create, update, sampleTitle };
