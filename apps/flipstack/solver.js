/* Optimal pancake sorting: IDA* with the gap ("bad joins") heuristic.
   A stack is an array of sizes from the top down; the plate counts as size n+1.
   With burnt pancakes a size is negative while its burnt side faces up: a flip
   also negates what it lifts, and only the all-positive order is sorted. */
(function (root) {
  // A join is good between neighbours of consecutive sizes. Burnt, they must also
  // face the same way, the right way round, so the difference keeps its sign.
  function isGoodJoin(above, below, burnt) {
    return (burnt ? below - above : Math.abs(above - below)) === 1;
  }

  // One flip changes one join, so the count never overestimates the flips left.
  function badJoins(s, burnt) {
    const n = s.length;
    let g = 0;
    for (let i = 0; i < n; i++) {
      const below = i + 1 < n ? s[i + 1] : n + 1;
      if (!isGoodJoin(s[i], below, burnt)) g++;
    }
    return g;
  }

  function flipped(s, k, burnt) {
    const top = s.slice(0, k).reverse();
    return (burnt ? top.map((v) => -v) : top).concat(s.slice(k));
  }

  function isSorted(s) {
    return s.every((v, i) => v === i + 1);
  }

  /* Returns one shortest list of flip sizes. */
  function solve(stack, burnt) {
    const a = stack.slice();
    const path = [];
    function reverse(k) {
      for (let i = 0, j = k - 1; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
      if (burnt) for (let i = 0; i < k; i++) a[i] = -a[i];
    }
    function search(g, bound, last) {
      const h = badJoins(a, burnt);
      if (g + h > bound) return g + h;
      if (isSorted(a)) return true;
      let next = Infinity;
      // alone, the top pancake only changes when it has a side to turn over
      for (let k = burnt ? 1 : 2; k <= a.length; k++) {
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
    let bound = badJoins(a, burnt);
    for (;;) {
      const r = search(0, bound, 0);
      if (r === true) return path.slice();
      bound = r;
    }
  }

  const api = { isGoodJoin, badJoins, flipped, isSorted, solve };
  if (typeof module !== "undefined") module.exports = api;
  else root.Solver = api;
})(this);
