# Building FlipStack

**Project report · 30 December 2026**

This is not [CHANGELOG.md](CHANGELOG.md): it is the engineering story, grouped
by era.

## Era 1: The puzzle

*In plain words: a playable pancake sorting game, with its own look.*

11 to 21 December 2026, 8 commits.

- The first playable version came with a logo and wordmark, then redrawn
  pancakes, spatula and plate.
- Windows stay above the stack and the game scales to the screen.
- The spatula stays in place when the mouse leaves the stage or the tab loses
  focus.
- Levels 45 to 100 use 10-pancake stacks with a par of 10 or 11, checked with
  the solver.

## Era 2: Hosting

*In plain words: the game moved to its own web address without players losing
their progress, and reached 1.0.0.*

22 December 2026, 5 commits.

- A dependency-free `server.js` serves a fixed list of files, so a request path
  never reaches the disk, and answers `/healthz`.
- No leaderboard for now; its design is only recorded in `CLAUDE.md`.
- A new address cannot read the old `localStorage`, so the old page sends best
  scores, level and settings in the URL fragment, which never reaches a server.
  It moves on only once the new address answers. The play log is left behind.
- The version number shows in the Help panel and each release is tagged.

## Era 3: Aiming

*In plain words: pointing at the top pancake no longer pulls the spatula back.*

29 December 2026, 1 commit.

- A flip of the top pancake alone does nothing, so hovering, pressing or dragging
  onto it now leaves the spatula where it was last aimed instead of retracting
  it. A sideways drag still cancels the aim. Not yet played in a browser.

## Era 4: Hints

*In plain words: the Hint button is gone until the game has a settled idea of
what a hint should be.*

29 December 2026, 1 commit.

- The button, its two-step hint (bad joins marked, then an optimal flip lit and
  the level capped at 1 star), their styles and the Help line in both languages
  are removed until FLIPSTACK-4 decides what a hint should be.
- The code was deleted rather than hidden, since git history keeps it. The
  solver stays, because the pars are computed with it.
- Checked in headless Edge from disk. The Portuguese text was not viewed on
  screen.

## Era 5: Stars

*In plain words: the levels screen shows how well each level was solved.*

29 December 2026, 1 commit.

- Each solved level shows its stars, worked out from the fewest flips
  (`save.best`) and the par by the same `starsFor()` the win card uses, so
  progress already made gets them and the save format is unchanged.
- Storing stars in the save was rejected. The one difference: a level once solved
  after two hints was awarded 1 star, which was not recorded, so it shows the
  stars its flips deserve.
- Checked in headless Edge from disk with a seeded save. The Portuguese label was
  not checked.

## Era 6: Saves

*In plain words: players can take their progress out of the game and load it
back somewhere else.*

29 December 2026, 1 commit.

- The Help panel exports `flipstack-save.json` and imports it. The play log is
  left out because it never leaves the device.
- Import merges: the fewest flips per level, the settings from the file, and the
  current level from the file only if nothing has been solved here.
- A file that is not JSON, lacks the `flipstack.v1` marker, has the wrong shape
  or is over 100000 characters is refused and changes nothing. Impossible values
  are skipped.
- The checks are now shared with the move from GitHub Pages (`mergeBest` and
  `mergeSettings` in `move.js`), so the server has no new file to serve.
- Checked in headless Edge from disk, and the old-address link against
  `server.js`. The Portuguese texts were not viewed on screen; not tried on a
  phone or other browsers.

## Era 7: Burnt pancakes

*In plain words: a second way to play, where every pancake has a burnt side that
must end up facing down.*

29 December 2026, 2 commits.

- A flip reverses the lifted pancakes and turns each one over. A level is solved
  when the stack is sorted by size with every burnt side down. Flipping the top
  pancake alone is a real move in this mode only; classic mode still ignores it.
- A switch above the stats chooses Classic or Burnt. Help has a burnt section and
  the tagline follows the mode, in both languages. A burnt side is charred on the
  face and half of the side, the number label turns dark when it is up, and the
  screen-reader status says so.
- 100 new levels, 1 to 10 pancakes with pars 1 to 15, generated from seeded
  random stacks with a throwaway script that was not committed. The solver now
  handles sides.
- Progress is separate (`save.burnt` and `save.mode`) and the classic keys are
  unchanged, so old saves load. Export, import and the move from GitHub Pages
  carry it, and older export files still import.
- A script re-solved all 200 levels of both modes with matching pars, and
  brute-force search agreed on every burnt level up to 5 pancakes.
- Played in headless Edge from disk, with no page errors in the final runs. The
  Portuguese Help, win card and levels screen were viewed. Not tried on a phone
  or other browsers, and no human player has judged the difficulty.
- The burnt side was then redrawn, because one flat dark color with a clean edge
  looked like dipped chocolate. It now fades in over eight thin wavy bands, and a
  burnt face has its own crust. A near-black char and a burn half way through were
  tried and rejected by the owner. The burn reaches a little deeper when it is up,
  because the pancake above shades it.

## Era 8: Deciding the hint

*In plain words: the game will have one hint, which shows where the stack is
wrong and never which flip to make.*

29 December 2026, 2 commits.

- The owner accepted one hint: an optional "Mark bad joins" setting, off by
  default, with no star cost, that never makes or suggests a move. A bad join is
  two neighbours, or the bottom pancake and the plate, without consecutive sizes.
  One flip fixes at most one. It is to be built as FLIPSTACK-11.
- Measured with `solver.js` on the 100 classic levels: par equals the starting
  number of bad joins in 41 levels, is one more in 56 and two more in 3. Along
  one par path per level, 81% of join-fixing flips also stay on a par path. So
  the marks help without solving. Burnt levels were not measured.
- Rejected: lighting up an optimal flip, which hands over the answer and whose
  1-star cap was reset by Restart; a "can still make par" signal, because Undo
  takes the flip off the count, so trial and error gets 3 stars; and no hint at
  all, which loses the one aid that explains how to think about the puzzle.
- The setting was then built (FLIPSTACK-11): a red bar between two neighbours
  and a red glow under the bottom pancake, with the rule in
  `Solver.isGoodJoin`, shared with the par solver so the two cannot disagree. In
  burnt mode a good join is two in order with burnt sides down, or that would be
  if turned over together. In headless Edge from disk the marks matched an
  independently written rule on all 200 levels, and all 200 pars still matched.
  Not tried on a phone or other browsers; the move from the old address was not
  exercised.

## Era 9: More ways to play

*In plain words: three new modes were chosen to build later.*

29 December 2026, 1 commit.

- Kept: the daily stack (FLIPSTACK-12), heavy flips (FLIPSTACK-13) and a flip
  budget scored by pancakes in place plus good joins (FLIPSTACK-14, see
  [docs/flip-budget.md](docs/flip-budget.md)).
- Dropped: twins, which make the game easier; target order, which is sorting with
  the sizes renamed; glued pancakes, which mostly shrink the stack; a pass or
  fail flip limit and a limited spatula, which gave way to the flip budget; and a
  second plate, which has no defined rules and needs the most interface.

## Era 10: The daily stack

*In plain words: one new puzzle a day, the same for everyone.*

29 December 2026, 1 commit.

- `daily.js` builds 9 pancakes from the local date with a seeded generator,
  redrawing until par is at least 8, and `solver.js` finds par on the device, so
  it works from disk. Over 90 dates the pars ran from 8 to 10, all found within
  7 ms on the development PC.
- Changing the generator changes the puzzles, so results are kept under its
  version number, and only the last 60 days.
- Played in headless Edge from disk: same stack after a reload, the record kept
  apart from the classic ones, junk dates and impossible flip counts refused on
  import. Not tried on a phone or through the move from the old address.

## Era 11: The flip budget

*In plain words: a mode with too few flips to sort, where points decide.*

29 December 2026, 1 commit.

- A point for each pancake in its place and one for each good join; the score is
  the best reached in the attempt. Undoing a flip undoes its points: keeping
  them would let a player try every line and collect the maximum.
- The 40 levels come from `tools/budget-levels.js`: 6 to 10 pancakes, 2 to 4
  flips, each needing at least 2 more flips to sort, with at least 3 points to
  gain and rarely won by taking the best next flip. They were made before anyone
  played the mode, which the design had advised against.
- Scores are saved under scoring version 1 (`Solver.SCORING`). The device finds
  the maximum itself. 3 stars for the maximum, 2 within 2 points of it.
- In headless Edge from disk all 40 levels reached their maximum with 3 stars,
  queued flips stopped at the budget, and junk scores were refused on import.
  Not tried on a phone or played by a person.

## Era 12: Heavy flips

*In plain words: a mode where a big flip costs more than a small one.*

29 December 2026, 1 commit.

- A flip weighs the pancakes it lifts, and the lowest total wins. Weights are
  kept under rules version 1 (`Solver.HEAVY`).
- The 39 levels come from `tools/heavy-levels.js`, which works out the lightest
  weight for every stack of a size at once. From 5 pancakes on, a level is only
  taken if the fewest flips weigh more than par; only five 5-pancake stacks do.
- 3 stars for par, 2 within a tenth of it (at least 3).
- An independent search agreed with all 39 pars, and 33 of the levels punish
  counting flips. In headless Edge from disk all 39 finished at par with 3
  stars. Not tried on a phone or played by a person.

## Era 13: Competing

*In plain words: the daily stack has a table everyone shares.*

29 and 30 December 2026, 5 commits.

- The owner reversed the earlier choice of no leaderboard: a shared list for the
  daily stack, by fewest flips then time, best of unlimited retries, posting
  optional (FLIPSTACK-16).
- Left out: a list kept only on the device, a timed run, an endless run, a
  campaign total and lists for the other modes.
- The server can now check a daily stack solution: it replays the flips on its
  own copy of the stack and times the attempt itself, though it cannot tell a
  person from a program (FLIPSTACK-15).
- The leaderboard was then built (FLIPSTACK-16): a top 10 per day in Postgres,
  with initials, a privacy notice in both languages and a share button. The time
  runs from the stack appearing and is fixed at the solve, so typing initials
  costs nothing. A random code for each day, not in the first design, keeps one
  row per player; it is erased with the IP after 30 days, and the scores stay.
  Checked with scripts against the real server and a throwaway local Postgres,
  and in headless Edge in both languages at desktop and phone widths. The
  Railway database, the Cloudflare Worker and a real phone were not tried.
- Before the first release, the score table took the shape of Sem Travões's, one
  table with a `mode` field, so a later top 10 needs no second table; only the
  daily stack is ranked (FLIPSTACK-17).
- As a safeguard, a `public.flipstack_scores` table now moves to
  `flipstack.scores` on start, rows and all, only while the new table does not
  exist; no version of this repo created one, and the real database was not
  inspected (FLIPSTACK-18).

## Era 14: Version 1.1.0

*In plain words: the new ways to play and the shared table reach players.*

30 December 2026, 1 commit.

- The first release since 1.0.0 publishes four new modes (Burnt, Daily, Points
  and Heavy), stars on the levels screen, the "Mark bad joins" setting, Export
  and Import, and the daily top 10, and takes out the Hint button.
- A minor version, not a major one: saves from 1.0.0 still load.

## Era 15: Copying the result

*In plain words: the Daily result goes straight to the clipboard.*

30 December 2026, 1 commit.

- The Share button opened the system's share menu, which desktop browsers have
  too, so on Windows it offered apps such as Teams and Gmail. It now copies the
  text on every device and is called Copy result (FLIPSTACK-20, version 1.1.1).
- Keeping the menu on phones only was rejected: it means guessing the device.
