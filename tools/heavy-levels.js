// Prints HEAVY_LEVELS for levels.js: node tools/heavy-levels.js
// A flip weighs the pancakes it lifts. Every par is exact: the lightest weight is
// worked out for all stacks of a size at once, outwards from the sorted one (a
// flip undoes itself, so the distance is the same both ways). Seeded.
const S = require("../apps/flipstack/solver.js");

let seed = 13;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

// Map of stack -> least total cost from the sorted stack, nearest first
function distances(n, cost) {
  const start = Array.from({ length: n }, (_, i) => i + 1).join("");
  const found = new Map([[start, 0]]), done = new Map(), buckets = [[start]];
  for (let d = 0; d < buckets.length; d++) {
    for (const key of buckets[d] || []) {
      if (done.has(key) || found.get(key) !== d) continue;
      done.set(key, d);
      const s = key.split("").map(Number);
      for (let k = 2; k <= n; k++) {
        const next = S.flipped(s, k).join(""), total = d + cost(k);
        if (!(found.get(next) <= total)) {
          found.set(next, total);
          (buckets[total] = buckets[total] || []).push(next);
        }
      }
    }
  }
  return done;
}

// Stacks whose lightest solution takes more flips than the fewest possible
function trades(n, weight) {
  const flips = distances(n, () => 1), light = new Map();
  for (const [key, count] of flips) { // lightest among the fewest-flip solutions
    const s = key.split("").map(Number);
    let best = count ? Infinity : 0;
    for (let k = 2; k <= n; k++) {
      const next = S.flipped(s, k).join("");
      if (flips.get(next) === count - 1) best = Math.min(best, k + light.get(next));
    }
    light.set(key, best);
  }
  return [...weight.keys()].filter((key) => light.get(key) > weight.get(key));
}

// pancakes and how many levels of that size
const GROUPS = [[3, 2], [4, 4], [5, 6], [6, 7], [7, 7], [8, 7], [9, 7]];
console.log("const HEAVY_LEVELS = [");
for (const [n, count] of GROUPS) {
  const weight = distances(n, (k) => k);
  // the small sizes only warm up; from 5 pancakes on, flip counting must not do
  const pool = (n < 5 ? [...weight.keys()] : trades(n, weight)).filter((key) => weight.get(key) >= n);
  const picked = new Set();
  while (picked.size < Math.min(count, pool.length)) picked.add(pool[Math.floor(rnd() * pool.length)]);
  for (const key of [...picked].sort((a, b) => weight.get(a) - weight.get(b))) {
    console.log(`  { stack: [${key.split("").join(", ")}], par: ${weight.get(key)} },`);
  }
}
console.log("];");
