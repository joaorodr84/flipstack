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
    level: "Nível", flips: "Viragens", best: "Recorde",
    flip: "Virar", undo: "↶ Desfazer", restart: "↻ Reiniciar",
    levels: "Níveis", rules: "Ajuda", close: "Fechar", retry: "Repetir", next: "Seguinte →",
    help: "Toca numa panqueca para virar. Teclado: ↑ ↓ e Espaço · Z desfaz · R reinicia",
    rulesTitle: "Como jogar", settings: "Definições", language: "Idioma", version: "Versão",
    numbers: "Mostrar números", left: "Espátula à esquerda", twostep: "Confirmar antes de virar",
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
    ],
  },
  en: {
    tagline: "Flip pancakes: biggest at the bottom, smallest on top.",
    level: "Level", flips: "Flips", best: "Best",
    flip: "Flip", undo: "↶ Undo", restart: "↻ Restart",
    levels: "Levels", rules: "Help", close: "Close", retry: "Retry", next: "Next →",
    help: "Tap a pancake to flip. Keyboard: ↑ ↓ and Space · Z undo · R restart",
    rulesTitle: "How to play", settings: "Settings", language: "Language", version: "Version",
    numbers: "Show numbers", left: "Spatula on the left", twostep: "Confirm before flipping",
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
    ],
  },
};

function readSave() {
  const base = { best: {}, level: 0, seenRules: false, log: [], settings: { numbers: true, left: false, twostep: false, lang: null } };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === "object") return { ...base, ...s, settings: { ...base.settings, ...s.settings } };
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
  save.log.push({ t: Date.now(), level: levelIndex, event, ...data });
  if (save.log.length > LOG_LIMIT) save.log.splice(0, save.log.length - LOG_LIMIT);
  writeSave();
}

const T = () => TEXT[save.settings.lang];

let levelIndex = 0;
let stack = [];        // sizes, top first
let els = new Map();   // size -> element
let history = [];
let aim = 0;           // number of pancakes the spatula is under; 0 = none
let lastAim = 2;
let won = false;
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
  stack.forEach((size, i) => {
    const el = els.get(size);
    el.style.top = `${i * h}px`;
    el.style.zIndex = 2 * (n - i); // upper pancakes rest on the lower ones
    const w = Math.round(stackEl.clientWidth * (0.46 + (0.54 * (size - 1)) / Math.max(1, n - 1)));
    el.style.width = `${w}px`;
    if (el.dataset.w !== String(w)) {
      el.dataset.w = w;
      el.querySelector(".art").innerHTML = Art.pancake(w, h, size);
    }
  });
}

function load(index) {
  levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const level = LEVELS[levelIndex];
  stack = level.stack.slice();
  history = []; queue = []; won = false; busy = false;
  stackEl.innerHTML = "";
  els = new Map(stack.map((size) => {
    const el = document.createElement("div");
    el.className = "pancake";
    el.innerHTML = `<div class="art"></div><span>${size}</span>`;
    stackEl.appendChild(el);
    return [size, el];
  }));
  layout();
  setAim(0);
  $("win").classList.add("hidden");
  save.level = levelIndex;
  writeSave();
  log("start", { stack: stack.slice() });
  updateHud();
  fit();
}

function updateHud() {
  $("level-num").textContent = `${levelIndex + 1}/${LEVELS.length}`;
  $("flips").textContent = history.length;
  $("par").textContent = LEVELS[levelIndex].par;
  $("best").textContent = save.best[levelIndex] ?? "-";
  $("undo").disabled = history.length === 0;
  $("prev").disabled = levelIndex === 0;
  $("next").disabled = levelIndex === LEVELS.length - 1;
}

/* ---------- aiming and flipping ---------- */

function setAim(k) {
  aim = k >= 2 && k <= stack.length && !won ? k : 0;
  if (aim) lastAim = aim;
  stack.forEach((size, i) => els.get(size).classList.toggle("aimed", i < aim));
  spatula.classList.toggle("in", aim > 0);
  const row = aim || Math.min(lastAim, stack.length);
  spatula.style.zIndex = 2 * (stack.length - row) + 1;
  spatula.style.top = `${stackEl.offsetTop + row * rowHeight() + Art.DEPTH + 8}px`;
  $("flip").disabled = !aim;
}

function flip(k) {
  if (won || k < 2 || k > stack.length) return;
  if (busy) { queue.push(k); return; }
  setAim(0);
  history.push(stack.slice());
  lastAim = k;
  apply(Solver.flipped(stack, k), k);
  log("flip", { k });
}

function apply(next, k) {
  const h = rowHeight();
  const before = new Map(stack.map((size, i) => [size, i]));
  stack = next;
  busy = true;
  layout();
  stack.slice(0, k).forEach((size, i) => {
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
  $("status").textContent = T().order(stack.join(", "));
  updateHud();
  setTimeout(() => {
    if (stack !== next) return; // level changed or undone meanwhile
    busy = false;
    if (Solver.isSorted(stack)) finish();
    else if (queue.length) flip(queue.shift());
  }, FLIP_MS);
}

function undo() {
  if (!history.length) return;
  queue = []; won = false;
  $("win").classList.add("hidden");
  const prev = history.pop();
  // the flip size is the deepest position that differs
  let k = prev.length;
  while (k > 0 && prev[k - 1] === stack[k - 1]) k--;
  log("undo", { k });
  apply(prev, k);
}

const starsFor = (flips, par) => flips <= par ? 3 : flips <= par + 2 ? 2 : 1;
const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);

function finish() {
  won = true; queue = [];
  setAim(0);
  const flips = history.length, par = LEVELS[levelIndex].par;
  const stars = starsFor(flips, par);
  const best = save.best[levelIndex];
  if (!best || flips < best) save.best[levelIndex] = flips;
  log("win", { flips, stars });
  updateHud();
  $("win-title").textContent = T().solved;
  $("win-stars").textContent = starText(stars);
  $("win-text").textContent = T().result(flips, par);
  $("win-next").classList.toggle("hidden", levelIndex === LEVELS.length - 1);
  $("win").classList.remove("hidden");
  $("win-next").focus();
}

/* ---------- pointer input (mouse, touch and pen) ---------- */

function rowAt(clientY) {
  const y = (clientY - stackEl.getBoundingClientRect().top) / uiScale - Art.DEPTH * 2;
  return Math.max(1, Math.min(stack.length, Math.floor(y / rowHeight()) + 1));
}

// Flipping the top pancake alone does nothing, so pointing at it leaves the spatula
// where it was instead of retracting it.
function aimAt(k) { if (k > 1) setAim(k); }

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
  setAim(Math.max(2, rowAt(e.clientY)));
});
handle.addEventListener("pointermove", (e) => {
  if (!grab || e.pointerId !== grab.id) return;
  const out = (e.clientX - grab.x) * (save.settings.left ? -1 : 1);
  if (out > PULL_PX * uiScale) { grab = null; flip(aim); return; }
  const y = (e.clientY - stackEl.getBoundingClientRect().top) / uiScale - Art.DEPTH * 2;
  setAim(Math.max(2, Math.min(stack.length, Math.round(y / rowHeight()))));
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
  if (key === "ArrowUp" || key === "w") { e.preventDefault(); setAim(aim ? Math.max(2, aim - 1) : lastAim); }
  else if (key === "ArrowDown" || key === "s") { e.preventDefault(); setAim(aim ? Math.min(stack.length, aim + 1) : lastAim); }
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
  $("rules-list").innerHTML = T().list.map((t) => `<li>${t}</li>`).join("");
  stage.classList.toggle("no-numbers", !s.numbers);
  stage.classList.toggle("left", s.left);
  $("flip").classList.toggle("hidden", !s.twostep);
  $("set-numbers").checked = s.numbers;
  $("set-left").checked = s.left;
  $("set-twostep").checked = s.twostep;
  $("set-lang").value = s.lang;
}

for (const [id, name] of [["set-numbers", "numbers"], ["set-left", "left"], ["set-twostep", "twostep"], ["set-lang", "lang"]]) {
  $(id).addEventListener("change", (e) => {
    save.settings[name] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    writeSave();
    applySettings();
    fit();
  });
}

/* ---------- export and import ---------- */

// The play log is not exported: it never leaves the device.
function exportData() {
  const { best, level, seenRules, settings } = save;
  const file = new Blob([JSON.stringify({ app: SAVE_KEY, best, level, seenRules, settings })], { type: "application/json" });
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
  const fresh = Object.keys(save.best).length === 0;
  mergeBest(save, data.best);
  mergeSettings(save, data.settings);
  writeSave();
  applySettings();
  // where they were: only if they have solved nothing here
  if (fresh && Number.isInteger(data.level) && LEVELS[data.level]) load(data.level);
  else updateHud();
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
  LEVELS.forEach((l, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    if (save.best[i]) {
      const stars = starsFor(save.best[i], l.par);
      b.classList.add("done");
      b.insertAdjacentHTML("beforeend", `<small aria-hidden="true">${starText(stars)}</small>`);
      b.setAttribute("aria-label", T().levelStars(i + 1, stars));
    }
    if (i === levelIndex) b.classList.add("current");
    b.addEventListener("click", () => { closeModals(); load(i); });
    grid.appendChild(b);
  });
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
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
modals().forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));

$("plate").innerHTML = Art.plate();
spatula.querySelector(".blade").innerHTML = Art.blade();
handle.innerHTML = Art.handle();
addEventListener("resize", () => { layout(); setAim(aim); fit(); });
$("version").textContent = VERSION;
applySettings();
load(save.level < LEVELS.length ? save.level : 0);
if (!save.seenRules) {
  save.seenRules = true;
  writeSave();
  $("rules-modal").classList.remove("hidden");
}
