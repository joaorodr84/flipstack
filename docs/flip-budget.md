# Flip budget mode (FLIPSTACK-14)

Decided with the owner on 29 December 2026 and built the same day, as the Points
mode. Its 40 levels come from `tools/budget-levels.js`.

## The game

A stack and a number of flips that is too small to sort it. Get the most points.

## Points

One point for each of these:

- **Position:** a pancake is where it would be in the sorted stack.
- **Neighbors:** two touching pancakes are one size apart, in either order. The
  biggest pancake resting on the plate counts too. This is the good join of
  `Solver.isGoodJoin`, which "Mark bad joins" already uses.

A sorted stack of n pancakes scores 2n. Example, from top to bottom:

| Stack | Position | Neighbors | Total (of 10) |
| --- | --- | --- | --- |
| 3, 2, 1, 5, 4 | 1 | 3 | 4 |
| After flipping the top 3: 1, 2, 3, 5, 4 | 3 | 3 | 6 |

- The score is the **best total reached at any moment** within the flips, the
  starting stack included. Undoing a flip also undoes its points.
- The device finds the true maximum by trying every line of flips, and shows it
  at the end.
- Light up the pancakes that are in place, and mark the joined pairs.

## Scoring version and high scores

The rules above are **scoring version 1**. Every saved score carries the version
it was made under, both a record on the device and a row in a shared table.

- Scores of different versions are never ranked or compared together.
- Raise the version for any change that makes scores not comparable: the points,
  their weights, or what counts as the score.
- With a server, the server computes the score and sets the version. It never
  takes either from the browser.
- Export and import keep the version.

A shared table keeps only the top 10, so old scores cannot all be recalculated
under new rules. That is why each version keeps its own list.

## Why both kinds of point

A flip changes at most one join, so neighbor points move by 1 at most and taking
the best next flip usually wins. A flip can move every pancake it lifts, so
position points make the player think about where each group ends up.

## What was measured

100 stacks, 25 each of 7, 8, 9 and 10 pancakes, each needing at least n - 1
flips to sort, with 3 to 5 flips and at least 2 fewer than needed. The players
are simulated: one takes the best next flip, one looks two flips ahead, ties
broken at random, 20 games each. The figures are how often they reached the
maximum.

| Scoring | Average start → best | 1 ahead | 2 ahead | Last flip raises the maximum |
| --- | --- | --- | --- | --- |
| Position only | 1.0 → 5.1 | 15% | 36% | 74 |
| Neighbors only | 1.2 → 5.0 | 78% | 88% | 90 |
| **Position + neighbors** | 2.1 → 8.9 | 16% | 33% | 90 |
| Position counts double | 3.1 → 14.0 | 11% | 27% | 90 |
| Neighbors count double | 3.3 → 13.3 | 24% | 40% | 95 |

In 80 of the 100 stacks, no line of flips reaches both the best position score
and the best neighbor score.

Rejected: neighbors alone (too easy), position alone (narrower range of scores),
and weights (doubling position is only a little harder and is harder to explain;
doubling neighbors is easier).

This shows that the obvious shortcuts do not work, not that the mode is fun.
The first levels were made without that play test, so play some before a
release.

## Test stacks

Listed from the top down. The last three columns are the best score within the
flips. "To sort" is the fewest flips that sort the stack. These are test data,
not chosen levels.

| # | Stack | Flips | To sort | Position | Neighbors | Sum |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 3 7 1 2 5 6 4 | 3 | 6 | 5 | 4 | 8 |
| 2 | 7 2 5 4 1 3 6 | 4 | 6 | 5 | 5 | 10 |
| 3 | 2 4 1 6 3 5 7 | 4 | 6 | 5 | 5 | 10 |
| 4 | 7 3 5 1 2 6 4 | 4 | 7 | 5 | 5 | 8 |
| 5 | 1 5 7 2 4 6 3 | 3 | 7 | 4 | 3 | 6 |
| 6 | 7 5 1 3 2 4 6 | 4 | 7 | 5 | 5 | 10 |
| 7 | 2 5 1 3 4 7 6 | 4 | 6 | 5 | 5 | 10 |
| 8 | 2 4 1 7 5 6 3 | 3 | 6 | 4 | 4 | 7 |
| 9 | 1 7 3 2 6 5 4 | 4 | 6 | 5 | 5 | 10 |
| 10 | 2 5 3 1 7 4 6 | 3 | 7 | 3 | 3 | 5 |
| 11 | 5 2 1 4 3 7 6 | 3 | 6 | 4 | 5 | 8 |
| 12 | 7 4 5 6 2 1 3 | 4 | 6 | 5 | 5 | 10 |
| 13 | 5 7 6 2 3 4 1 | 3 | 6 | 5 | 5 | 10 |
| 14 | 2 4 7 5 1 3 6 | 3 | 7 | 3 | 3 | 5 |
| 15 | 3 6 7 5 2 4 1 | 4 | 6 | 5 | 5 | 10 |
| 16 | 7 4 2 6 3 5 1 | 4 | 7 | 5 | 4 | 8 |
| 17 | 1 7 3 2 4 6 5 | 4 | 6 | 5 | 5 | 10 |
| 18 | 6 3 7 4 5 1 2 | 4 | 6 | 5 | 5 | 10 |
| 19 | 6 7 4 2 5 1 3 | 3 | 6 | 3 | 4 | 6 |
| 20 | 1 6 4 3 5 2 7 | 3 | 6 | 5 | 5 | 9 |
| 21 | 6 7 3 5 2 4 1 | 3 | 6 | 3 | 4 | 5 |
| 22 | 5 2 7 4 3 6 1 | 3 | 7 | 5 | 4 | 8 |
| 23 | 4 2 7 6 1 3 5 | 4 | 6 | 5 | 5 | 10 |
| 24 | 6 1 4 5 3 7 2 | 3 | 6 | 4 | 4 | 7 |
| 25 | 1 6 5 3 2 7 4 | 5 | 7 | 5 | 5 | 9 |
| 26 | 3 7 4 6 2 5 8 1 | 3 | 8 | 4 | 3 | 6 |
| 27 | 6 8 2 7 3 4 5 1 | 3 | 7 | 4 | 5 | 7 |
| 28 | 1 4 8 6 2 3 7 5 | 4 | 8 | 6 | 5 | 10 |
| 29 | 4 7 2 8 1 6 5 3 | 3 | 7 | 4 | 4 | 6 |
| 30 | 6 1 8 2 5 7 3 4 | 5 | 8 | 6 | 6 | 11 |
| 31 | 5 8 3 4 2 6 7 1 | 4 | 7 | 6 | 5 | 11 |
| 32 | 2 6 4 8 7 5 3 1 | 4 | 7 | 6 | 5 | 10 |
| 33 | 1 8 3 5 4 7 6 2 | 5 | 8 | 6 | 6 | 10 |
| 34 | 1 3 5 2 4 8 7 6 | 4 | 7 | 4 | 5 | 9 |
| 35 | 1 7 8 4 6 2 5 3 | 4 | 8 | 5 | 5 | 9 |
| 36 | 5 1 8 2 6 7 4 3 | 4 | 7 | 5 | 6 | 9 |
| 37 | 1 4 2 7 6 3 8 5 | 5 | 8 | 6 | 6 | 10 |
| 38 | 4 7 2 6 8 1 5 3 | 4 | 8 | 4 | 4 | 7 |
| 39 | 6 8 1 4 5 2 7 3 | 5 | 8 | 6 | 6 | 10 |
| 40 | 6 8 1 4 2 5 3 7 | 4 | 8 | 4 | 4 | 7 |
| 41 | 4 1 3 7 5 6 8 2 | 3 | 7 | 5 | 4 | 8 |
| 42 | 1 5 3 2 8 6 4 7 | 5 | 8 | 5 | 5 | 10 |
| 43 | 3 5 7 2 6 1 4 8 | 5 | 7 | 6 | 6 | 10 |
| 44 | 5 1 6 8 3 7 2 4 | 3 | 8 | 3 | 3 | 6 |
| 45 | 5 8 3 7 6 1 4 2 | 5 | 7 | 5 | 6 | 10 |
| 46 | 3 5 2 7 1 8 6 4 | 3 | 8 | 3 | 3 | 5 |
| 47 | 1 3 4 7 2 5 8 6 | 5 | 7 | 6 | 6 | 12 |
| 48 | 1 8 2 3 7 5 6 4 | 3 | 7 | 6 | 5 | 10 |
| 49 | 4 8 5 1 7 2 6 3 | 4 | 8 | 4 | 4 | 7 |
| 50 | 2 5 1 6 3 7 4 8 | 4 | 7 | 6 | 5 | 10 |
| 51 | 6 4 2 9 3 1 5 7 8 | 5 | 8 | 6 | 6 | 12 |
| 52 | 7 8 4 6 9 1 3 2 5 | 5 | 8 | 6 | 7 | 11 |
| 53 | 8 1 6 3 2 7 9 4 5 | 3 | 8 | 4 | 5 | 8 |
| 54 | 1 9 4 5 3 7 2 8 6 | 5 | 9 | 6 | 6 | 10 |
| 55 | 5 9 3 1 2 7 6 4 8 | 3 | 8 | 4 | 5 | 7 |
| 56 | 8 4 1 7 3 5 6 2 9 | 5 | 8 | 7 | 7 | 12 |
| 57 | 3 2 9 4 7 5 8 1 6 | 5 | 8 | 6 | 6 | 10 |
| 58 | 4 8 5 7 6 1 2 9 3 | 5 | 8 | 7 | 6 | 12 |
| 59 | 4 8 5 7 3 9 2 1 6 | 5 | 8 | 7 | 6 | 12 |
| 60 | 3 7 5 2 4 8 1 9 6 | 3 | 9 | 4 | 3 | 6 |
| 61 | 8 5 7 1 4 2 3 9 6 | 5 | 8 | 6 | 6 | 10 |
| 62 | 7 3 2 5 8 4 9 1 6 | 3 | 8 | 4 | 4 | 6 |
| 63 | 3 7 2 8 1 5 4 9 6 | 4 | 8 | 4 | 5 | 8 |
| 64 | 2 8 4 7 5 9 1 6 3 | 4 | 9 | 5 | 4 | 8 |
| 65 | 1 3 8 4 7 9 6 2 5 | 5 | 10 | 5 | 5 | 10 |
| 66 | 6 9 4 2 5 8 1 7 3 | 5 | 10 | 6 | 5 | 10 |
| 67 | 1 2 9 4 7 3 5 6 8 | 3 | 8 | 5 | 4 | 8 |
| 68 | 1 4 3 2 9 5 7 6 8 | 3 | 8 | 5 | 5 | 9 |
| 69 | 1 6 3 8 9 5 2 4 7 | 3 | 9 | 5 | 4 | 8 |
| 70 | 6 3 5 9 2 8 1 7 4 | 5 | 10 | 5 | 5 | 9 |
| 71 | 6 3 1 8 7 5 9 2 4 | 5 | 9 | 6 | 6 | 10 |
| 72 | 5 7 2 9 6 3 8 1 4 | 3 | 9 | 4 | 3 | 5 |
| 73 | 3 7 9 4 2 5 6 1 8 | 5 | 8 | 6 | 6 | 11 |
| 74 | 5 2 1 9 7 4 8 6 3 | 4 | 8 | 5 | 5 | 8 |
| 75 | 2 5 4 6 1 8 3 9 7 | 4 | 9 | 5 | 5 | 9 |
| 76 | 9 4 7 3 10 5 6 1 8 2 | 3 | 10 | 5 | 4 | 8 |
| 77 | 8 5 4 1 7 2 6 10 3 9 | 5 | 9 | 6 | 6 | 11 |
| 78 | 7 4 5 9 2 10 6 8 1 3 | 4 | 10 | 6 | 5 | 10 |
| 79 | 10 5 3 7 2 8 9 1 6 4 | 3 | 10 | 4 | 4 | 7 |
| 80 | 7 2 8 5 3 9 6 10 1 4 | 3 | 10 | 3 | 3 | 6 |
| 81 | 6 4 8 1 10 2 3 5 7 9 | 5 | 9 | 6 | 6 | 11 |
| 82 | 4 3 10 8 1 7 9 5 2 6 | 5 | 9 | 6 | 6 | 11 |
| 83 | 4 10 6 7 1 2 9 5 3 8 | 3 | 10 | 5 | 5 | 8 |
| 84 | 5 9 4 3 1 8 10 6 2 7 | 5 | 9 | 6 | 6 | 11 |
| 85 | 8 4 7 3 10 6 1 2 9 5 | 4 | 9 | 6 | 5 | 9 |
| 86 | 5 6 1 8 10 2 7 3 4 9 | 5 | 9 | 7 | 6 | 13 |
| 87 | 2 10 4 5 8 1 9 3 7 6 | 4 | 9 | 6 | 6 | 10 |
| 88 | 1 9 5 10 3 6 4 2 8 7 | 3 | 9 | 4 | 4 | 6 |
| 89 | 1 8 10 4 6 7 9 5 2 3 | 3 | 9 | 5 | 5 | 8 |
| 90 | 8 6 3 5 1 7 10 2 4 9 | 4 | 10 | 5 | 4 | 8 |
| 91 | 3 5 2 4 7 9 6 8 10 1 | 5 | 10 | 5 | 5 | 9 |
| 92 | 4 1 2 8 10 9 3 6 5 7 | 5 | 9 | 7 | 7 | 13 |
| 93 | 3 5 4 9 1 6 10 2 7 8 | 5 | 9 | 7 | 7 | 11 |
| 94 | 8 2 9 10 6 3 4 7 1 5 | 4 | 9 | 6 | 6 | 10 |
| 95 | 1 9 7 3 8 6 4 2 10 5 | 3 | 11 | 3 | 3 | 5 |
| 96 | 2 5 10 7 9 8 6 1 4 3 | 4 | 9 | 5 | 6 | 10 |
| 97 | 7 9 6 2 4 1 3 10 5 8 | 5 | 10 | 6 | 5 | 9 |
| 98 | 6 3 7 10 1 2 9 5 4 8 | 5 | 9 | 7 | 6 | 12 |
| 99 | 4 9 1 10 2 8 5 6 3 7 | 5 | 10 | 6 | 6 | 10 |
| 100 | 6 4 8 5 2 7 1 3 10 9 | 5 | 10 | 6 | 6 | 11 |
