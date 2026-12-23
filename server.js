'use strict';
/* nivodesk: starts the app. Needs only Node 18 or newer, nothing to install.

   node server.js          open http://localhost:8000 on this computer
   node server.js --wifi   also reachable from a tablet on the same Wi-Fi */

if (parseInt(process.versions.node, 10) < 18) {
  console.log('nivodesk needs Node 18 or newer. You have ' + process.versions.node + '. Get a newer one at https://nodejs.org');
  process.exit(1);
}

const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ROOT, HOSTED, AppError, env } = require('./app/config');
const auth = require('./app/auth');
const message = require('./app/messages');
const { handle } = require('./app/api');

/* ---------- Pages and files ----------
   Everything in /public is read once at the start. A request can only get a file
   from that list, so .env, saved data and code can never be asked for.
   Without a sign-in, a visitor gets the sign-in page and nothing of the app itself:
   the code of the screens is private too. */

const TYPES = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};
const files = new Map();
const OPEN_CODE = ['/assets/js/core.js', '/assets/js/signin.js'];
const isPrivate = (url) => url.startsWith('/assets/js/') && !OPEN_CODE.includes(url);

function load(dir, url) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      load(full, url + entry.name + '/');
    } else if (TYPES[path.extname(entry.name)]) {
      const body = fs.readFileSync(full);
      files.set(url + entry.name, {
        body, type: TYPES[path.extname(entry.name)],
        gzip: /\.(css|js|json|svg)$/.test(entry.name) ? zlib.gzipSync(body, { level: 9 }) : null,
        hash: crypto.createHash('sha256').update(body).digest('hex').slice(0, 10)
      });
    }
  }
}

load(path.join(ROOT, 'public'), '/');

// The page asks for each file by its fingerprint, so an update is never hidden by an old copy.
function makePage(name) {
  const body = Buffer.from(fs.readFileSync(path.join(ROOT, 'public', name), 'utf8')
    .replace(/(href|src)="(assets\/[^"]+|manifest\.json)"/g, (all, attr, file) => `${attr}="${file}?v=${files.get('/' + file).hash}"`));
  return { body, gzip: zlib.gzipSync(body, { level: 9 }) };
}

const appPage = makePage('index.html');
const signInPage = makePage('sign-in.html');

const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};

function answer(req, res, status, type, body, gzip, cache) {
  const small = gzip && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const out = small ? gzip : body;
  res.writeHead(status, {
    ...SAFE, ...(auth.isHttps(req) ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}),
    'Content-Type': type, 'Content-Length': out.length, 'Cache-Control': cache,
    ...(gzip ? { Vary: 'Accept-Encoding' } : {}), ...(small ? { 'Content-Encoding': 'gzip' } : {})
  });
  res.end(req.method === 'HEAD' ? undefined : out);
}

function json(req, res, status, data) {
  const body = Buffer.from(JSON.stringify(data));
  answer(req, res, status, TYPES['.json'], body, body.length > 1400 ? zlib.gzipSync(body) : null, 'no-store');
}

/* ---------- Requests ---------- */

function readBody(req) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    req.on('data', (part) => {
      size += part.length;
      if (size > 100000) { reject(new AppError('err.unexpected', 413)); req.resume(); } else { parts.push(part); }
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(Buffer.concat(parts).toString('utf8'));
        resolve(data && typeof data === 'object' && !Array.isArray(data) ? data : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

async function api(req, res, query) {
  try {
    const input = req.method === 'POST' ? await readBody(req) : {};
    json(req, res, 200, { ok: true, ...await handle(req, res, query, input) });
  } catch (e) {
    const known = e instanceof AppError;
    if (!known) console.error('nivodesk:', e);
    const code = known ? e.code : 'err.unexpected';
    json(req, res, known ? e.http : 500, { ok: false, error: { code, message: (known && e.own) || message(code) } });
  }
}

function mayOpen(req, res) {
  try {
    return auth.signedIn(req, res);
  } catch (e) {
    console.error('nivodesk:', e.message);
    return false; // when in doubt, stay locked
  }
}

const server = http.createServer({ requestTimeout: 30000, headersTimeout: 15000 }, (req, res) => {
  const [url, search = ''] = req.url.split('?');
  if (url === '/api') return api(req, res, new URLSearchParams(search));
  if (req.method !== 'GET' && req.method !== 'HEAD') return answer(req, res, 405, TYPES['.txt'], Buffer.from('Not allowed'), null, 'no-store');
  if (url === '/' || url === '/index.html') {
    const page = mayOpen(req, res) ? appPage : signInPage;
    return answer(req, res, 200, 'text/html; charset=utf-8', page.body, page.gzip, 'no-store');
  }
  const file = files.get(url === '/favicon.ico' ? '/assets/img/icon-192.png' : url);
  if (!file) return answer(req, res, 404, TYPES['.txt'], Buffer.from('This page does not exist.'), null, 'no-store');
  const locked = isPrivate(url);
  if (locked && !mayOpen(req, res)) return answer(req, res, 401, TYPES['.txt'], Buffer.from('Sign in first.'), null, 'no-store');
  const fresh = search === 'v=' + file.hash;
  return answer(req, res, 200, file.type, file.body, file.gzip, fresh ? (locked ? 'private' : 'public') + ', max-age=31536000, immutable' : 'no-cache');
});

/* ---------- Start ---------- */

const wifi = process.argv.includes('--wifi');
const port = process.env.PORT || (HOSTED ? 3000 : 8000);
const link = 'http://localhost:' + port;
// On your own computer, only that computer can open the app unless you ask for Wi-Fi.
const own = !HOSTED && !process.env.PORT;

function openBrowser() {
  if (process.argv.includes('--open') && process.platform === 'win32') {
    require('child_process').spawn('cmd', ['/c', 'start', '', link], { stdio: 'ignore', detached: true }).unref();
  }
}

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log('nivodesk may be running already. Open ' + link + ' in your browser.');
    openBrowser();
  } else {
    console.error('nivodesk could not start: ' + e.message);
  }
  process.exitCode = 1;
});

process.on('unhandledRejection', (e) => console.error('nivodesk:', e));

// The first start on your own computer makes an empty settings file to fill in.
const BLANK_ENV = `# nivodesk settings
# Never share this file.

# Your Notion key. Get it at https://app.notion.com/developers/connections
NOTION_API_KEY=

# The link to your tasks database in Notion, or just its ID.
NOTION_DATABASE_ID=

# Your time zone. "Today" and your focus history follow it.
APP_TIMEZONE=Asia/Kolkata

# The email and password you use to open nivodesk. Both are needed:
# the app stays locked until you fill them in.
# Use a password of 12 characters or more that you do not use anywhere else.
APP_EMAIL=
APP_PASSWORD=
`;

if (own && !fs.existsSync(path.join(ROOT, '.env'))) {
  try { fs.writeFileSync(path.join(ROOT, '.env'), BLANK_ENV, { flag: 'wx', mode: 0o600 }); } catch (e) { /* the setup screen explains */ }
}

function started() {
  console.log('nivodesk is running. Open ' + link);
  if (wifi) {
    for (const list of Object.values(os.networkInterfaces())) {
      for (const a of list) if ((a.family === 'IPv4' || a.family === 4) && !a.internal) console.log('On your tablet, open http://' + a.address + ':' + port);
    }
  }
  if (!auth.configured()) console.log('nivodesk is locked. Set APP_EMAIL and APP_PASSWORD in ' + (HOSTED ? 'your environment variables.' : 'the .env file.'));
  else if (env('APP_PASSWORD').length < 12) console.log('Your password is short. Use 12 characters or more in APP_PASSWORD.');
  if (own) console.log('Keep this window open while you use nivodesk. Press Ctrl+C to stop.');
  openBrowser();
}

if (own && !wifi) server.listen(port, '127.0.0.1', started);
else server.listen(port, started);

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(0));
