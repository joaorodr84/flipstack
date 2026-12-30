/* The daily stack: one a day, the same for everyone, built from the date alone so
   it needs no server. The server loads this file too, to check scores. Changing anything here changes the puzzles, so raise
   VERSION: results are kept apart by version. */
(function (root) {
  const VERSION = 1;
  const SIZE = 9, MIN_PAR = 8;
  const made = new Map();
  const Solver = root.Solver || require("./solver.js"); // require: on the server

  // the player's local date
  function dayKey(date) {
    const two = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  }

  // FNV-1a, then mulberry32
  function random(text) {
    let seed = 2166136261;
    for (const c of text) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
    return () => {
      let t = (seed = (seed + 0x6d2b79f5) | 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function level(day) {
    if (!made.has(day)) {
      const rnd = random(`flipstack-daily-${VERSION}:${day}`);
      for (;;) {
        const stack = Array.from({ length: SIZE }, (_, i) => i + 1);
        for (let i = SIZE - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [stack[i], stack[j]] = [stack[j], stack[i]];
        }
        const par = Solver.solve(stack).length;
        if (par < MIN_PAR) continue;
        made.set(day, { stack, par });
        break;
      }
    }
    return made.get(day);
  }

  root.Daily = { VERSION, dayKey, level };
})(this);
