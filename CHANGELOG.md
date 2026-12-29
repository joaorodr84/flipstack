# Changelog

Notable changes to FlipStack, newest first. Entries describe what the game does
now, not how it was built.

## [Unreleased]

### Added

- The levels screen shows the stars earned on each solved level, out of 3, based
  on the fewest flips it was solved in, so progress already made shows them too,
  and screen readers announce the level and its stars in Portuguese and English.
  A level once held to 1 star for using two hints shows the stars its flips
  deserve.

### Fixed

- Pointing at the top pancake, by hovering, pressing or dragging onto it, leaves
  the spatula where it was instead of retracting it, since flipping the top
  pancake alone does nothing.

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
