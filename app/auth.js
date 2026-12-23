'use strict';
/* One person, one email and one password (APP_EMAIL and APP_PASSWORD).
   Nothing opens without both: until they are set, the app stays locked.

   Each sign-in gets a random token. Only its hash is kept in the data folder,
   so signing out really ends it, and a copy of that file opens nothing. */

const crypto = require('crypto');
const store = require('./store');
const { env, AppError, HOSTED } = require('./config');

const DAYS = 60;
const DEVICES = 20;
const sha = (s) => crypto.createHash('sha256').update(s).digest();
const hex = (s) => sha(s).toString('hex');
const clock = () => Math.floor(Date.now() / 1000);
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const plainEmail = (s) => s.trim().toLowerCase();

const configured = () => env('APP_EMAIL') !== '' && env('APP_PASSWORD') !== '';

function fromHere(req) {
  return /^(::ffff:)?127\.0\.0\.1$|^::1$/.test(req.socket.remoteAddress || '');
}

const byProxy = (req) => HOSTED || fromHere(req) || !req.socket.remoteAddress;
const isHttps = (req) => !!req.socket.encrypted || (byProxy(req) && req.headers['x-forwarded-proto'] === 'https');

// The address of the visitor. Behind a host's own proxy, the proxy adds it last.
function visitor(req) {
  const via = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  return (via && byProxy(req) ? via : req.socket.remoteAddress) || 'unknown';
}

function secret() {
  let s = store.read('secret');
  if (typeof s !== 'string' || s.length < 32) {
    s = crypto.randomBytes(32).toString('hex');
    store.write('secret', s);
  }
  return s;
}

// Changes with the email or password, so a new one signs out every device.
const stampOf = () => crypto.createHmac('sha256', secret()).update(JSON.stringify([plainEmail(env('APP_EMAIL')), env('APP_PASSWORD')])).digest('hex');

/* ---------- Cookie. With https, "__Host-" stops other subdomains from setting it. ---------- */

const cookieName = (req) => (isHttps(req) ? '__Host-nivodesk' : 'nivodesk');

function setCookie(req, res, value, seconds) {
  res.setHeader('Set-Cookie', `${cookieName(req)}=${value}; Path=/; Max-Age=${seconds}; Expires=${new Date(Date.now() + seconds * 1000).toUTCString()}; HttpOnly; SameSite=Lax${isHttps(req) ? '; Secure' : ''}`);
}

function token(req) {
  const name = cookieName(req) + '=';
  const hit = String(req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name));
  const value = hit ? hit.slice(name.length) : '';
  return /^[0-9a-f]{64}$/.test(value) ? value : '';
}

/* ---------- Sessions ---------- */

function signedIn(req, res) {
  const t = token(req);
  if (!t || !configured()) return false;
  const id = hex(t);
  const all = store.read('sign-ins', {});
  const s = Object.prototype.hasOwnProperty.call(all, id) ? all[id] : null;
  if (!s || !(s.until > clock()) || !same(String(s.stamp), stampOf())) return false;
  // Used at least once a month, a device stays signed in.
  if (s.until - clock() < DAYS * 43200) {
    store.change('sign-ins', {}, (now) => {
      if (now[id]) now[id].until = clock() + DAYS * 86400;
      return now;
    });
    setCookie(req, res, t, DAYS * 86400);
  }
  return true;
}

function grant(req, res) {
  const t = crypto.randomBytes(32).toString('hex');
  const mine = stampOf();
  const old = token(req);
  store.change('sign-ins', {}, (all) => {
    if (old) delete all[hex(old)];
    const live = Object.entries(all).filter(([, s]) => s.until > clock() && s.stamp === mine)
      .sort((a, b) => b[1].until - a[1].until).slice(0, DEVICES - 1);
    return { ...Object.fromEntries(live), [hex(t)]: { until: clock() + DAYS * 86400, stamp: mine } };
  });
  setCookie(req, res, t, DAYS * 86400);
}

function signIn(req, res, email, password) {
  if (!configured()) throw new AppError('setup.signin', 409);
  const now = clock();
  const who = hex(visitor(req));
  // Check both every time, and never say which one was wrong.
  const rightEmail = same(plainEmail(env('APP_EMAIL')), plainEmail(email));
  const rightPassword = same(env('APP_PASSWORD'), password);
  const right = rightEmail && rightPassword;
  let wait = 0;
  store.change('sign-in', {}, (all) => {
    for (const k of Object.keys(all)) if (all[k].last < now - 86400) delete all[k];
    // One count for this visitor, and one for everybody, in case guesses come from many places.
    const counts = [[who, 5, 60], ['all', 50, 900]];
    for (const [key] of counts) if (all[key] && all[key].until > now) wait = Math.max(wait, all[key].until - now);
    if (right || wait) {
      if (!wait) delete all[who];
      return all;
    }
    for (const [key, limit, first] of counts) {
      const me = all[key] || { n: 0, until: 0, last: now };
      if (key === 'all' && me.last < now - 900) me.n = 0;
      me.n++;
      me.last = now;
      if (me.n >= limit) {
        me.until = now + Math.min(900, first * Math.pow(2, me.n - limit));
        wait = Math.max(wait, me.until - now);
        if (key === 'all') me.n = 0;
      }
      all[key] = me;
    }
    return all;
  });
  if (!right) console.warn('nivodesk: a sign-in failed.');
  if (wait) {
    const min = Math.ceil(wait / 60);
    throw new AppError('sign.locked', 429, `Too many tries. Wait ${min} ${min === 1 ? 'minute' : 'minutes'}, then try again.`);
  }
  if (!right) throw new AppError('sign.wrong', 403);
  grant(req, res);
}

function signOut(req, res) {
  const t = token(req);
  if (t) store.change('sign-ins', {}, (all) => { delete all[hex(t)]; return all; });
  setCookie(req, res, '', 0);
}

module.exports = { configured, isHttps, signedIn, signIn, signOut };
