// Prints BUDGET_LEVELS for levels.js: node tools/budget-levels.js
// Seeded, so it prints the same levels every time.
const S = require("../apps/flipstack/solver.js");

let seed = 14;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const int = (n) => Math.floor(rnd() * n);

// how often a player who only takes the best next flip reaches the maximum
function greedy(stack, flips, max) {
  let wins = 0;
  for (let game = 0; game < 40; game++) {
    let s = stack, seen = S.points(s), last = 0;
    for (let d = 0; d < flips; d++) {
      let top = -1, ks = [];
      for (let k = 2; k <= s.length; k++) {
        if (k === last) continue;
        const v = S.points(S.flipped(s, k));
        if (v > top) { top = v; ks = [k]; } else if (v === top) ks.push(k);
      }
      last = ks[int(ks.length)];
      s = S.flipped(s, last);
      seen = Math.max(seen, S.points(s));
    }
    if (seen === max) wins++;
  }
  return wins / 40;
}

// pancakes, flips, and how often the one-flip-ahead player may win
const GROUPS = [[6, 2, 0.5], [7, 3, 0.3], [8, 3, 0.25], [9, 4, 0.15], [10, 4, 0.15]];
const PER_GROUP = 8;
const used = new Set();
console.log("const BUDGET_LEVELS = [");
for (const [n, flips, easy] of GROUPS) {
  for (let found = 0; found < PER_GROUP;) {
    const stack = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) {
      const j = int(i + 1);
      [stack[i], stack[j]] = [stack[j], stack[i]];
    }
    if (used.has(stack.join()) || S.solve(stack).length < flips + 2) continue;
    const max = S.bestScore(stack, flips);
    if (max - S.points(stack) < 3 || greedy(stack, flips, max) > easy) continue;
    used.add(stack.join());
    console.log(`  { stack: [${stack.join(", ")}], flips: ${flips} },`);
    found++;
  }
}
console.log("];");
