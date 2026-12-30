// Set on each release, to match its tag.
const VERSION = "1.0.0";
const SAVE_KEY = "flipstack.v1";
const LOG_LIMIT = 3000;
const EXPORT_LIMIT = 100000; // characters; a real export is a few thousand
const FLIP_MS = 300;
const CANCEL_PX = 90; // sideways drag that cancels an aim
const PULL_PX = 20;   // outward pull on the spatula handle that flips

const $ = (id) => document.getElementById(id);
const stage = $("stage"), stackEl = $("stack"), spatula = $("spatula");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const TEXT = {
  pt: {
    tagline: "Vira panquecas: a maior em baixo, a menor em cima.",
    burntTagline: "A maior em baixo e todos os lados queimados virados para baixo.",
    mode: "Modo", classic: "Clássico", burnt: "Queimadas", burntTitle: "Panquecas queimadas",
    burntUp: "queimada para cima",
    heavy: "Pesadas", weight: "Peso", heavyTitle: "Viragens pesadas",
    heavyTagline: "Cada viragem pesa as panquecas que levanta.",
    heavyList: [
      "Cada viragem custa o número de panquecas que levanta: virar 5 custa 5.",
      "Ordena a pilha com o menor peso total. O par é o menor peso possível.",
      "Às vezes várias viragens pequenas pesam menos do que poucas grandes.",
    ],
    heavyResult: (w, p) => `Peso ${w} (par ${p})`,
    budget: "Pontos", points: "Pontos", budgetTitle: "Pontos com viragens contadas",
    budgetTagline: "Poucas viragens, o máximo de pontos.",
    budgetList: [
      "As viragens não chegam para ordenar a pilha. Faz o máximo de pontos.",
      "Um ponto por cada panqueca no lugar que teria na pilha ordenada (fica dourada).",
      "Um ponto por cada par de vizinhas com tamanhos seguidos, incluindo a maior junto ao prato (traço verde).",
      "Conta o melhor total a que chegares. Desfazer uma viragem também desfaz os pontos dela.",
    ],
    tally: (p, n) => `Lugar ${p} + vizinhas ${n} = ${p + n}`, outOfFlips: "Acabaram as viragens!",
    scored: (s, m) => `${s} ${s === 1 ? "ponto" : "pontos"} de ${m} possíveis`,
    daily: "Diário", day: "Dia", dailyTitle: "Pilha do dia",
    dailyTagline: "Uma pilha nova por dia, igual para todos.",
    dailyList: [
      "Cada dia há uma pilha nova de 9 panquecas, a mesma para toda a gente. O dia muda à meia-noite do teu relógio.",
      "As regras são as do modo clássico. O recorde de cada dia é guardado à parte.",
      "O tempo conta desde que a pilha aparece até ficar ordenada. Reiniciar começa uma nova tentativa.",
      "Na versão online há uma tabela por dia com os 10 melhores: menos viragens e, em caso de empate, menos tempo. Publicar é opcional e podes tentar as vezes que quiseres: conta a melhor.",
    ],
    scores: "Tabela", boardTitle: (d) => `Melhores de ${d}`, share: "Partilhar", copied: "Copiado!",
    post: "Publicar", initials: "As tuas iniciais (3 letras)", notNow: "Agora não",
    loading: "A carregar…", noScores: "Ainda sem resultados. Sê o primeiro!", noBoard: "A tabela não está disponível agora.",
    badInitials: "Escolhe outras iniciais.", postFailed: "Não foi possível publicar. Tenta outra vez.",
    runExpired: "Esta tentativa já não pode ser publicada. Reinicia e tenta de novo.",
    ranked: (r) => `Ficaste em ${r}.º lugar.`, notRanked: "Não entrou na tabela.",
    privacy: "Se publicares, ficam no servidor as iniciais, as viragens, o tempo, a data e o país e, durante 30 dias, o endereço IP (para detetar batota) e um código aleatório deste dia (para guardar só o teu melhor). Os outros veem as iniciais, as viragens e o tempo.",
    burntList: [
      "Cada panqueca tem um lado queimado. Virar também vira cada panqueca ao contrário.",
      "Ordena por tamanho, com todos os lados queimados para baixo. O número escuro marca uma panqueca com o queimado para cima.",
      "Aqui vale a pena virar só a panqueca de cima: muda-lhe o lado.",
      "Aqui, uma boa junção são duas que estão em ordem com os lados queimados para baixo, ou que ficariam se virassem juntas.",
      "Este modo tem níveis, pares e recordes próprios.",
    ],
    level: "Nível", flips: "Viragens", best: "Recorde",
    flip: "Virar", undo: "↶ Desfazer", restart: "↻ Reiniciar",
    levels: "Níveis", rules: "Ajuda", close: "Fechar", retry: "Repetir", next: "Seguinte →",
    help: "Toca numa panqueca para virar. Teclado: ↑ ↓ e Espaço · Z desfaz · R reinicia",
    rulesTitle: "Como jogar", settings: "Definições", language: "Idioma", version: "Versão",
    numbers: "Mostrar números", left: "Espátula à esquerda", twostep: "Confirmar antes de virar", joins: "Marcar más junções",
    data: "Os teus dados", exportData: "Exportar", importData: "Importar",
    imported: "Dados importados.", badFile: "Este ficheiro não é um jogo guardado do FlipStack. Nada mudou.",
    solved: "Pilha ordenada!", result: (f, p) => `${f} ${f === 1 ? "viragem" : "viragens"} (par ${p})`,
    order: (s) => `De cima para baixo: ${s}`,
    levelStars: (l, s) => `Nível ${l}, ${s} de 3 estrelas`,
    list: [
      "Ordena a pilha: a menor panqueca em cima, a maior junto ao prato.",
      "Prime uma panqueca para apontar a espátula e larga para virar essa panqueca e todas as de cima.",
      "Arrasta para cima ou para baixo para ajustar. Arrasta para o lado para cancelar.",
      "O par é o menor número de viragens possível.",
      "A definição «Marcar más junções» mostra onde duas vizinhas, ou a panqueca de baixo e o prato, não têm tamanhos seguidos. Cada viragem corrige no máximo uma, mas às vezes é preciso virar sem corrigir nenhuma.",
    ],
  },
  en: {
    tagline: "Flip pancakes: biggest at the bottom, smallest on top.",
    burntTagline: "Biggest at the bottom and every burnt side down.",
    mode: "Mode", classic: "Classic", burnt: "Burnt", burntTitle: "Burnt pancakes",
    burntUp: "burnt side up",
    heavy: "Heavy", weight: "Weight", heavyTitle: "Heavy flips",
    heavyTagline: "Each flip weighs the pancakes it lifts.",
    heavyList: [
      "Each flip costs the number of pancakes it lifts: flipping 5 costs 5.",
      "Sort the stack with the lowest total weight. Par is the lowest possible.",
      "Sometimes several small flips weigh less than a few big ones.",
    ],
    heavyResult: (w, p) => `Weight ${w} (par ${p})`,
    budget: "Points", points: "Points", budgetTitle: "Points on a flip budget",
    budgetTagline: "Few flips, as many points as you can.",
    budgetList: [
      "There are too few flips to sort the stack. Score as many points as you can.",
      "One point for each pancake where it would be in the sorted stack (it turns gold).",
      "One point for each pair of neighbours with consecutive sizes, the biggest next to the plate included (green bar).",
      "The best total you reach counts. Undoing a flip also undoes its points.",
    ],
    tally: (p, n) => `Position ${p} + neighbours ${n} = ${p + n}`, outOfFlips: "Out of flips!",
    scored: (s, m) => `${s} ${s === 1 ? "point" : "points"} of a possible ${m}`,
    daily: "Daily", day: "Day", dailyTitle: "Daily stack",
    dailyTagline: "A new stack every day, the same for everyone.",
    dailyList: [
      "Every day has a new stack of 9 pancakes, the same for everyone. The day changes at midnight on your clock.",
      "The rules are the classic ones. Each day's best is kept apart.",
      "The time runs from the moment the stack appears until it is sorted. Restarting begins a new attempt.",
      "Online, each day has a top 10: fewest flips and, on a tie, fastest time. Posting is optional and you can retry as often as you like: your best counts.",
    ],
    scores: "Scores", boardTitle: (d) => `Best of ${d}`, share: "Share", copied: "Copied!",
    post: "Post score", initials: "Your initials (3 letters)", notNow: "Not now",
    loading: "Loading…", noScores: "No scores yet. Be the first!", noBoard: "The leaderboard is not available right now.",
    badInitials: "Choose other initials.", postFailed: "Could not post. Try again.",
    runExpired: "This attempt can no longer be posted. Restart and try again.",
    ranked: (r) => `You are number ${r}.`, notRanked: "It did not make the list.",
    privacy: "Posting stores your initials, flips, time, date and country on the server and, for 30 days, your IP address (to spot cheating) and a random code for this day (to keep only your best). Others see the initials, flips and time.",
    burntList: [
      "Every pancake has one burnt side. A flip also turns each pancake it lifts over.",
      "Sort by size with every burnt side down. A dark number marks a pancake with its burnt side up.",
      "Here flipping the top pancake alone is a real move: it turns it over.",
      "Here a good join is two that are in order with both burnt sides down, or would be if turned over together.",
      "This mode has its own levels, pars and best scores.",
    ],
    level: "Level", flips: "Flips", best: "Best",
    flip: "Flip", undo: "↶ Undo", restart: "↻ Restart",
    levels: "Levels", rules: "Help", close: "Close", retry: "Retry", next: "Next →",
    help: "Tap a pancake to flip. Keyboard: ↑ ↓ and Space · Z undo · R restart",
    rulesTitle: "How to play", settings: "Settings", language: "Language", version: "Version",
    numbers: "Show numbers", left: "Spatula on the left", twostep: "Confirm before flipping", joins: "Mark bad joins",
    data: "Your data", exportData: "Export", importData: "Import",
    imported: "Data imported.", badFile: "This file is not a FlipStack save. Nothing changed.",
    solved: "Stack sorted!", result: (f, p) => `${f} ${f === 1 ? "flip" : "flips"} (par ${p})`,
    order: (s) => `Top to bottom: ${s}`,
    levelStars: (l, s) => `Level ${l}, ${s} of 3 stars`,
    list: [
      "Sort the stack: smallest pancake on top, biggest next to the plate.",
      "Press a pancake to aim the spatula, release to flip it together with everything above.",
      "Drag up or down to adjust. Drag sideways to cancel.",
      "Par is the fewest flips possible.",
      "The \"Mark bad joins\" setting shows where two neighbours, or the bottom pancake and the plate, are not consecutive sizes. A flip fixes at most one, but sometimes you must flip without fixing any.",
    ],
  },
};

function readSave() {
  // best and level are the classic mode's; the burnt mode keeps its own
  const base = { best: {}, level: 0, burnt: { best: {}, level: 0 }, daily: { best: {} }, budget: { best: {}, level: 0 }, heavy: { best: {}, level: 0 }, mode: "classic", seenRules: false, log: [], settings: { numbers: true, left: false, twostep: false, joins: false, lang: null } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === "object") return { ...base, ...s, burnt: { ...base.burnt, ...s.burnt }, budget: { ...base.budget, ...s.budget }, heavy: { ...base.heavy, ...s.heavy }, settings: { ...base.settings, ...s.settings } };
  } catch (e) { /* storage unavailable */ }
  return base;
}
const save = readSave();
if (!save.settings.lang) save.settings.lang = navigator.language.startsWith("pt") ? "pt" : "en";
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
}
// The play log never leaves the device.
function log(event, data) {
  save.log.push({ t: Date.now(), mode: save.mode, level: levelIndex, event, ...data });
  if (save.log.length > LOG_LIMIT) save.log.splice(0, save.log.length - LOG_LIMIT);
  writeSave();
}

const T = () => TEXT[save.settings.lang];

const isBurnt = () => save.mode === "burnt";
const isDaily = () => save.mode === "daily";
let today = Daily.dayKey(new Date()); // the day of the daily stack in play
const isBudget = () => save.mode === "budget";
const isHeavy = () => save.mode === "heavy";
const levels = () => isDaily() ? [Daily.level(today)] : isBudget() ? BUDGET_LEVELS : isHeavy() ? HEAVY_LEVELS : isBurnt() ? BURNT_LEVELS : LEVELS;
const progress = () => isBurnt() ? save.burnt : isBudget() ? save.budget : isHeavy() ? save.heavy : save; // holds the level in play
const savedLevel = () => isDaily() ? 0 : progress().level;
const record = (i) => isDaily() ? save.daily.best[Daily.VERSION]?.[today]
  : isBudget() ? save.budget.best[Solver.SCORING]?.[i]
  : isHeavy() ? save.heavy.best[Solver.HEAVY]?.[i] : progress().best[i];
const dailyTime = () => save.daily.time?.[Daily.VERSION]?.[today];
function setRecord(i, value, ms) {
  if (isDaily()) mergeDaily(save, { best: { [Daily.VERSION]: { [today]: value } }, time: { [Daily.VERSION]: { [today]: ms } } });
  else if (isBudget()) mergeBudget(save, { best: { [Solver.SCORING]: { [i]: value } } });
  else if (isHeavy()) mergeHeavy(save, { best: { [Solver.HEAVY]: { [i]: value } } });
  else progress().best[i] = value;
}
// the best reached in this attempt: the flips taken back no longer count
const attemptScore = () => Math.max(...[...history, stack].map(Solver.points));
const maxScores = new Map();
function maxScore(level) {
  if (!maxScores.has(level)) maxScores.set(level, Solver.bestScore(level.stack, level.flips));
  return maxScores.get(level);
}
// The fewest pancakes worth flipping: the top one alone changes only if it has sides.
const minK = () => isBurnt() ? 1 : 2;

let levelIndex = 0;
let stack = [];        // sizes, top first; negative = burnt side up
let els = new Map();   // size -> element
let history = [];
let lifted = [];       // the size of each flip in history
let aim = 0;           // number of pancakes the spatula is under; 0 = none
let lastAim = 2;
let won = false;
let attempt = null;    // the daily attempt in play: its start and run token
let busy = false;
let queue = [];

/* Scale the whole game to the window. A transform keeps pointer maths simple:
   screen distances are just local distances times uiScale. */
let uiScale = 1;
function fit() {
  const main = document.querySelector("main");
  // measure as if the stack had 10 pancakes, so the size does not jump between levels
  const tallest = main.offsetHeight + (10 - stack.length) * rowHeight();
  const s = Math.min(innerWidth / main.offsetWidth, innerHeight / tallest);
  uiScale = Math.max(0.8, Math.min(2.5, s));
  main.style.transform = `scale(${uiScale})`;
  main.style.marginBottom = `${main.offsetHeight * (uiScale - 1)}px`;
  document.documentElement.style.setProperty("--ui", Math.max(1, uiScale));
}

const rowHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--row"));

function layout() {
  const h = rowHeight(), n = stack.length;
  stackEl.style.height = `${n * h + 2 * Art.DEPTH}px`;
  stack.forEach((v, i) => {
    const size = Math.abs(v);
    const el = els.get(size);
    el.style.top = `${i * h}px`;
    el.style.zIndex = 2 * (n - i); // upper pancakes rest on the lower ones
    el.style.width = `${Math.round(stackEl.clientWidth * (0.46 + (0.54 * (size - 1)) / Math.max(1, n - 1)))}px`;
  });
  markJoins();
}

// Marks each join on the pancake above it, the lowest one's on the plate: the bad
// ones if asked for, or in the flip budget mode the good ones, which score.
function markJoins() {
  const n = stack.length;
  stack.forEach((v, i) => {
    const below = i + 1 < n ? stack[i + 1] : n + 1;
    const good = Solver.isGoodJoin(v, below, isBurnt());
    const bad = !isBudget() && save.settings.joins && !good;
    const joined = isBudget() && good;
    const el = els.get(Math.abs(v));
    el.classList.toggle("bad", bad && i + 1 < n);
    el.classList.toggle("joined", joined && i + 1 < n);
    el.classList.toggle("placed", isBudget() && v === i + 1);
    if (i + 1 === n) {
      $("plate").classList.toggle("bad", bad);
      $("plate").classList.toggle("joined", joined);
    }
  });
}

// Draws each pancake at its width and with its burnt side where it now is.
function paint() {
  const h = rowHeight();
  stack.forEach((v) => {
    const size = Math.abs(v);
    const el = els.get(size);
    const side = isBurnt() ? (v < 0 ? "up" : "down") : "";
    const w = parseInt(el.style.width, 10);
    const key = `${w}${side}`;
    if (el.dataset.art === key) return;
    el.dataset.art = key;
    el.classList.toggle("burnt-up", side === "up");
    el.querySelector(".art").innerHTML = Art.pancake(w, h, size, side);
  });
}

function load(index) {
  if (isDaily()) today = Daily.dayKey(new Date());
  levelIndex = Math.max(0, Math.min(levels().length - 1, index));
  const level = levels()[levelIndex];
  stack = level.stack.slice();
  history = []; lifted = []; queue = []; won = false; busy = false;
  stackEl.innerHTML = "";
  els = new Map(stack.map(Math.abs).map((size) => {
    const el = document.createElement("div");
    el.className = "pancake";
    el.innerHTML = `<div class="art"></div><span>${size}</span>`;
    stackEl.appendChild(el);
    return [size, el];
  }));
  layout();
  paint();
  setAim(0);
  $("win").classList.add("hidden");
  attempt = isDaily() ? { day: today, started: performance.now(), token: Board.start(today) } : null;
  if (!isDaily()) progress().level = levelIndex;
  writeSave();
  log("start", { stack: stack.slice(), ...(isDaily() && { day: today }) });
  updateHud();
  fit();
}

function updateHud() {
  const [, month, day] = today.split("-");
  $("level-label").textContent = isDaily() ? T().day : T().level;
  $("level-num").textContent = isDaily() ? `${day}/${month}` : `${levelIndex + 1}/${levels().length}`;
  $("flips-label").textContent = isHeavy() ? T().weight : T().flips;
  $("flips").textContent = isHeavy() ? Solver.weight(lifted) : history.length;
  const level = levels()[levelIndex];
  if (isBudget()) $("flips").textContent = `${history.length}/${level.flips}`;
  $("par-label").textContent = isBudget() ? T().points : "Par";
  $("par").textContent = isBudget() ? attemptScore() : level.par;
  $("tally").classList.toggle("hidden", !isBudget());
  const placed = Solver.inPlace(stack);
  $("tally").textContent = isBudget() ? T().tally(placed, Solver.points(stack) - placed) : "";
  const best = record(levelIndex);
  $("best").textContent = best ?? "-";
  if (isDaily() && best !== undefined && dailyTime()) {
    const time = document.createElement("small");
    time.textContent = clock(dailyTime());
    $("best").append(time);
  }
  $("undo").disabled = history.length === 0;
  $("prev").disabled = levelIndex === 0;
  $("next").disabled = levelIndex === levels().length - 1;
  $("levels").disabled = isDaily();
  $("levels").classList.toggle("hidden", isDaily() && Board.online);
  $("scores").classList.toggle("hidden", !(isDaily() && Board.online));
}

/* ---------- aiming and flipping ---------- */

function setAim(k) {
  aim = k >= minK() && k <= stack.length && !won ? k : 0;
  if (aim) lastAim = aim;
  stack.forEach((v, i) => els.get(Math.abs(v)).classList.toggle("aimed", i < aim));
  spatula.classList.toggle("in", aim > 0);
  const row = aim || Math.min(lastAim, stack.length);
  spatula.style.zIndex = 2 * (stack.length - row) + 1;
  spatula.style.top = `${stackEl.offsetTop + row * rowHeight() + Art.DEPTH + 8}px`;
  $("flip").disabled = !aim;
}

function flip(k) {
  if (won || k < minK() || k > stack.length) return;
  if (busy) { queue.push(k); return; }
  setAim(0);
  history.push(stack.slice());
  lifted.push(k);
  lastAim = k;
  apply(Solver.flipped(stack, k, isBurnt()), k);
  log("flip", { k });
}

function apply(next, k) {
  const h = rowHeight();
  const before = new Map(stack.map((v, i) => [Math.abs(v), i]));
  stack = next;
  busy = true;
  layout();
  // the turned-over side shows half way, while the pancake is edge on
  if (reducedMotion.matches) paint();
  else setTimeout(paint, FLIP_MS / 2);
  stack.slice(0, k).map(Math.abs).forEach((size, i) => {
    const dy = (before.get(size) - i) * h;
    const el = els.get(size);
    const frames = reducedMotion.matches
      ? [{ opacity: 0.2 }, { opacity: 1 }]
      : [
          { transform: `translateY(${dy}px) scaleY(1)` },
          { transform: `translate(${save.settings.left ? -24 : 24}px, ${dy / 2 - 8}px) scaleY(0.1)` },
          { transform: "translateY(0) scaleY(1)" },
        ];
    el.animate(frames, { duration: FLIP_MS, easing: "ease-in-out" });
  });
  updateHud();
  const order = T().order(stack.map((v) => v < 0 ? `${-v} (${T().burntUp})` : v).join(", "));
  $("status").textContent = isBudget() ? `${order}. ${$("tally").textContent}` : order;
  setTimeout(() => {
    if (stack !== next) return; // level changed or undone meanwhile
    busy = false;
    if (isBudget() ? history.length >= levels()[levelIndex].flips : Solver.isSorted(stack)) finish();
    else if (queue.length) flip(queue.shift());
  }, FLIP_MS);
}

function undo() {
  if (!history.length) return;
  queue = []; won = false;
  $("win").classList.add("hidden");
  const prev = history.pop();
  lifted.pop();
  if (attempt) attempt.solve = null; // that result no longer stands
  // the flip size is the deepest position that differs
  let k = prev.length;
  while (k > 0 && prev[k - 1] === stack[k - 1]) k--;
  log("undo", { k });
  apply(prev, k);
}

const starsFor = (flips, par) => flips <= par ? 3 : flips <= par + 2 ? 2 : 1;
// the stars for a record: fewest flips, least weight or most points
function starsOf(value, level) {
  // weights are larger than flip counts, so the second star has a wider margin
  if (isHeavy()) return value <= level.par ? 3 : value <= level.par + Math.max(3, Math.round(level.par / 10)) ? 2 : 1;
  if (!isBudget()) return starsFor(value, level.par);
  const max = maxScore(level);
  return value >= max ? 3 : value >= max - 2 ? 2 : 1;
}
const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);

function finish() {
  won = true; queue = [];
  setAim(0);
  const level = levels()[levelIndex];
  const flips = history.length, best = record(levelIndex);
  const value = isBudget() ? attemptScore() : isHeavy() ? Solver.weight(lifted) : flips;
  const stars = starsOf(value, level);
  const ms = attempt ? Math.round(performance.now() - attempt.started) : undefined;
  const faster = attempt && value === best && !(dailyTime() <= ms);
  if (best === undefined || faster || (isBudget() ? value > best : value < best)) setRecord(levelIndex, value, ms);
  log("win", { flips, stars, ...(attempt && { ms }), ...(isHeavy() && { weight: value }), ...(isBudget() && { score: value, scoring: Solver.SCORING }) });
  updateHud();
  $("win-title").textContent = isBudget() ? T().outOfFlips : T().solved;
  $("win-stars").textContent = starText(stars);
  $("win-text").textContent = isBudget() ? T().scored(value, maxScore(level)) : isHeavy() ? T().heavyResult(value, level.par) : T().result(flips, level.par);
  $("win-next").classList.toggle("hidden", levelIndex === levels().length - 1);
  $("win-share").classList.toggle("hidden", !attempt);
  $("win-post").classList.add("hidden");
  $("share-message").textContent = "";
  if (attempt) solved(level, flips, ms);
  $("win").classList.remove("hidden");
  $("win-next").focus();
}

/* ---------- daily time, sharing and leaderboard ---------- */

// 75300 ms is 1:15.3
function clock(ms) {
  const tenths = Math.floor(ms / 100);
  const seconds = (tenths % 600 / 10).toFixed(1).padStart(4, "0");
  return `${Math.floor(tenths / 600)}:${save.settings.lang === "pt" ? seconds.replace(".", ",") : seconds}`;
}
const dayText = (day) => day.split("-").reverse().join("/");

// A random code for the day, so the server keeps one row per player in it.
function player(day) {
  if (save.board?.day !== day) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    save.board = { day, player: code, initials: save.board?.initials };
    writeSave();
  }
  return save.board.player;
}

// Shows the time, then asks the server what it makes of the flips. Its time is
// the one that counts on the list.
async function solved(level, flips, ms) {
  const run = attempt, sizes = lifted.slice();
  const solve = run.solve = { flips, par: level.par, ms };
  const show = () => { $("win-text").textContent = `${T().result(solve.flips, solve.par)} · ${clock(solve.ms)}`; };
  show();
  const token = await run.token;
  if (!token) return;
  const answer = await Board.solve(token, sizes, player(run.day)).catch(() => null);
  // restarted, undone or gone to another mode meanwhile
  if (!answer || attempt !== run || run.solve !== solve) return;
  solve.ms = answer.ms;
  show();
  if (answer.rank === null || run.posted) return;
  solve.ticket = answer.ticket;
  $("win-post").classList.remove("hidden");
  if (!anyModalOpen()) openBoard();
}

async function share() {
  const { flips, par, ms } = attempt.solve;
  const text = `FlipStack ${dayText(attempt.day)}: ${T().result(flips, par)} · ${clock(ms)}\n${Board.address}`;
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      $("share-message").textContent = T().copied;
    }
  } catch (e) {
    // closing the share sheet is not a failure; otherwise show it to copy by hand
    if (e.name !== "AbortError") $("share-message").textContent = text;
  }
}

let boardShown = 0; // only the latest opening writes to the window

function showRows(rows, rank) {
  $("board-list").replaceChildren(...rows.map((row, i) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = row.n;
    li.append(name, ` ${row.flips} · ${clock(row.ms)}`);
    li.classList.toggle("mine", i + 1 === rank);
    return li;
  }));
}

// The day's top 10, with the initials form when the solve on screen can enter it.
async function openBoard() {
  const shown = ++boardShown;
  const offer = won && attempt?.solve?.ticket ? attempt.solve : null;
  $("board-title").textContent = T().boardTitle(dayText(today));
  $("board-message").textContent = T().loading;
  $("board-list").replaceChildren();
  $("post-form").classList.toggle("hidden", !offer);
  $("board-close").textContent = offer ? T().notNow : T().close;
  $("post").disabled = false;
  $("initials").value = (save.board?.initials || "").trim();
  $("board-modal").classList.remove("hidden");
  if (offer) $("initials").focus();
  try {
    const rows = await Board.top(today);
    if (shown !== boardShown) return;
    showRows(rows);
    $("board-message").textContent = rows.length ? "" : T().noScores;
  } catch (e) {
    if (shown === boardShown) $("board-message").textContent = T().noBoard;
  }
}

async function postScore(e) {
  e.preventDefault();
  const run = attempt, offer = run?.solve;
  if (!offer?.ticket || $("post").disabled) return;
  const n = $("initials").value.toUpperCase().trim().padEnd(3, " ");
  if (!/^[A-Z ]{3}$/.test(n) || !n.trim()) { $("board-message").textContent = T().badInitials; return; }
  $("post").disabled = true;
  const shown = ++boardShown;
  try {
    const { board, rank } = await Board.post(offer.ticket, n, player(run.day));
    run.posted = true;
    delete offer.ticket;
    save.board.initials = n;
    writeSave();
    $("win-post").classList.add("hidden");
    if (shown !== boardShown) return;
    showRows(board, rank);
    $("board-message").textContent = rank ? T().ranked(rank) : T().notRanked;
    $("post-form").classList.add("hidden");
    $("board-close").textContent = T().close;
  } catch (err) {
    if (shown !== boardShown) return;
    $("post").disabled = false;
    $("board-message").textContent = err.status === 422 ? T().badInitials : err.status === 403 ? T().runExpired : T().postFailed;
  }
}

/* ---------- pointer input (mouse, touch and pen) ---------- */

function rowAt(clientY) {
  const y = (clientY - stackEl.getBoundingClientRect().top) / uiScale - Art.DEPTH * 2;
  return Math.max(1, Math.min(stack.length, Math.floor(y / rowHeight()) + 1));
}

// In the classic mode flipping the top pancake alone does nothing, so pointing at
// it leaves the spatula where it was instead of retracting it.
function aimAt(k) { if (k >= minK()) setAim(k); }

let press = null;
stackEl.addEventListener("pointerdown", (e) => {
  if (won || press || e.button !== 0) return;
  e.preventDefault();
  stackEl.setPointerCapture(e.pointerId);
  const k = rowAt(e.clientY);
  press = { id: e.pointerId, x: e.clientX, k, wasAimed: aim === k, cancelled: false };
  aimAt(k);
});
stackEl.addEventListener("pointermove", (e) => {
  if (!press) {
    if (e.pointerType === "mouse" && !save.settings.twostep) aimAt(rowAt(e.clientY));
    return;
  }
  if (e.pointerId !== press.id) return;
  press.cancelled = Math.abs(e.clientX - press.x) > CANCEL_PX * uiScale;
  press.k = rowAt(e.clientY);
  if (press.cancelled) setAim(0);
  else aimAt(press.k);
});
stackEl.addEventListener("pointerup", (e) => {
  if (!press || e.pointerId !== press.id) return;
  const p = press;
  press = null;
  if (p.cancelled) return setAim(0);
  // two-step: the first tap only places the spatula, a second tap on the same spot flips
  if (save.settings.twostep && !p.wasAimed) return;
  flip(p.k);
});
stackEl.addEventListener("pointercancel", () => { press = null; setAim(0); });
// No pointerleave/blur handling on purpose: the spatula stays where it was last aimed
// when the mouse leaves the stage or the tab loses focus, instead of retracting.

// Optional gesture: drag the handle up or down, then pull it outwards.
const handle = spatula.querySelector(".handle");
let grab = null;
handle.addEventListener("pointerdown", (e) => {
  if (won || e.button !== 0) return;
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  grab = { id: e.pointerId, x: e.clientX };
  setAim(Math.max(minK(), rowAt(e.clientY)));
});
handle.addEventListener("pointermove", (e) => {
  if (!grab || e.pointerId !== grab.id) return;
  const out = (e.clientX - grab.x) * (save.settings.left ? -1 : 1);
  if (out > PULL_PX * uiScale) { grab = null; flip(aim); return; }
  const y = (e.clientY - stackEl.getBoundingClientRect().top) / uiScale - Art.DEPTH * 2;
  setAim(Math.max(minK(), Math.min(stack.length, Math.round(y / rowHeight()))));
});
handle.addEventListener("pointerup", () => { grab = null; });
handle.addEventListener("pointercancel", () => { grab = null; setAim(0); });

/* ---------- keyboard ---------- */

document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === "Escape") { closeModals(); setAim(0); return; }
  if (anyModalOpen()) return;
  const onControl = e.target.closest("button, select, input");
  if (onControl && (key === " " || key === "Enter")) return;
  const back = Math.max(minK(), Math.min(lastAim, stack.length)); // the last aim, on this stack
  if (key === "ArrowUp" || key === "w") { e.preventDefault(); setAim(aim ? Math.max(minK(), aim - 1) : back); }
  else if (key === "ArrowDown" || key === "s") { e.preventDefault(); setAim(aim ? Math.min(stack.length, aim + 1) : back); }
  else if (key === " " || key === "Enter") { e.preventDefault(); flip(aim); }
  else if (/^[0-9]$/.test(key)) flip(key === "0" ? 10 : Number(key));
  else if (key === "z" || key === "u") undo();
  else if (key === "r") load(levelIndex);
});

/* ---------- UI ---------- */

const modals = () => [...document.querySelectorAll(".modal")];
function closeModals() { modals().forEach((m) => m.classList.add("hidden")); }
function anyModalOpen() { return modals().some((m) => !m.classList.contains("hidden")); }

function applySettings() {
  const s = save.settings;
  document.documentElement.lang = s.lang === "pt" ? "pt-PT" : "en";
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = T()[el.dataset.t]; });
  const items = (list) => list.map((t) => `<li>${t}</li>`).join("");
  $("rules-list").innerHTML = items(T().list);
  $("burnt-list").innerHTML = items(T().burntList);
  $("daily-list").innerHTML = items(T().dailyList);
  $("budget-list").innerHTML = items(T().budgetList);
  $("heavy-list").innerHTML = items(T().heavyList);
  $("modes").setAttribute("aria-label", T().mode);
  applyMode();
  stage.classList.toggle("no-numbers", !s.numbers);
  stage.classList.toggle("left", s.left);
  $("flip").classList.toggle("hidden", !s.twostep);
  $("set-numbers").checked = s.numbers;
  $("set-left").checked = s.left;
  $("set-twostep").checked = s.twostep;
  $("set-joins").checked = s.joins;
  markJoins();
  $("set-lang").value = s.lang;
  if (stack.length) updateHud(); // the level label follows the language
}

for (const [id, name] of [["set-numbers", "numbers"], ["set-left", "left"], ["set-twostep", "twostep"], ["set-joins", "joins"], ["set-lang", "lang"]]) {
  $(id).addEventListener("change", (e) => {
    save.settings[name] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    writeSave();
    applySettings();
    fit();
  });
}

/* ---------- modes ---------- */

function applyMode() {
  $("tagline").textContent = isDaily() ? T().dailyTagline : isBudget() ? T().budgetTagline : isHeavy() ? T().heavyTagline : isBurnt() ? T().burntTagline : T().tagline;
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === save.mode)));
}

function setMode(mode) {
  if (mode === save.mode) return;
  save.mode = mode;
  applyMode();
  load(savedLevel()); // saves the mode too
}

document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

/* ---------- export and import ---------- */

// The play log is not exported: it never leaves the device.
function exportData() {
  const { best, level, burnt, daily, budget, heavy, mode, seenRules, settings } = save;
  const file = new Blob([JSON.stringify({ app: SAVE_KEY, best, level, burnt, daily, budget, heavy, mode, seenRules, settings })], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "flipstack-save.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Returns false, changing nothing, if the text is not an exported save.
function importData(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { return false; }
  const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  if (!isObject(data) || data.app !== SAVE_KEY || !isObject(data.best) || !isObject(data.settings)) return false;
  const wasMode = save.mode;
  const burnt = isObject(data.burnt) ? data.burnt : {}; // older files have none
  const unsolved = (p) => Object.keys(p.best).length === 0;
  const fresh = unsolved(save), freshBurnt = unsolved(save.burnt);
  const freshDaily = Object.keys(save.daily.best).length === 0;
  const freshBudget = Object.keys(save.budget.best).length === 0;
  const budget = isObject(data.budget) ? data.budget : {};
  const freshHeavy = Object.keys(save.heavy.best).length === 0;
  const heavy = isObject(data.heavy) ? data.heavy : {};
  mergeBest(save, data.best);
  mergeBest(save.burnt, burnt.best, BURNT_LEVELS);
  mergeDaily(save, data.daily);
  mergeBudget(save, budget);
  mergeHeavy(save, heavy);
  mergeSettings(save, data.settings);
  // where they were: in each mode, only if they have solved nothing in it here
  if (fresh && Number.isInteger(data.level) && LEVELS[data.level]) save.level = data.level;
  if (freshBurnt && Number.isInteger(burnt.level) && BURNT_LEVELS[burnt.level]) save.burnt.level = burnt.level;
  if (freshBudget && Number.isInteger(budget.level) && BUDGET_LEVELS[budget.level]) save.budget.level = budget.level;
  if (freshHeavy && Number.isInteger(heavy.level) && HEAVY_LEVELS[heavy.level]) save.heavy.level = heavy.level;
  const untouched = fresh && freshBurnt && freshDaily && freshBudget && freshHeavy;
  if (untouched && ["classic", "burnt", "daily", "budget", "heavy"].includes(data.mode)) save.mode = data.mode;
  applySettings();
  // reload only if that moved them, so a level in play is not restarted
  if (savedLevel() !== levelIndex || save.mode !== wasMode) load(savedLevel());
  else updateHud();
  writeSave();
  fit();
  return true;
}

function dataMessage(key) {
  $("data-message").textContent = key ? T()[key] : "";
}

$("export").addEventListener("click", () => { dataMessage(); exportData(); });
$("import").addEventListener("click", () => { dataMessage(); $("import-file").click(); });
$("import-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // so picking the same file again is noticed
  if (!file) return;
  let ok = false;
  try { ok = file.size <= EXPORT_LIMIT && importData(await file.text()); } catch (err) { /* unreadable */ }
  dataMessage(ok ? "imported" : "badFile");
});

function openLevels() {
  const grid = $("level-grid");
  grid.innerHTML = "";
  levels().forEach((l, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    const best = record(i);
    if (best !== undefined) {
      const stars = starsOf(best, l);
      b.classList.add("done");
      b.insertAdjacentHTML("beforeend", `<small aria-hidden="true">${starText(stars)}</small>`);
      b.setAttribute("aria-label", T().levelStars(i + 1, stars));
    }
    if (i === levelIndex) b.classList.add("current");
    b.addEventListener("click", () => { closeModals(); load(i); });
    grid.appendChild(b);
  });
  $("levels-title").textContent = `${T().levels} · ${T()[save.mode]}`;
  $("levels-modal").classList.remove("hidden");
}

$("flip").addEventListener("click", () => flip(aim));
$("undo").addEventListener("click", undo);
$("restart").addEventListener("click", () => load(levelIndex));
$("prev").addEventListener("click", () => load(levelIndex - 1));
$("next").addEventListener("click", () => load(levelIndex + 1));
$("levels").addEventListener("click", openLevels);
$("rules").addEventListener("click", () => { dataMessage(); $("rules-modal").classList.remove("hidden"); });
$("win-retry").addEventListener("click", () => load(levelIndex));
$("win-next").addEventListener("click", () => load(levelIndex + 1));
$("win-share").addEventListener("click", share);
$("win-post").addEventListener("click", openBoard);
$("scores").addEventListener("click", openBoard);
$("post-form").addEventListener("submit", postScore);
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
modals().forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));

$("plate").innerHTML = Art.plate();
spatula.querySelector(".blade").innerHTML = Art.blade();
handle.innerHTML = Art.handle();
addEventListener("resize", () => { layout(); paint(); setAim(aim); fit(); });
$("version").textContent = VERSION;
applySettings();
load(savedLevel() < levels().length ? savedLevel() : 0);
if (!save.seenRules) {
  save.seenRules = true;
  writeSave();
  $("rules-modal").classList.remove("hidden");
}
