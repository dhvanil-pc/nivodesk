'use strict';
/* Talks to the Notion API. The key stays here, on the server.

   The version is pinned on purpose. From 2026-12-01 a query returns only the
   title of each task unless every property is named, so read Notion's upgrade
   guide before changing it. */

const { env, AppError } = require('./config');

const VERSION = '2026-03-11';
const TRIES = 3;
const LIMIT = 25000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function send(method, path, body) {
  // Only the automated tests set this, to use a stand-in for Notion.
  const base = process.env.NIVODESK_TEST_NOTION || 'https://api.notion.com';
  try {
    const res = await fetch(base + '/v1/' + path, {
      method,
      headers: {
        Authorization: 'Bearer ' + env('NOTION_API_KEY'),
        'Notion-Version': VERSION,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(LIMIT)
    });
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch (e) { /* not JSON */ }
    const after = parseInt(res.headers.get('retry-after'), 10);
    return { http: res.status, data, after: isNaN(after) ? null : after, slow: false };
  } catch (e) {
    const slow = e.name === 'TimeoutError' || e.name === 'AbortError';
    console.error('nivodesk: Notion call failed: ' + (e.cause && (e.cause.code || e.cause.message) || e.message));
    return { http: 0, data: null, after: null, slow };
  }
}

function problem({ http, data, slow }, repeatable) {
  if (http) console.error('nivodesk: Notion answered ' + http + ' ' + (data && data.message || ''));
  if (!repeatable && ((http >= 500 && http !== 529) || slow)) return new AppError('err.maybe', 502);
  if (http === 0) return new AppError(slow ? 'err.slow' : 'err.reach', 502);
  const known = { 401: 'err.key', 403: 'err.permission', 404: 'err.database', 409: 'err.busy', 429: 'err.busy', 504: 'err.slow', 529: 'err.busy' };
  return new AppError(known[http] || (http >= 500 ? 'err.down' : 'err.rejected'), 502);
}

/** repeatable: true when sending the same call twice does no harm */
async function call(method, path, body = null, repeatable = true) {
  for (let tries = 1; ; tries++) {
    const r = await send(method, path, body);
    if (r.http >= 200 && r.http < 300 && r.data) return r.data;
    const again = [409, 429, 529].includes(r.http) || (repeatable && (r.http >= 500 || r.http === 0));
    const pause = r.after !== null ? r.after : 0.6 * tries;
    if (again && tries < TRIES && pause <= 8 && !r.slow) {
      await wait(pause * 1000 + Math.random() * 200);
      continue;
    }
    throw problem(r, repeatable);
  }
}

module.exports = { call };
