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

- **FLIPSTACK-15 · [P2]** Run the solver on the server to check scores. Part
  of the shared leaderboard (FLIPSTACK-16).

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
- **FLIPSTACK-16 · [P2]** Add a shared leaderboard for the daily stack. Decided
  with the owner on 29 December 2026 (FLIPSTACK-9). It needs the server check
  (FLIPSTACK-15) and follows the Leaderboard section of [CLAUDE.md](CLAUDE.md),
  with the database already prepared on Railway.

  - A list for each day, ranked by fewest flips, then fastest time. Retries are
    unlimited and the best one counts.
  - After solving, the game asks for the player's initials. Posting is optional:
    the player may refuse.
  - A share button with the date, flips, time and the game's address.
  - The daily record on the device gains the time, and scores carry a scoring
    version, so older records without a time are not ranked with new ones.
  - Text in both languages, including the privacy notice.
  - With no server, and from disk, the game plays on without the list.

  Still to settle when building: whether the time is for the one attempt or
  counts from the first sight of the stack. Per attempt, a player can solve at
  leisure and then replay the answer fast.

  Only the daily stack is ranked. The other modes, a timed run, an endless run
  and a campaign total were left out.
