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
- **FLIPSTACK-15 · [P4]** Run the solver on the server to check scores. Only
  needed if a shared leaderboard is chosen (FLIPSTACK-9).

  It is possible: `solver.js` already loads in Node, and on 10 pancakes the
  classic solver took at most about 1 ms in 1,000 random stacks. The other
  modes were not timed. The browser keeps its own copy, so the game still works
  from disk.

  What it would do:

  - Build the scored stack on the server, replay the flips sent and compute par
    and score there, as in the Leaderboard section of [CLAUDE.md](CLAUDE.md).
  - Time the attempt on the server, from handing out the stack to receiving the
    solution.

  What it cannot do: tell a person from a program. Anyone can run their own
  solver and send a perfect solution, wherever ours runs. Rate limits and a
  minimum time per flip only raise the effort needed to cheat.
