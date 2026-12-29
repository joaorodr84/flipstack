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

- **FLIPSTACK-3 · [P1]** Remove the Hint button for now. Take the Hint button
  out of the game until FLIPSTACK-4 settles what a hint should be. The Help text
  that explains hints goes too, in both languages, so players are not told about
  something they cannot use.
- **FLIPSTACK-4 · [P2]** Decide what a hint should be in this game. A thinking
  task, not a build. Today the first hint marks the bad joins and the second
  lights up an optimal flip and caps the level at 1 star. Work out what a hint
  should teach or give away, what it should cost, and whether the game wants one
  at all. Ends in a decision, plus a new task if something is to be built.
- **FLIPSTACK-5 · [P2]** Show the stars earned on the levels screen. The levels
  screen only marks a level as solved. Each solved level should also show how
  many of the 3 stars it earned, taking the best result so far.

  The save keeps only the fewest flips per level (`save.best`), so the stars can be
  worked out from that and the par, and progress already made gets them too. The
  one difference: a level solved after two hints was awarded 1 star, which the save
  did not record, so it would show the stars its flips deserve.
- **FLIPSTACK-6 · [P3]** Export and import game data. Let a player take their
  progress and settings out of the game and load them back, on another browser
  or device or after clearing the browser's data.

  Export downloads the save (`flipstack.v1`) as a file, and import reads that file.
  Import merges: each level keeps the fewest flips of the two, so it never loses
  progress, and the settings come from the file. A file that is not a FlipStack
  save is refused and changes nothing. Both work with the game opened from disk,
  and their texts exist in both languages.
- **FLIPSTACK-7 · [P3]** Add the burnt pancake game mode. A second mode where
  every pancake has one burnt side. A flip reverses the order of the pancakes
  above the spatula and turns each of them over. A level is solved when the
  stack is sorted by size with every burnt side down.

  What it needs:

  - A way to choose the mode, and Help text for it, in both languages.
  - Art that shows clearly which side is burnt.
  - Its own levels and pars, from a solver that handles the sides.
  - Flipping the top pancake alone becomes a real move, because it turns it over.
    Today pointing at the top pancake does nothing (FLIPSTACK-2), which stays true
    in the normal mode only.
  - Progress saved apart from the normal mode, which also affects the levels screen
    (FLIPSTACK-5) and export and import (FLIPSTACK-6).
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
