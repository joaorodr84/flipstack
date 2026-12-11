/* Optimal pancake sorting: IDA* with the gap ("bad joins") heuristic.
   A stack is an array of sizes from the top down; the plate counts as size n+1. */
(function (root) {
  function badJoins(s) {
    const n = s.length;
    let g = 0;
    for (let i = 0; i < n; i++) {
      const below = i + 1 < n ? s[i + 1] : n + 1;
      if (Math.abs(s[i] - below) !== 1) g++;
    }
    return g;
  }

  function flipped(s, k) {
    return s.slice(0, k).reverse().concat(s.slice(k));
  }

  function isSorted(s) {
    return s.every((v, i) => v === i + 1);
  }

  /* Returns one shortest list of flip sizes. */
  function solve(stack) {
    const a = stack.slice();
    const path = [];
    function reverse(k) {
      for (let i = 0, j = k - 1; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
    }
    function search(g, bound, last) {
      const h = badJoins(a);
      if (g + h > bound) return g + h;
      if (isSorted(a)) return true;
      let next = Infinity;
      for (let k = 2; k <= a.length; k++) {
        if (k === last) continue;
        reverse(k);
        path.push(k);
        const r = search(g + 1, bound, k);
        reverse(k);
        if (r === true) return true;
        path.pop();
        if (r < next) next = r;
      }
      return next;
    }
    let bound = badJoins(a);
    for (;;) {
      const r = search(0, bound, 0);
      if (r === true) return path.slice();
      bound = r;
    }
  }

  const api = { badJoins, flipped, isSorted, solve };
  if (typeof module !== "undefined") module.exports = api;
  else root.Solver = api;
})(this);
