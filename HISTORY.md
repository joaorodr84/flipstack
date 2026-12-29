# Building FlipStack

**Project report · 29 December 2026**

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
