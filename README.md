# FlipStack

Sort a stack of pancakes, biggest at the bottom, with as few flips as possible.
In the burnt mode each pancake has a burnt side that must also end up facing down.

Plain HTML, CSS and JavaScript. No build step. The game lives in `apps/flipstack/`.

**Play online:** https://jogar.deficientezinho.pt/flipstack/

## Modes

Classic, Burnt, Daily (a new stack each day, the same for everyone), Heavy (a flip weighs the
pancakes it lifts) and Points (too few flips to sort: score the most, see [docs/flip-budget.md](docs/flip-budget.md)).

## Run locally

Open `apps/flipstack/index.html` in a browser. To run it the way it is hosted,
`node server.js` and open `localhost:3000`.

The daily leaderboard also needs Postgres: `npm install`, then start the server
with `DATABASE_URL` set. Without it the game runs with no leaderboard.

## Controls

| Action | Touch / mouse | Keyboard |
| --- | --- | --- |
| Aim | Press a pancake, drag up or down | ↑ ↓ or W S |
| Flip | Release | Space or Enter |
| Flip the top k | | 2–9, 0 for 10 (burnt mode: also 1) |
| Cancel | Drag sideways | Esc |
| Undo / restart | Buttons | Z / R |

## Hosting

Railway runs `server.js` and deploys from `main`. For the leaderboard the service
needs `DATABASE_URL`, `SCORES_SECRET` and `ORIGIN_KEY`. See [CLAUDE.md](CLAUDE.md).
