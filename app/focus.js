'use strict';
/* Finished focus sessions: one small file per month in the data folder.
   A session counts for the day it finished, in the app's time zone. */

const store = require('./store');
const demoTasks = require('./demo-tasks');
const { AppError, wall, moment, today, addDays, cutText } = require('./config');

const HOUR = 3600000;
// day counted from today, start, minutes, sample task
const SAMPLES = [[0, '09:00', 25, 3], [0, '09:40', 50, 5], [-1, '10:00', 50, 13], [-1, '14:30', 25, 0], [-1, '16:10', 25, 8],
  [-2, '09:30', 25, 1], [-2, '11:00', 25, 3], [-3, '16:00', 25, 14], [-5, '10:15', 50, 11]];

const fileName = (demo, month) => (demo ? 'demo-focus-' : 'focus-') + month;

function show(r) {
  const end = wall(r.end);
  return { ...r, day: end.day, from: wall(r.start).time, to: end.time };
}

/** Safe to call twice with the same session: the second call changes nothing. */
function save(demo, input) {
  const id = typeof input.id === 'string' ? input.id : '';
  const num = (v) => (typeof v === 'number' && isFinite(v) ? Math.floor(v) : 0);
  const [start, end, seconds, now] = [num(input.start), num(input.end), num(input.seconds), Date.now()];
  if (!/^[a-z0-9-]{8,40}$/.test(id) || seconds < 60 || seconds > 10800
    || end > now + HOUR / 6 || end < now - 90 * 24 * HOUR || start <= 0 || end - start < (seconds - 5) * 1000) {
    throw new AppError('err.session', 422);
  }
  const row = {
    id, start, end, seconds,
    task: typeof input.task === 'string' ? input.task.replace(/[^A-Za-z0-9-]/g, '').slice(0, 60) : '',
    title: typeof input.title === 'string' ? cutText(input.title, 200) : ''
  };
  const name = fileName(demo, wall(end).day.slice(0, 7));
  const rows = store.rows(name);
  // Demo mode can be open to anyone, so it never fills the disk.
  if (!rows.some((r) => r.id === id) && !(demo && rows.length >= 300)) store.append(name, row);
  return show(row);
}

function samples() {
  return SAMPLES.map(([day, time, min, task], i) => {
    const start = moment(today(day), time);
    return { id: 'sample-' + i, start, end: start + min * 60000, seconds: min * 60, task: task ? 'demo-' + task : '', title: task ? demoTasks.sampleTitle(task) : '' };
  }).filter((r) => r.end <= Date.now());
}

/** Sessions between two days, both included, newest first. */
function between(demo, from, to) {
  const rows = demo ? samples() : [];
  let [y, m] = from.split('-').map(Number);
  for (;;) {
    const month = y + '-' + String(m).padStart(2, '0');
    if (month > to.slice(0, 7)) break;
    for (const r of store.rows(fileName(demo, month))) {
      if (r.id && r.start && r.end && r.seconds) rows.push({ title: '', task: '', ...r });
    }
    if (++m > 12) { m = 1; y++; }
  }
  return rows.map(show).filter((r) => r.day >= from && r.day <= to).sort((a, b) => b.end - a.end);
}

/** How much focus time to aim for each day, in whole hours. */
function goal() {
  const g = store.read('goal');
  return g && Number.isInteger(g.hours) && g.hours >= 1 && g.hours <= 8 ? g.hours : 4;
}

function setGoal(hours) {
  if (!Number.isInteger(hours) || hours < 1 || hours > 8) throw new AppError('check.goal', 422);
  store.write('goal', { hours });
}

/** Today and this week, Monday to Sunday, and the daily goal. */
function stats(demo) {
  const day = today();
  const monday = addDays(day, -((new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7));
  const week = [];
  for (let i = 0; i < 7; i++) week.push({ day: addDays(monday, i), seconds: 0, count: 0 });
  for (const r of between(demo, week[0].day, week[6].day)) {
    const d = week.find((x) => x.day === r.day);
    d.seconds += r.seconds;
    d.count++;
  }
  const { seconds, count } = week.find((x) => x.day === day);
  return { today: { seconds, count }, week, goal: goal() * 3600 };
}

module.exports = { save, between, stats, setGoal };
