// The daily stack's score API: POST /api/run hands out a run token, POST
// /api/solve replays the flips sent and says what they are worth, POST
// /api/scores stores that result under the player's initials and GET
// /api/scores/<day> lists a day's top 10. The browser runs on the player's
// machine, so it sends only its flips: the stack, par and time are the server's
// own. A replay proves a solution is valid, not that a
// person found it, so this does not stop a player running a solver.
const crypto = require('crypto');
const net = require('net');
const Solver = require('./apps/flipstack/solver.js');
const { Daily } = require('./apps/flipstack/daily.js');

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_FLIPS = 500; // far above any real attempt, and within the body limit
const BODY_LIMIT = 2048;
const HOUR_MS = 60 * 60 * 1000;

// The day changes at midnight on the player's own clock, so every date that is
// today somewhere, from UTC-12 to UTC+14, is open.
const openDays = (t) =>
  [-12, 0, 14].map((hours) => new Date(t + hours * HOUR_MS).toISOString().slice(0, 10));

// The flips taken, if they sort that day's stack; otherwise null.
function replay(day, flips) {
  if (!Array.isArray(flips) || flips.length > MAX_FLIPS) return null;
  const { stack, par } = Daily.level(day);
  let s = stack;
  for (const k of flips) {
    if (!Number.isInteger(k) || k < 2 || k > s.length) return null;
    s = Solver.flipped(s, k);
  }
  return Solver.isSorted(s) ? { flips: flips.length, par } : null;
}

// Initials a public table should not show. Spaces are dropped before comparing.
const BLOCKED = new Set([
  'CUS', 'PUT', 'FDP', 'PQP', 'CRL', 'FDX', 'FUK', 'FUC', 'KKK', 'NAZ',
  'CU', 'PAU', 'PIC', 'CUM', 'ASS', 'TIT', 'FAG', 'KYS', 'NIG',
]);
const goodInitials = (n) =>
  typeof n === 'string' && /^[A-Z ]{3}$/.test(n) && n.trim() !== '' && !BLOCKED.has(n.replace(/ /g, ''));

// A random code the page makes for the day, so a player keeps one row in it.
const goodPlayer = (p) => typeof p === 'string' && /^[\w-]{16,32}$/.test(p);

// Limits per client address, in memory: [requests, window].
const LIMITS = { read: [60, 60_000], run: [60, 600_000], solve: [60, 600_000], post: [20, 600_000] };

function createApi({ db, secret, originKey, now = Date.now } = {}) {
  const key = secret || crypto.randomBytes(32);
  const spent = new Map(); // run nonce -> expiry, so a run buys one score
  const hits = new Map(); // `${bucket}:${ip}` -> request times

  // A signed list of values. `use` keeps one kind of token from passing as another.
  const sign = (use, text) => crypto.createHmac('sha256', key).update(`${use}:${text}`).digest('base64url');
  const seal = (use, data) => {
    const text = Buffer.from(JSON.stringify(data)).toString('base64url');
    return `${text}.${sign(use, text)}`;
  };
  const open = (use, token) => {
    const [text, sig] = String(token).split('.');
    const given = Buffer.from(String(sig));
    const wanted = Buffer.from(sign(use, text));
    if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return null;
    return JSON.parse(Buffer.from(text, 'base64url'));
  };

  const limited = (bucket, ip) => {
    const [max, windowMs] = LIMITS[bucket];
    const k = bucket + ':' + ip;
    const t = now();
    const recent = (hits.get(k) || []).filter((x) => t - x < windowMs);
    if (recent.length <= max) recent.push(t);
    hits.set(k, recent);
    return recent.length > max;
  };
  setInterval(() => {
    const t = now();
    for (const [k, list] of hits) {
      if (!list.some((x) => t - x < LIMITS[k.split(':')[0]][1])) hits.delete(k);
    }
    for (const [nonce, expiry] of spent) if (expiry < t) spent.delete(nonce);
  }, 60_000).unref();

  const send = (res, status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify(body));
  };

  const readJson = (req) =>
    new Promise((resolve, reject) => {
      const fail = (status, message) => reject(Object.assign(new Error(message), { status }));
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > BODY_LIMIT) fail(413, 'too large'); // the rest is read and dropped
        else chunks.push(c);
      });
      req.on('end', () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString());
          if (body && typeof body === 'object') resolve(body);
          else fail(400, 'bad json');
        } catch {
          fail(400, 'bad json');
        }
      });
      req.on('error', reject);
    });

  // The service also has a public address of its own, where anyone can send any
  // header. With ORIGIN_KEY set, only the Cloudflare Worker, which has the same
  // key, gets to the API, so what it says about the player can be believed.
  const fromWorker = (req) => {
    const given = Buffer.from(String(req.headers['x-origin-key'] || ''));
    const wanted = Buffer.from(originKey);
    return given.length === wanted.length && crypto.timingSafeEqual(given, wanted);
  };

  const clientIp = (req) => {
    const ip = String(
      (originKey && req.headers['x-client-ip']) ||
      req.headers['cf-connecting-ip'] ||
      String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.socket.remoteAddress
    );
    return net.isIP(ip) ? ip : 'unknown';
  };

  // Cloudflare's guess from the address. XX is "unknown" and T1 is Tor: no country.
  const country = (req) => {
    const c = String((originKey && req.headers['x-client-country']) || req.headers['cf-ipcountry'] || '').toUpperCase();
    return /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : null;
  };

  // Returns true when it answered the request.
  return async function handle(req, res, path) {
    if (!path.startsWith('/api/')) return false;
    try {
      if (originKey && !fromWorker(req)) return send(res, 403, { error: 'forbidden' }), true;
      const ip = clientIp(req);

      if (path === '/api/run' && req.method === 'POST') {
        if (limited('run', ip)) return send(res, 429, { error: 'slow down' }), true;
        const { day, puzzle } = await readJson(req);
        // a page older or newer than the server would be given another stack
        if (puzzle !== Daily.VERSION) return send(res, 409, { error: 'version' }), true;
        if (!openDays(now()).includes(day)) return send(res, 422, { error: 'day' }), true;
        const run = [day, now(), crypto.randomBytes(9).toString('base64url')];
        return send(res, 200, { token: seal('run', run) }), true;
      }

      if (path === '/api/solve' && req.method === 'POST') {
        if (limited('solve', ip)) return send(res, 429, { error: 'slow down' }), true;
        const { token, flips, player } = await readJson(req);
        const run = open('run', token);
        if (!run) return send(res, 403, { error: 'token' }), true;
        const [day, started, nonce] = run;
        const ms = now() - started;
        if (!(ms >= 0) || ms > TOKEN_TTL_MS) return send(res, 403, { error: 'token' }), true;
        const result = replay(day, flips);
        if (!result) return send(res, 422, { error: 'flips' }), true;
        // The time is fixed here, not when the initials are typed. The result
        // stands without a database; only the offer to post needs one.
        const ticket = seal('ticket', [day, result.flips, ms, nonce, started + TOKEN_TTL_MS]);
        let rank = null;
        if (db && goodPlayer(player) && !spent.has(nonce)) {
          rank = await db.place(day, { flips: result.flips, ms }, player).catch((err) => {
            console.error('scores api:', err.message);
            return null;
          });
        }
        return send(res, 200, { day, ...result, ms, rank, ticket }), true;
      }

      const list = /^\/api\/scores\/(\d{4}-\d\d-\d\d)$/.exec(path);
      if (list && req.method === 'GET') {
        if (limited('read', ip)) return send(res, 429, { error: 'slow down' }), true;
        if (!db) return send(res, 503, { error: 'no database' }), true;
        return send(res, 200, { day: list[1], board: await db.top(list[1]) }), true;
      }

      if (path === '/api/scores' && req.method === 'POST') {
        if (limited('post', ip)) return send(res, 429, { error: 'slow down' }), true;
        const { ticket, n, player } = await readJson(req);
        if (!db) return send(res, 503, { error: 'no database' }), true;
        if (!goodInitials(n)) return send(res, 422, { error: 'initials' }), true;
        if (!goodPlayer(player)) return send(res, 422, { error: 'player' }), true;
        const solved = open('ticket', ticket);
        if (!solved) return send(res, 403, { error: 'token' }), true;
        const [day, flips, ms, nonce, expiry] = solved;
        if (now() > expiry || spent.has(nonce)) return send(res, 403, { error: 'token' }), true;
        // spent before the wait, so the same run cannot be posted twice at once
        spent.set(nonce, expiry);
        try {
          const about = { country: country(req), ip: net.isIP(ip) ? ip : null };
          return send(res, 200, await db.submit({ day, initials: n, flips, ms, player, ...about })), true;
        } catch (err) {
          spent.delete(nonce); // nothing stored: let them try again
          throw err;
        }
      }

      return send(res, 404, { error: 'not found' }), true;
    } catch (err) {
      if (err.status) return send(res, err.status, { error: err.message }), true;
      console.error('scores api:', err);
      return send(res, 500, { error: 'server' }), true;
    }
  };
}

module.exports = { createApi, openDays, replay, goodInitials };
