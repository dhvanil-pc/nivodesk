'use strict';
/* Settings (.env or hosting variables), the data folder, time zone and small helpers. */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VERSION = require('../package.json').version;

/* On Hostinger each new deployment goes into a fresh folder and old ones are
   deleted. So there the data lives beside the deployments, not inside them. */
function hostedHome(root) {
  const m = root.replace(/\\/g, '/').match(/^(\/.*\/domains\/[^/]+)(\/|$)/);
  return m ? m[1] : null;
}

const HOME = hostedHome(ROOT);
const HOSTED = !!HOME;
const DATA = HOSTED ? path.join(HOME, 'nivodesk-data') : path.join(ROOT, 'data');

/** An error we can explain to the person using the app. */
class AppError extends Error {
  constructor(code, http = 400, message = '') {
    super(message || code);
    this.code = code;
    this.http = http;
    this.own = message;
  }
}

/* ---------- .env: comments, quotes, Windows line ends and a BOM all work ---------- */

function parseEnv(raw) {
  const env = {};
  for (let line of raw.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    line = line.trim();
    const at = line.indexOf('=');
    if (!line || line[0] === '#' || at < 1) continue;
    let value = line.slice(at + 1).trim();
    const quoted = value.match(/^"(.*)"\s*(#.*)?$/) || value.match(/^'(.*)'\s*(#.*)?$/);
    value = quoted ? quoted[1] : value.replace(/(^|\s)#.*$/, '').trim();
    env[line.slice(0, at).trim()] = value;
  }
  return env;
}

let cached = { stamp: '', env: {} };

// Read again whenever the file changes, so "Check again" works without a restart.
function envFile() {
  let stamp = '';
  try {
    const s = fs.statSync(path.join(ROOT, '.env'));
    stamp = s.mtimeMs + ':' + s.size;
    if (stamp !== cached.stamp) cached = { stamp, env: parseEnv(fs.readFileSync(path.join(ROOT, '.env'), 'utf8')) };
  } catch (e) {
    cached = { stamp: '', env: {} };
  }
  return cached.env;
}

function env(key, fallback = '') {
  return envFile()[key] || (process.env[key] || '').trim() || fallback;
}

const hasEnvFile = () => HOSTED || fs.existsSync(path.join(ROOT, '.env'));

/** Notion links and IDs both work: pick the 32 hex digits out of either. */
function notionId(value) {
  const flat = String(value).trim().replace(/[?#].*$/, '').replace(/-/g, '');
  // The ID is always the last 32 of a run: a page name before it may end in a-f too.
  const all = flat.match(/[0-9a-fA-F]{32}(?![0-9a-fA-F])/g);
  if (!all) return '';
  const h = all[all.length - 1].toLowerCase();
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
}

/** What is still missing before live tasks can load. Empty text means ready. */
function setupProblem() {
  const key = env('NOTION_API_KEY') !== '';
  const db = notionId(env('NOTION_DATABASE_ID')) !== '';
  if (key && db) return '';
  if (!key && !db) return 'setup.noboth';
  return key ? 'setup.nodb' : 'setup.nokey';
}

/* ---------- Time, always in APP_TIMEZONE ---------- */

const formats = {};

function format(zone) {
  if (!formats[zone]) {
    formats[zone] = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }
  return formats[zone];
}

function appZone() {
  const zone = env('APP_TIMEZONE', 'Asia/Kolkata');
  try {
    format(zone);
    return zone;
  } catch (e) {
    return 'Asia/Kolkata';
  }
}

/** Minutes ahead of UTC at that moment. */
function offsetAt(ms, zone = appZone()) {
  const p = {};
  for (const x of format(zone).formatToParts(ms)) p[x.type] = +x.value;
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000);
}

/** A moment as {day: 'YYYY-MM-DD', time: 'HH:MM'} in the app's zone. */
function wall(ms) {
  const s = new Date(ms + offsetAt(ms) * 60000).toISOString();
  return { day: s.slice(0, 10), time: s.slice(11, 16) };
}

/** The moment when clocks in that zone show this day and time. */
function moment(day, time, zone = appZone()) {
  const guess = Date.parse(day + 'T' + (time.length === 5 ? time + ':00' : time) + 'Z');
  const first = guess - offsetAt(guess, zone) * 60000;
  return guess - offsetAt(first, zone) * 60000;
}

/** '2026-12-23T15:00:00+05:30' */
function stamp(day, time) {
  const off = offsetAt(moment(day, time));
  const abs = Math.abs(off);
  const two = (n) => String(n).padStart(2, '0');
  return day + 'T' + time + ':00' + (off < 0 ? '-' : '+') + two(Math.floor(abs / 60)) + ':' + two(abs % 60);
}

function addDays(day, n) {
  return new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
}

/** Today, or that many days away from it. */
const today = (n = 0) => addDays(wall(Date.now()).day, n);

function isDay(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false;
  const ms = Date.parse(s + 'T00:00:00Z');
  return !isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === s;
}

/** One line of text, cut at a number of characters. */
const cutText = (s, max) => Array.from(String(s).replace(/\s+/g, ' ').trim()).slice(0, max).join('');

module.exports = {
  ROOT, DATA, HOSTED, VERSION, AppError, hostedHome, parseEnv, env, hasEnvFile, notionId, setupProblem,
  appZone, offsetAt, wall, moment, stamp, addDays, today, isDay, cutText
};
