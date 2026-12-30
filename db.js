// The only file that knows SQL. FlipStack owns the `flipstack` schema and never
// reads or writes another game's: they all share one Postgres and its
// credentials, so only the code keeps them apart. Only the top 10 of each day is
// stored (see submit), so the table grows by at most 10 rows a day for each mode.
// One table holds every list, shaped like Sem Travões's: `mode` and `seed` say
// which one a row is on.
const { Daily } = require('./apps/flipstack/daily.js');

const TABLE = 'flipstack.scores';
const MODE = 'daily'; // the game's name for the mode, and so far the only one ranked
const TOP = 10;
// Raise for any change that makes scores not comparable, such as how the time is
// taken. Each mode, day, puzzle version and scoring version is ranked apart.
const SCORING = 1;
// An IP address is personal data. It is only there to look into a fake score, so
// it goes after a month and the score stays. The player code goes with it.
const IP_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const ON_BOARD = 'mode = $1 AND seed = $2 AND puzzle = $3 AND scoring = $4';
// Lowest score first, which for the daily stack is its flips, then fastest time.
// A mode where more points win would need the other direction.
const ORDER = 'score, duration_ms, created_at, id';
const board = (day) => [MODE, day, Daily.VERSION, SCORING];
// an equal score does not displace an earlier one
const beats = (a, b) => a.flips < b.flips || (a.flips === b.flips && a.ms < b.ms);
// what the game is told: never the player code, country or IP
const shape = (rows) => rows.map((r) => ({ n: r.initials, flips: r.flips, ms: r.ms }));

// The 1-based rank a score would take among these rows, or null if it would not
// be stored: outside the top 10, or no better than the same player's own.
function placeIn(rows, score, player) {
  const own = rows.find((r) => r.player === player);
  if (own && !beats(score, own)) return null;
  const ahead = rows.filter((r) => r !== own && !beats(score, r)).length;
  return ahead < TOP ? ahead + 1 : null;
}

function openDb(pool, now = Date.now) {
  // One submission at a time: the read, write and prune below are separate
  // statements, and Railway runs a single instance of this service.
  let queue = Promise.resolve();
  const serial = (fn) => {
    const run = queue.then(fn);
    queue = run.catch(() => {});
    return run;
  };

  const ranked = async (day) => {
    const { rows } = await pool.query(
      `SELECT id, player, initials, score AS flips, duration_ms AS ms FROM ${TABLE} WHERE ${ON_BOARD} ORDER BY ${ORDER} LIMIT ${TOP}`,
      board(day)
    );
    return rows;
  };

  return {
    async init() {
      await pool.query('CREATE SCHEMA IF NOT EXISTS flipstack');
      // A score table left in `public` moves here, rows and all. Only while there
      // is no table yet: otherwise the rename would fail at every start.
      const { rows } = await pool.query('SELECT to_regclass($1) AS found', [TABLE]);
      if (!rows[0].found) {
        await pool.query('ALTER TABLE IF EXISTS public.flipstack_scores SET SCHEMA flipstack');
        await pool.query(`ALTER TABLE IF EXISTS flipstack.flipstack_scores RENAME TO scores`);
      }
      await pool.query(
        `CREATE TABLE IF NOT EXISTS ${TABLE} (
           id serial PRIMARY KEY,
           initials text NOT NULL,
           score integer NOT NULL,
           created_at timestamptz NOT NULL,
           country text,
           ip text,
           duration_ms integer NOT NULL,
           seed text NOT NULL,
           mode text NOT NULL,
           puzzle integer NOT NULL,
           scoring integer NOT NULL,
           player text
         )`
      );
      await pool.query(`CREATE INDEX IF NOT EXISTS scores_rank ON ${TABLE} (mode, seed, puzzle, scoring, score, duration_ms)`);
    },

    async purge() {
      await pool.query(
        `UPDATE ${TABLE} SET ip = NULL, player = NULL WHERE (ip IS NOT NULL OR player IS NOT NULL) AND created_at < $1`,
        [new Date(now() - IP_DAYS * DAY_MS)]
      );
    },

    async top(day) {
      return shape(await ranked(day));
    },

    async place(day, score, player) {
      return placeIn(await ranked(day), score, player);
    },

    // score: { day, initials, flips, ms, player, country, ip }. A player has one
    // row a day, their best. Returns the new top 10 and the rank, or rank null
    // when nothing was stored.
    submit(score) {
      return serial(async () => {
        const rows = await ranked(score.day);
        const rank = placeIn(rows, score, score.player);
        if (rank === null) return { board: shape(rows), rank };
        const own = rows.find((r) => r.player === score.player);
        const values = [score.initials, score.flips, score.ms, score.country, score.ip, new Date(now())];
        if (own) {
          await pool.query(
            `UPDATE ${TABLE} SET initials = $1, score = $2, duration_ms = $3, country = $4, ip = $5, created_at = $6 WHERE id = $7`,
            [...values, own.id]
          );
        } else {
          await pool.query(
            `INSERT INTO ${TABLE} (initials, score, duration_ms, country, ip, created_at, mode, seed, puzzle, scoring, player)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [...values, ...board(score.day), score.player]
          );
          await pool.query(
            `DELETE FROM ${TABLE} WHERE id IN (SELECT id FROM ${TABLE} WHERE ${ON_BOARD} ORDER BY ${ORDER} OFFSET ${TOP})`,
            board(score.day)
          );
        }
        return { board: shape(await ranked(score.day)), rank };
      });
    },
  };
}

module.exports = { openDb };
