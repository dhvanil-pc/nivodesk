'use strict';
/* Small file storage in the data folder. No database needed.
   Every step here finishes before the next request runs, so two saves cannot mix. */

const fs = require('fs');
const path = require('path');
const { DATA, AppError } = require('./config');

const file = (name, ext = 'json') => path.join(DATA, name + '.' + ext);

function ready() {
  try {
    fs.mkdirSync(DATA, { recursive: true });
    fs.accessSync(DATA, fs.constants.W_OK);
    return true;
  } catch (e) {
    return false;
  }
}

function read(name, fallback = null) {
  try {
    const data = JSON.parse(fs.readFileSync(file(name), 'utf8'));
    return data === null ? fallback : data;
  } catch (e) {
    return fallback;
  }
}

// Write a new file, then swap it in, so a power cut never leaves half a file.
function write(name, data) {
  if (!ready()) throw new AppError('err.data', 500);
  const body = JSON.stringify(data);
  const tmp = file(name + '.' + process.pid, 'tmp');
  try {
    fs.writeFileSync(tmp, body, { mode: 0o600 });
    fs.renameSync(tmp, file(name));
  } catch (e) {
    // Windows can refuse the swap while a virus scanner holds the file.
    try {
      fs.writeFileSync(file(name), body, { mode: 0o600 });
      fs.rmSync(tmp, { force: true });
    } catch (e2) {
      console.error('nivodesk: cannot write ' + file(name) + ': ' + e2.message);
      throw new AppError('err.data', 500);
    }
  }
}

function change(name, fallback, fn) {
  const data = fn(read(name, fallback));
  write(name, data);
  return data;
}

/* Log files: one JSON object per line. Existing lines are never rewritten. */
function append(name, row) {
  if (!ready()) throw new AppError('err.data', 500);
  try {
    // Start on a new line even if the last save was cut short.
    let gap = '';
    try {
      const old = fs.readFileSync(file(name, 'jsonl'));
      gap = old.length && old[old.length - 1] !== 10 ? '\n' : '';
    } catch (e) { /* first session of the month */ }
    fs.appendFileSync(file(name, 'jsonl'), gap + JSON.stringify(row) + '\n', { mode: 0o600 });
  } catch (e) {
    console.error('nivodesk: cannot write ' + file(name, 'jsonl') + ': ' + e.message);
    throw new AppError('err.data', 500);
  }
}

/** All rows of a log file. A damaged line is skipped, the rest still loads. */
function rows(name) {
  let raw;
  try {
    raw = fs.readFileSync(file(name, 'jsonl'), 'utf8');
  } catch (e) {
    return [];
  }
  const out = [];
  for (const line of raw.split('\n')) {
    try {
      const row = JSON.parse(line);
      if (row && typeof row === 'object') out.push(row);
    } catch (e) { /* skip */ }
  }
  return out;
}

function removeDemo() {
  let names = [];
  try { names = fs.readdirSync(DATA); } catch (e) { return; }
  for (const n of names) {
    if (/^demo-(tasks\.json|focus-\d{4}-\d\d\.jsonl)$/.test(n)) fs.rmSync(path.join(DATA, n), { force: true });
  }
}

module.exports = { ready, read, write, change, append, rows, removeDemo };
