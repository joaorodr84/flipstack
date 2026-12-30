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

  The time is for the one attempt, from its start to its solve. Replaying a
  worked-out answer fast is accepted, as with retries on an arcade machine
  (owner, 30 December 2026).

  Only the daily stack is ranked. The other modes, a timed run, an endless run
  and a campaign total were left out.
