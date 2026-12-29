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

- **FLIPSTACK-11 · [P3]** Add a "Mark bad joins" setting, the only hint the game
  has (decided in FLIPSTACK-4). Off by default, no effect on stars, never suggests
  a flip. It marks neighbours, the bottom pancake and the plate included, whose
  sizes are not consecutive; in burnt mode they must also face the right way.
  Needs the label and a Help line in both languages, and the new key in
  `mergeSettings` (`move.js`), or import and the move from the old address drop
  it. The marks can start from the code removed in 1f25f51.
- **FLIPSTACK-8 · [P4]** Investigate more ways to complicate and diversify the
  game. A thinking task, not a build. Choose which ideas are worth having, and
  add a task for each. Burnt pancakes are already FLIPSTACK-7. Starting list:

  - Target order: match an order shown on screen instead of sorting by size.
  - Twin pancakes: some have the same size, so several stacks count as solved.
  - Flip limit: the level fails after par flips, or a couple more.
  - Daily stack: one new puzzle a day, the same for everyone.
  - Heavy flips: each flip costs the number of pancakes lifted; lowest total wins.
  - Glued pancakes: the spatula cannot go between two that are stuck together.
  - Limited spatula: only some flip sizes are allowed in a level.
  - Second plate: a spare place to set part of the stack aside.

  For each one kept, check that the solver can still give a par and that every
  level can be solved.
- **FLIPSTACK-9 · [P3]** Investigate how to make the game competitive, with high
  scores. A thinking task, not a build. It reopens the 2026-12-22 decision to
  have no leaderboard. Ends with the owner deciding what a score ranks, whether
  the list is local or shared by all players, and a build task if there is to be
  one.

  Ways to rank:

  - Daily stack (see FLIPSTACK-8): everyone gets the same new puzzle; fewest flips,
    then fastest time.
  - Timed run: solve a set of random stacks as fast as possible, with a penalty for
    each flip over par.
  - Endless run: stacks keep getting bigger and the run ends on the first one not
    solved at par; the score is how far it got.
  - Campaign total: stars or flips over par across all levels, time breaking ties.
    Weakest, because the levels are fixed and can be learned by heart.

  To keep in mind:

  - Ranking by flips alone fills the list with players at par, so something else,
    most likely time, has to separate them.
  - A list on the player's own device needs no server and works from disk. A shared
    one follows the Leaderboard section of [CLAUDE.md](CLAUDE.md).
  - A server can check that a solution is valid, not that a person found it: a
    program can solve these stacks perfectly and fast.
