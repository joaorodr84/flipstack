# FlipStack

A pancake sorting puzzle. Plain HTML, CSS and JavaScript in `apps/flipstack/`:
no framework, no build step. See [README.md](README.md).

## Branches

`develop` and `main` are the two long-lived branches. Before the first edit,
branch off an up-to-date `develop` with a `kebab-case-summary` name. Already on
another branch: stay on it. No need to ask. There is no commit agent: commit,
fast-forward `develop` to the branch, push `develop`, delete the branch.

## Releases

Railway deploys from `main` (and so does GitHub Pages), so only a release
publishes. A release is a fast-forward of `main` to `develop` and a push, and
only happens when the owner asks for it ("release", "ship", "publish"). If
`main` can't fast-forward, stop and ask.

The version number is `VERSION` in `apps/flipstack/game.js`, shown in the Help
panel. Set it before a release, then tag the released commit `v<version>`.

An urgent fix to something already published: branch `hotfix-<name>` off `main`
and land it on both `main` and `develop`.

## Hosting

The game is published the same way as Sem Travões (`C:\Code\sem-travoes`, the
reference; never change that repo from here).

- A Railway service, in the same Railway project as the other games, runs
  `server.js`. It serves the game and answers `/healthz`.
- Public address: https://jogar.deficientezinho.pt/flipstack/. A Cloudflare
  Worker named `jogar` (in no repo, it serves all the games) forwards each
  `/<game>` path to that game's Railway service and takes the prefix off. It
  redirects `/flipstack` to `/flipstack/` and drops the query string.
- The service uses its generated `*.up.railway.app` domain, not a custom domain.
- All links and API calls in the page are relative (`api/scores`, never
  `/api/scores`).
- All games share one browser origin, so every `localStorage` key starts with
  `flipstack` (today only `flipstack.v1`).
- `server.js` serves a fixed list of files from `apps/flipstack/`. A new file
  the page loads must be added to `FILES`, or it answers 404 when hosted.
- The game must still work opened from disk, with no server.

The old address, https://joaorodr84.github.io/flipstack/, stays on GitHub Pages
only to send players and their saved progress to the new one (`move.js`).

## Leaderboard (not built)

The owner decided on no leaderboard for now (2026-12-22). If one is added, ask
first what it ranks, and follow Sem Travões (`server.js`, `scores.js`, `db.js`):

- The browser sends the list of flips and the server replays them on its own
  copy of `levels.js` and `solver.js` to compute the score. A replay proves a
  solution is valid, not that a person found it. Ranking by flips alone would
  fill the table with players at par.
- With no server, the leaderboard is just unavailable.
- `pg` is the only dependency. One Postgres for all games: the Railway service
  `games-db`. FlipStack uses the schema `flipstack` and never reads or writes
  another game's (Sem Travões has `sem_travoes`). All games connect with the same
  credentials, so only the code keeps them apart.
- `db.js` creates the schema and tables on start (`IF NOT EXISTS`). While the
  database is down the server retries, the API answers 503 and the game plays on.
- All queries use parameters (`$1`, `$2`). No player input in the SQL text.
- Only the top 10 of each table is stored.
- A score stores initials, score, date, country, IP address and run time. The IP
  is personal data: erase it after 30 days, never return it or log it, and show
  a privacy notice in both languages where the player enters initials.
- A score needs a signed run token from `POST api/run`, valid for 2 hours and
  for one score.
- The server checks everything: initials (3 characters, blocklist), score range,
  request body size (2 KB).
- Rate limits per client IP: reads 60 a minute, run tokens 60 per 10 minutes,
  posts 20 per 10 minutes.
- Railway variables, never in git: `DATABASE_URL` (a reference to the one of
  `games-db`), `SCORES_SECRET` (a new long random string, signs run tokens),
  `ORIGIN_KEY`.
- The `*.up.railway.app` address is public, so when `ORIGIN_KEY` is set every
  `/api/` request must carry it in `x-origin-key` (compared with
  `timingSafeEqual`) or gets 403, and the server takes the IP from `x-client-ip`
  and the country from `x-client-country`, which the Worker sets. Unset (local
  development), every request is accepted. The Worker sends the key from its
  secret `FLIPSTACK_ORIGIN_KEY`: set it there before Railway, or scores fail.
  This does not hide the API from players, whose browsers have to call it.

## Tests

No automated suite. Open `apps/flipstack/index.html` and play the change. For the
server, run `PORT=4123 node server.js` and open `localhost:4123`.
