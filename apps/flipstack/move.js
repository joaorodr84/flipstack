/* The game moved from GitHub Pages to its own address. Saved progress belongs to
   the old origin, so the old page sends it along in the URL fragment and the new
   one merges it. Runs before game.js, which reads the save. */
/* Data from outside (a moved or an imported save) can say anything, so only
   known values get in. A level keeps the fewest flips of the two. */
function mergeBest(save, from, levels = LEVELS) {
  save.best = save.best || {};
  for (const [key, flips] of Object.entries(from || {})) {
    const level = levels[key];
    if (!level || !Number.isInteger(flips) || flips < level.par) continue;
    if (!save.best[key] || flips < save.best[key]) save.best[key] = flips;
  }
}
function mergeSettings(save, from) {
  const s = from || {};
  for (const name of ["numbers", "left", "twostep", "joins"]) {
    if (typeof s[name] === "boolean") save.settings[name] = s[name];
  }
  if (s.lang === "pt" || s.lang === "en") save.settings.lang = s.lang;
}

// The daily results, by version and then by day: the fewest flips and, for the
// ones solved since the leaderboard, their time. Only the latest days are kept.
const DAILY_KEEP = 60;
function mergeDaily(save, from) {
  const version = Daily.VERSION;
  const mine = { ...save.daily?.best?.[version] };
  const times = { ...save.daily?.time?.[version] };
  for (const [day, flips] of Object.entries(from?.best?.[version] || {}).slice(-DAILY_KEEP)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isInteger(flips) || flips < Daily.level(day).par) continue;
    const ms = from.time?.[version]?.[day];
    const timed = Number.isInteger(ms) && ms > 0;
    if (!mine[day] || flips < mine[day]) {
      mine[day] = flips;
      if (timed) times[day] = ms; else delete times[day];
    } else if (flips === mine[day] && timed && !(times[day] <= ms)) times[day] = ms;
  }
  const latest = Object.fromEntries(Object.entries(mine).sort().slice(-DAILY_KEEP));
  const time = Object.fromEntries(Object.entries(times).filter(([day]) => day in latest));
  save.daily = {
    best: { ...save.daily?.best, [version]: latest },
    time: { ...save.daily?.time, [version]: time },
  };
}

// Records of a mode kept by rules version and then by level.
function mergeVersioned(save, mode, version, from, wins) {
  const mine = { ...save[mode]?.best?.[version] };
  for (const [key, value] of Object.entries(from?.best?.[version] || {})) {
    if (Number.isInteger(value) && wins(key, value, mine[key])) mine[key] = value;
  }
  save[mode] = { level: 0, ...save[mode], best: { ...save[mode]?.best, [version]: mine } };
}
// flip budget: more points win, up to what the level allows
function mergeBudget(save, from) {
  mergeVersioned(save, "budget", Solver.SCORING, from, (key, score, old) => {
    const level = BUDGET_LEVELS[key];
    return !!level && score >= 0 && score <= Solver.bestScore(level.stack, level.flips) && !(old >= score);
  });
}
// heavy flips: less weight wins, down to par
function mergeHeavy(save, from) {
  mergeVersioned(save, "heavy", Solver.HEAVY, from, (key, total, old) =>
    !!HEAVY_LEVELS[key] && total >= HEAVY_LEVELS[key].par && !(old <= total));
}

(function () {
  const KEY = "flipstack.v1";
  const NEW_HOME = "https://jogar.deficientezinho.pt/flipstack/";

  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      return s && typeof s === "object" ? s : null;
    } catch (e) { return null; }
  }

  // The old address: send the player on, but only once the new one answers, so
  // the game stays playable here if it is not up. An image needs no CORS.
  if (location.hostname === "joaorodr84.github.io") {
    const probe = new Image();
    probe.onload = () => {
      const s = read(); // read now, to include anything played while waiting
      // the play log stays behind: too big for an address, and nothing reads it
      const data = s && { best: s.best, level: s.level, burnt: s.burnt, daily: s.daily, budget: s.budget, heavy: s.heavy, mode: s.mode, seenRules: s.seenRules, settings: s.settings };
      location.replace(NEW_HOME + (data ? "#save=" + encodeURIComponent(JSON.stringify(data)) : ""));
    };
    probe.src = NEW_HOME + "icons/icon-16.png";
    return;
  }

  // The new address. Anyone can write such a link.
  if (!location.hash.startsWith("#save=")) return;
  try {
    const moved = JSON.parse(decodeURIComponent(location.hash.slice("#save=".length)));
    const mine = read();
    const save = mine || { best: {}, level: 0, seenRules: false, log: [], settings: {} };
    const burnt = moved.burnt || {};
    mergeBest(save, moved.best);
    save.burnt = { best: {}, level: 0, ...save.burnt };
    mergeBest(save.burnt, burnt.best, BURNT_LEVELS);
    mergeDaily(save, moved.daily);
    mergeBudget(save, moved.budget);
    mergeHeavy(save, moved.heavy);
    if (moved.seenRules === true) save.seenRules = true;
    // where they were and how they like it: only if they have not played here yet
    if (!mine) {
      if (Number.isInteger(moved.level) && LEVELS[moved.level]) save.level = moved.level;
      if (Number.isInteger(burnt.level) && BURNT_LEVELS[burnt.level]) save.burnt.level = burnt.level;
      if (BUDGET_LEVELS[moved.budget?.level]) save.budget.level = Number(moved.budget.level);
      if (HEAVY_LEVELS[moved.heavy?.level]) save.heavy.level = Number(moved.heavy.level);
      if (["burnt", "daily", "budget", "heavy"].includes(moved.mode)) save.mode = moved.mode;
      mergeSettings(save, moved.settings);
    }
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (e) { /* a damaged link or no storage: start as usual */ }
  history.replaceState(null, "", location.pathname + location.search);
})();
