// Serves the game on Railway. A fixed list of files, read once at start: a
// request path is only ever a key in this list, never a path on disk, so there
// is nothing to traverse.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createApi } = require('./scores');

const ROOT = path.join(__dirname, 'apps', 'flipstack');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
};

const FILES = [
  'index.html', 'style.css', 'solver.js', 'levels.js', 'daily.js', 'art.js', 'game.js', 'move.js',
  'favicon.ico',
  'icons/apple-touch-icon.png', 'icons/icon-16.png', 'icons/icon-32.png',
  'icons/icon-192.png', 'icons/icon-512.png',
];

const PAGES = new Map(FILES.map((name) => [
  '/' + name,
  { type: TYPES[path.extname(name)], body: fs.readFileSync(path.join(ROOT, name)) },
]));
PAGES.set('/', PAGES.get('/index.html'));
PAGES.set('/healthz', { type: 'text/plain', body: Buffer.from('ok') });

function createServer({ secret, originKey, now } = {}) {
  const api = createApi({ secret, originKey, now });
  return http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];
    if (await api(req, res, url)) return;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    const page = PAGES.get(url);
    if (!page) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': page.type,
      'Content-Length': page.body.length,
      // no-cache, not no-store: a redeploy shows up at once
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : page.body);
  });
}

module.exports = { createServer, FILES };

if (require.main === module) {
  const { SCORES_SECRET: secret, ORIGIN_KEY: originKey } = process.env;
  if (!secret) console.warn('SCORES_SECRET is not set: run tokens stop working at every restart.');
  if (!originKey) console.warn('ORIGIN_KEY is not set: the score API also answers requests that skip the Worker.');
  createServer({ secret, originKey }).listen(process.env.PORT || 3000);
}
