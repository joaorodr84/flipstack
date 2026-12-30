# Changelog

Notable changes to FlipStack, newest first. Entries describe what the game does
now, not how it was built.

## [Unreleased]

## [1.1.1] - 2026-12-30

### Fixed

- The button on the Daily win card, now called Copy result (Copiar resultado in
  Portuguese), copies the result to the clipboard on every device, instead of
  opening the system's menu of apps to share to.

## [1.1.0] - 2026-12-30

### Added

- The levels screen shows the stars earned on each solved level, out of 3, based
  on the fewest flips it was solved in, so progress already made shows them too,
  and screen readers announce the level and its stars in Portuguese and English.
  A level once held to 1 star for using two hints shows the stars its flips
  deserve.
- Export and Import in the Help panel, under "Your data", in Portuguese and
  English, also when the game is opened from disk. Export downloads
  flipstack-save.json with best scores, current level, seen rules and settings,
  but not the play log, which never leaves the device.
- Importing merges the file into what is already there: each level keeps the
  fewest flips of the two, settings come from the file, and the current level
  comes from the file only if nothing has been solved here. Impossible values are
  skipped, and a file that is not JSON, is not a FlipStack save, has the wrong
  shape or is over 100000 characters is refused and changes nothing.
- A second mode, Burnt (Queimadas in Portuguese), chosen with a Classic/Burnt
  switch above the stats. Every pancake has a burnt side, a flip reverses the
  lifted pancakes and turns each one over, and a level is solved when they are
  sorted by size with every burnt side down. In this mode only, flipping the top
  pancake alone is a real move.
- 100 levels for Burnt mode, with 1 to 10 pancakes and pars from 1 to 15.
- A burnt side looks scorched: a mottled dark brown face, and an uneven crust that
  fades to golden less than half way through the pancake. The number label turns
  dark when the burnt side is up, and screen readers are told too.
- The Help panel has a section on burnt pancakes, and the tagline follows the
  mode, both in Portuguese and English.
- Burnt progress is saved separately, and Export, Import and the move from the
  old GitHub Pages address carry it. Old saves and older export files still work.
- A "Mark bad joins" setting ("Marcar más junções" in Portuguese) in the Help
  panel, off by default. It puts a red bar between two neighbouring pancakes that
  are not consecutive sizes, and a red glow on the plate if the bottom pancake is
  not the biggest. In Burnt mode a good join is two that are in order with burnt
  sides down, or would be if turned over together. It never suggests a flip and
  does not affect stars, the Help panel explains it in both languages, and Export,
  Import and the move from the old address keep it.
- A third mode, Daily (Diário in Portuguese), on the same switch: one new stack
  of 9 pancakes a day, the same for everyone, with a par of 8 or more and the
  Classic rules. The day changes at midnight on the player's clock, and it also
  works when the game is opened from disk. The stats show the date as day/month
  instead of the level number, and the tagline and a new Help panel section
  explain the mode in Portuguese and English.
- Each day's fewest flips is saved apart from the level bests, for the last 60
  days, and Export, Import and the move from the old address carry it.
- Daily attempts are timed from the moment the stack appears, and the time is
  fixed at the solve, so typing initials costs nothing; restarting begins a new
  attempt. The win card shows the time, the Best cell shows it under the day's
  fewest flips, and it is saved with that best, so Export, Import and the move
  from the old address carry it too.
- A Share button on the Daily win card, sharing the date, flips, par, time and
  the game's address, or copying them where the device has no share sheet.
- A shared top 10 for each day's Daily stack when the game is played online:
  fewest flips first, then fastest time, with flips checked and the listed time
  taken by the server. A Scores button replaces Levels in Daily mode and opens
  the list.
- A solve that would make the top 10 opens a window asking for 3 initials.
  Posting is optional, retries are unlimited and only a player's best of the day
  is kept. A privacy notice in Portuguese and English says what is stored,
  including the IP address for 30 days, and what others see.
- There is no list when the game is opened from disk, and while the leaderboard
  is unavailable the Daily result, time and Share button still work.
- The Help panel explains the Daily time and top 10, in Portuguese and English.
- A fourth mode, Points (Pontos in Portuguese), on the same switch: 40 levels of
  6 to 10 pancakes with only 2 to 4 flips, too few to sort the stack, so the aim
  is to score as many points as possible. One point goes to each pancake where it
  would be in the sorted stack (it turns gold) and one to each pair of neighbours
  with consecutive sizes, the biggest next to the plate included (green bar), in
  place of the "Mark bad joins" marks.
- In Points mode the score is the best total reached in the attempt, so undoing a
  flip also undoes its points, and the level ends when the flips run out. 3 stars
  go to the true maximum and 2 to a score within 2 points of it. The stats show
  the flips used out of those allowed and the points, a line under the stack adds
  them up, and the tagline and a new Help panel section explain the mode in
  Portuguese and English.
- Points progress is saved separately, and Export, Import and the move from the
  old address carry it.
- A fifth mode, Heavy (Pesadas in Portuguese), on the same switch: each flip
  costs the number of pancakes it lifts and the lowest total wins, so several
  small flips can weigh less than a few big ones. It has 39 levels of 3 to 9
  pancakes, each with the lowest possible total as par.
- In Heavy mode the stats show the weight instead of the flips, and undoing a
  flip takes its weight back. 3 stars go to par and 2 to a total within a tenth
  of par (at least 3 over), and the tagline and a new Help panel section explain
  the mode in Portuguese and English.
- Heavy progress is saved separately, keeping each level's lowest total, and
  Export, Import and the move from the old address carry it.

### Fixed

- In Classic mode, pointing at the top pancake, by hovering, pressing or dragging
  onto it, leaves the spatula where it was instead of retracting it, since
  flipping the top pancake alone does nothing there.

### Removed

- The Hint button and its line in the Help panel, in both languages, for now,
  until it is settled what a hint should be. It marked the bad joins on the first
  press and lit up an optimal flip on the second, capping the level at 1 star.

## [1.0.0] - 2026-12-22

### Added

- The pancake sorting puzzle: flip the top of the stack until the biggest
  pancake is at the bottom, in as few flips as possible, with touch, mouse or
  keyboard.
- 100 levels.
- The game's own address, jogar.deficientezinho.pt/flipstack/. Best scores,
  level and settings from the old GitHub Pages address are carried over.
- The version number, in the Help panel.
