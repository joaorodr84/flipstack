# FlipStack TODO

The active backlog. Every item carries a `FLIPSTACK-<n>` ID registered in
[TASKS.md](TASKS.md). An item leaves this file in the commit that closes it.

## Priorities

Every item below carries a `[P1]`–`[P4]` tag, assigned the moment the item is
added.

- **P1 — do next.** A measured cost or a known-broken thing that is already
  diagnosed; the work is scoped and the payoff is immediate.
- **P2 — queued.** Real value or real risk, but needs a decision made or a
  self-contained chunk of work first.
- **P3 — wanted, not urgent.** Features and cleanups worth building when
  there's room; nothing else depends on them.
- **P4 — parked.** Latent, speculative, or large-and-unscoped. Revisit when
  something forces the question.

The priority can change at any time; the `FLIPSTACK-<n>` ID never does.

## Backlog

- **FLIPSTACK-12 · [P3]** Add the daily stack: one new puzzle a day, the same for
  everyone. Build the stack from the date with a seeded generator, and compute
  par on the device with solver.js, so it works from disk. The day follows the
  player's local date. Needs a way in, its result saved apart from the level
  records, export and import, and text in both languages. Changing the generator
  later changes the puzzles. Ranking belongs to FLIPSTACK-9.
- **FLIPSTACK-13 · [P3]** Add heavy flips: each flip costs the number of pancakes
  lifted, and the lowest total wins. Needs its own levels and pars. solver.js
  minimises flips, so pars need a search by weight over all stacks of that size,
  run when the levels are made. Pick stacks where the fewest flips are not the
  lightest. The star margins (par + 2) need retuning for weights.
- **FLIPSTACK-14 · [P3]** Add the flip budget mode: fewer flips than are needed to
  sort the stack, and the most points wins, one for each pancake in its place and
  one for each good join. Saved scores carry the scoring version. The rules, the
  measurements and 100 test stacks are in
  [docs/flip-budget.md](docs/flip-budget.md).
- **FLIPSTACK-9 · [P3]** Investigate how to make the game competitive, with high
  scores. A thinking task, not a build. It reopens the 2026-12-22 decision to
  have no leaderboard. Ends with the owner deciding what a score ranks, whether
  the list is local or shared by all players, and a build task if there is to be
  one.

  Ways to rank:

  - Daily stack (see FLIPSTACK-12): everyone gets the same new puzzle; fewest flips,
    then fastest time.
  - Timed run: solve a set of random stacks as fast as possible, with a penalty for
    each flip over par.
  - Endless run: stacks keep getting bigger and the run ends on the first one not
    solved at par; the score is how far it got.
  - Campaign total: stars or flips over par across all levels, time breaking ties.
    Weakest, because the levels are fixed and can be learned by heart.

  To keep in mind:

  - Every saved score, on the device or shared, carries a scoring version, and
    versions are ranked apart. See [docs/flip-budget.md](docs/flip-budget.md).
  - Ranking by flips alone fills the list with players at par, so something else,
    most likely time, has to separate them.
  - A list on the player's own device needs no server and works from disk. A shared
    one follows the Leaderboard section of [CLAUDE.md](CLAUDE.md).
  - A server can check that a solution is valid, not that a person found it: a
    program can solve these stacks perfectly and fast.
