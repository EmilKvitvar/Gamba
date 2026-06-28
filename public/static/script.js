/* ============================================================
   VM-TIPPET 2026 — frontend (vanilla JS, ingen byggeverktøy)
   Snakker med serveren via /api/*. Koden din lagres i nettleseren
   (localStorage) så du slipper å logge inn hver gang.
   ============================================================ */
"use strict";

/* ---------------- Turneringsdata ---------------- */
const TEAMS = {
  mex: { n: "Mexico", c: "mx", g: "A" }, rsa: { n: "Sør-Afrika", c: "za", g: "A" },
  kor: { n: "Sør-Korea", c: "kr", g: "A" }, cze: { n: "Tsjekkia", c: "cz", g: "A" },
  can: { n: "Canada", c: "ca", g: "B" }, bih: { n: "Bosnia-Hercegovina", c: "ba", g: "B" },
  qat: { n: "Qatar", c: "qa", g: "B" }, sui: { n: "Sveits", c: "ch", g: "B" },
  bra: { n: "Brasil", c: "br", g: "C" }, mar: { n: "Marokko", c: "ma", g: "C" },
  hai: { n: "Haiti", c: "ht", g: "C" }, sco: { n: "Skottland", c: "gb-sct", g: "C" },
  usa: { n: "USA", c: "us", g: "D" }, par: { n: "Paraguay", c: "py", g: "D" },
  aus: { n: "Australia", c: "au", g: "D" }, tur: { n: "Tyrkia", c: "tr", g: "D" },
  ger: { n: "Tyskland", c: "de", g: "E" }, cuw: { n: "Curaçao", c: "cw", g: "E" },
  civ: { n: "Elfenbenskysten", c: "ci", g: "E" }, ecu: { n: "Ecuador", c: "ec", g: "E" },
  ned: { n: "Nederland", c: "nl", g: "F" }, jpn: { n: "Japan", c: "jp", g: "F" },
  swe: { n: "Sverige", c: "se", g: "F" }, tun: { n: "Tunisia", c: "tn", g: "F" },
  bel: { n: "Belgia", c: "be", g: "G" }, egy: { n: "Egypt", c: "eg", g: "G" },
  irn: { n: "Iran", c: "ir", g: "G" }, nzl: { n: "New Zealand", c: "nz", g: "G" },
  esp: { n: "Spania", c: "es", g: "H" }, cpv: { n: "Kapp Verde", c: "cv", g: "H" },
  ksa: { n: "Saudi-Arabia", c: "sa", g: "H" }, uru: { n: "Uruguay", c: "uy", g: "H" },
  fra: { n: "Frankrike", c: "fr", g: "I" }, sen: { n: "Senegal", c: "sn", g: "I" },
  irq: { n: "Irak", c: "iq", g: "I" }, nor: { n: "Norge", c: "no", g: "I" },
  arg: { n: "Argentina", c: "ar", g: "J" }, alg: { n: "Algerie", c: "dz", g: "J" },
  aut: { n: "Østerrike", c: "at", g: "J" }, jor: { n: "Jordan", c: "jo", g: "J" },
  por: { n: "Portugal", c: "pt", g: "K" }, cod: { n: "DR Kongo", c: "cd", g: "K" },
  uzb: { n: "Usbekistan", c: "uz", g: "K" }, col: { n: "Colombia", c: "co", g: "K" },
  eng: { n: "England", c: "gb-eng", g: "L" }, cro: { n: "Kroatia", c: "hr", g: "L" },
  gha: { n: "Ghana", c: "gh", g: "L" }, pan: { n: "Panama", c: "pa", g: "L" },
};
const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
const GROUP_TEAMS = {
  A: ["mex", "rsa", "kor", "cze"], B: ["can", "bih", "qat", "sui"], C: ["bra", "mar", "hai", "sco"],
  D: ["usa", "par", "aus", "tur"], E: ["ger", "cuw", "civ", "ecu"], F: ["ned", "jpn", "swe", "tun"],
  G: ["bel", "egy", "irn", "nzl"], H: ["esp", "cpv", "ksa", "uru"], I: ["fra", "sen", "irq", "nor"],
  J: ["arg", "alg", "aut", "jor"], K: ["por", "cod", "uzb", "col"], L: ["eng", "cro", "gha", "pan"],
};
const R32 = [
  { id: 73, a: { t: "2", g: "A" }, b: { t: "2", g: "B" } },
  { id: 74, a: { t: "1", g: "C" }, b: { t: "2", g: "F" } },
  { id: 75, a: { t: "1", g: "E" }, b: { t: "3", gs: ["A", "B", "C", "D", "F"] } },
  { id: 76, a: { t: "1", g: "F" }, b: { t: "2", g: "C" } },
  { id: 77, a: { t: "2", g: "E" }, b: { t: "2", g: "I" } },
  { id: 78, a: { t: "1", g: "I" }, b: { t: "3", gs: ["C", "D", "F", "G", "H"] } },
  { id: 79, a: { t: "1", g: "A" }, b: { t: "3", gs: ["C", "E", "F", "H", "I"] } },
  { id: 80, a: { t: "1", g: "L" }, b: { t: "3", gs: ["E", "H", "I", "J", "K"] } },
  { id: 81, a: { t: "1", g: "G" }, b: { t: "3", gs: ["A", "E", "H", "I", "J"] } },
  { id: 82, a: { t: "1", g: "D" }, b: { t: "3", gs: ["B", "E", "F", "I", "J"] } },
  { id: 83, a: { t: "1", g: "H" }, b: { t: "2", g: "J" } },
  { id: 84, a: { t: "2", g: "K" }, b: { t: "2", g: "L" } },
  { id: 85, a: { t: "1", g: "B" }, b: { t: "3", gs: ["E", "F", "G", "I", "J"] } },
  { id: 86, a: { t: "2", g: "D" }, b: { t: "2", g: "G" } },
  { id: 87, a: { t: "1", g: "J" }, b: { t: "2", g: "H" } },
  { id: 88, a: { t: "1", g: "K" }, b: { t: "3", gs: ["D", "E", "I", "J", "L"] } },
];
const R16 = [
  { id: 89, a: 74, b: 77 }, { id: 90, a: 73, b: 75 }, { id: 91, a: 76, b: 78 }, { id: 92, a: 79, b: 80 },
  { id: 93, a: 83, b: 84 }, { id: 94, a: 81, b: 82 }, { id: 95, a: 86, b: 88 }, { id: 96, a: 85, b: 87 },
];
const QF = [{ id: 97, a: 89, b: 90 }, { id: 98, a: 93, b: 94 }, { id: 99, a: 91, b: 92 }, { id: 100, a: 95, b: 96 }];
const SF = [{ id: 101, a: 97, b: 98 }, { id: 102, a: 99, b: 100 }];
const FINAL_ID = 104, BRONZE_ID = 103;
const TOTAL_PICKS = 32; // 16 + 8 + 4 + 2 + finale + bronse

/* Bracket-oppsett: venstre side møter høyre side i finalen (som på plakaten) */
const BRACKET_L = { r32: [74, 77, 73, 75, 83, 84, 81, 82], r16: [89, 90, 93, 94], qf: [97, 98], sf: [101] };
const BRACKET_R = { r32: [76, 78, 79, 80, 86, 88, 85, 87], r16: [91, 92, 95, 96], qf: [99, 100], sf: [102] };

const AWARDS = [
  {
    key: "ts", label: "Toppscorer", icon: "⚽",
    opts: [
      { n: "Kylian Mbappé", t: "fra" }, { n: "Erling Haaland", t: "nor" },
      { n: "Harry Kane", t: "eng" }, { n: "Lamine Yamal", t: "esp" },
      { n: "Vinícius Júnior", t: "bra" }, { n: "Julián Álvarez", t: "arg" },
      { n: "Lionel Messi", t: "arg" }, { n: "Bruno Fernandes", t: "por" },
      { n: "Memphis Depay", t: "ned" }, { n: "Christian Pulisic", t: "usa" },
      { n: "Cody Gakpo", t: "ned" }, { n: "Marcus Rashford", t: "eng" },
      { n: "Antoine Griezmann", t: "fra" },
    ]
  },
  {
    key: "gg", label: "Golden Glove (beste keeper)", icon: "🧤",
    opts: [
      { n: "Emiliano Martínez", t: "arg" }, { n: "Unai Simón", t: "esp" },
      { n: "Alisson Becker", t: "bra" }, { n: "Mike Maignan", t: "fra" },
      { n: "Thibaut Courtois", t: "bel" }, { n: "Jordan Pickford", t: "eng" },
      { n: "Diogo Costa", t: "por" }, { n: "Yann Sommer", t: "sui" },
      { n: "Gregor Kobel", t: "sui" },
    ]
  },
  {
    key: "mvp", label: "Turneringens spiller", icon: "⭐",
    opts: [
      { n: "Kylian Mbappé", t: "fra" }, { n: "Lamine Yamal", t: "esp" },
      { n: "Jude Bellingham", t: "eng" }, { n: "Lionel Messi", t: "arg" },
      { n: "Erling Haaland", t: "nor" }, { n: "Vinícius Júnior", t: "bra" },
      { n: "Bruno Fernandes", t: "por" }, { n: "Pedri", t: "esp" },
      { n: "Jamal Musiala", t: "ger" }, { n: "Florian Wirtz", t: "ger" },
      { n: "Martin Ødegaard", t: "nor" }, { n: "Harry Kane", t: "eng" },
      { n: "Rodri", t: "esp" },
    ]
  },
  {
    key: "ung", label: "Beste unge spiller", icon: "🌟",
    opts: [
      { n: "Lamine Yamal", t: "esp" }, { n: "Pau Cubarsí", t: "esp" },
      { n: "Estêvão", t: "bra" }, { n: "Endrick", t: "bra" },
      { n: "Warren Zaïre-Emery", t: "fra" }, { n: "Désiré Doué", t: "fra" },
      { n: "Franco Mastantuono", t: "arg" }, { n: "Kenan Yıldız", t: "tur" },
      { n: "Lucas Bergvall", t: "swe" }, { n: "Ethan Nwaneri", t: "eng" },
    ]
  },
];
const STAGE_LABELS = [
  { key: "r16", label: "Til åttedelsfinale", count: 16 },
  { key: "qf", label: "Til kvartfinale", count: 8 },
  { key: "sf", label: "Til semifinale", count: 4 },
  { key: "fin", label: "Til finalen", count: 2 },
  { key: "win", label: "Verdensmester", count: 1 },
];

/* ---------------- Tilstand ---------------- */
const state = {
  view: "login",
  meta: null,          // {deadline, phase, locked}
  code: localStorage.getItem("vm-code") || "",
  name: "", role: null,
  pred: null, step: 0,
  msg: null, busy: false,
  ranking: null, openRow: null,
  fixtures: null, fxIndex: null, fxDetail: {}, fxManual: false,   // kampwidget: data, valgt kamp, detaljer, om bruker selv har bladd
  scorers: null, showScorers: false,   // toppscorerliste + om den er utvidet
  admin: { tab: "spillere", players: null, results: null, draftDeadline: null, draftPhase: null, draftNotice: null, draftBaselineHour: null },
};

/* ---------------- Hjelpere ---------------- */
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Bevegelse «siden i går»: + opp, − ned, 0 uendret, null = ny spiller i dag.
function moveTag(m) {
  if (m == null) return '<span class="rmove new" title="Ny siden i går">ny</span>';
  if (m > 0) return `<span class="rmove up" title="Opp ${m} siden i går">▲${m}</span>`;
  if (m < 0) return `<span class="rmove down" title="Ned ${-m} siden i går">▼${-m}</span>`;
  return '<span class="rmove flat" title="Uendret siden i går">–</span>';
}
const norm = (s) => (s || "").trim().toLowerCase();
const flag = (id, big) =>
  `<img class="flag${big ? " big" : ""}" alt="" loading="lazy"
     src="https://flagcdn.com/w40/${TEAMS[id].c}.png"
     srcset="https://flagcdn.com/w80/${TEAMS[id].c}.png 2x">`;
const teamHtml = (id, big) => flag(id, big) + `<span class="tname">${esc(TEAMS[id].n)}</span>`;

async function api(path, method = "GET", body) {
  const r = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json", "x-code": state.code },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Noe gikk galt (" + r.status + ")");
  return data;
}

function defaultPred() {
  const groups = {};
  GROUPS.forEach((g) => (groups[g] = [...GROUP_TEAMS[g]]));
  return { groups, thirds: [], ko: {}, awards: { ts: "", gg: "", mvp: "", ung: "" }, submittedAt: null };
}

/* Samme sluttspill-logikk som på serveren */
function assignThirds(chosen) {
  const slots = R32.filter((m) => m.b.t === "3").map((m) => ({
    id: m.id, opts: chosen.filter((c) => m.b.gs.includes(TEAMS[c].g)),
  }));
  const order = [...slots].sort((x, y) => x.opts.length - y.opts.length);
  const used = new Set(), res = {};
  const bt = (i) => {
    if (i === order.length) return true;
    for (const c of order[i].opts) {
      if (used.has(c)) continue;
      used.add(c); res[order[i].id] = c;
      if (bt(i + 1)) return true;
      used.delete(c); delete res[order[i].id];
    }
    return false;
  };
  if (chosen.length === 8 && bt(0)) return res;
  const rem = chosen.filter((c) => !Object.values(res).includes(c));
  slots.forEach((s) => { if (!res[s.id] && rem.length) res[s.id] = rem.shift(); });
  return res;
}
function resolveBracket(pred) {
  const thirdsMap = assignThirds(pred.thirds || []);
  const part = {}, win = {};
  const ko = pred.ko || {};
  const slotTeam = (m, s) => {
    if (s.t === "3") return thirdsMap[m.id] || null;
    const ord = (pred.groups && pred.groups[s.g]) || GROUP_TEAMS[s.g];
    return s.t === "1" ? ord[0] : ord[1];
  };
  R32.forEach((m) => {
    const a = slotTeam(m, m.a), b = slotTeam(m, m.b);
    part[m.id] = [a, b];
    win[m.id] = ko[m.id] === a || ko[m.id] === b ? ko[m.id] : null;
  });
  [R16, QF, SF].forEach((round) =>
    round.forEach((m) => {
      const a = win[m.a] || null, b = win[m.b] || null;
      part[m.id] = [a, b];
      win[m.id] = ko[m.id] && (ko[m.id] === a || ko[m.id] === b) ? ko[m.id] : null;
    })
  );
  const fa = win[101] || null, fb = win[102] || null;
  part[FINAL_ID] = [fa, fb];
  win[FINAL_ID] = ko[FINAL_ID] && (ko[FINAL_ID] === fa || ko[FINAL_ID] === fb) ? ko[FINAL_ID] : null;
  const loser = (mid) => (part[mid] && win[mid] ? part[mid].find((t) => t && t !== win[mid]) || null : null);
  const ba = loser(101), bb = loser(102);
  part[BRONZE_ID] = [ba, bb];
  win[BRONZE_ID] = ko[BRONZE_ID] && (ko[BRONZE_ID] === ba || ko[BRONZE_ID] === bb) ? ko[BRONZE_ID] : null;
  const stage = {
    r16: R32.map((m) => win[m.id]).filter(Boolean),
    qf: R16.map((m) => win[m.id]).filter(Boolean),
    sf: QF.map((m) => win[m.id]).filter(Boolean),
    fin: SF.map((m) => win[m.id]).filter(Boolean),
    win: win[FINAL_ID] ? [win[FINAL_ID]] : [],
    bronze: win[BRONZE_ID] ? [win[BRONZE_ID]] : [],
  };
  const done = Object.values(win).filter(Boolean).length;
  return { part, win, stage, done };
}

/* ---------------- Render ---------------- */
/* Persontilpasset farge: hele siden tar fargen til laget DU har tippet som
   verdensmester. De fire lagene folk faktisk har tippet på (Frankrike, Spania,
   Norge, Portugal) har egne, kraftige temaer med flagg-stripe og aksentfarge.
   Andre store land får en automatisk utregnet palett. Ikke logget inn → navy. */
const THEME_FULL = {
  fra: {
    "--bg": "#10204f", "--bg-glow": "#1d3f93", "--bg-deep": "#0a1430",
    "--card": "#16285e", "--surface": "#1d326e", "--surface2": "#284080", "--line": "#2f4a93",
    "--green": "#ef4135", "--green-dk": "#d8311f", "--green-soft": "rgba(239,65,53,0.22)", "--accent-ink": "#fff",
    "--banner-a": "#1d3f93", "--banner-b": "#132a66",
    "--flag-stripe": "linear-gradient(90deg,#0055A4 0 33.3%,#ffffff 33.3% 66.6%,#ef4135 66.6% 100%)",
  },
  esp: {
    "--bg": "#2e0d12", "--bg-glow": "#5c1620", "--bg-deep": "#1e0810",
    "--card": "#3a1016", "--surface": "#46141b", "--surface2": "#551a22", "--line": "#5e2630",
    "--green": "#f4c20d", "--green-dk": "#d9aa00", "--green-soft": "rgba(244,194,13,0.22)", "--accent-ink": "#4a3500",
    "--banner-a": "#a3182a", "--banner-b": "#5c1620",
    "--flag-stripe": "linear-gradient(90deg,#aa151b 0 30%,#f1bf00 30% 70%,#aa151b 70% 100%)",
  },
  nor: {
    "--bg": "#2e0d14", "--bg-glow": "#5c1626", "--bg-deep": "#1e0810",
    "--card": "#3a1019", "--surface": "#46141f", "--surface2": "#551a27", "--line": "#5e2633",
    "--green": "#3b6bd6", "--green-dk": "#2f56c0", "--green-soft": "rgba(59,107,214,0.22)", "--accent-ink": "#fff",
    "--banner-a": "#a30f2a", "--banner-b": "#5c1626",
    "--flag-stripe": "linear-gradient(90deg,#ba0c2f 0 33.3%,#ffffff 33.3% 66.6%,#00205b 66.6% 100%)",
  },
  por: {
    "--bg": "#2a0d10", "--bg-glow": "#521a1f", "--bg-deep": "#1c080c",
    "--card": "#361016", "--surface": "#42141b", "--surface2": "#511a22", "--line": "#5a2530",
    "--green": "#1a8f4f", "--green-dk": "#15793f", "--green-soft": "rgba(26,143,79,0.22)", "--accent-ink": "#fff",
    "--banner-a": "#006847", "--banner-b": "#0a3a26",
    "--flag-stripe": "linear-gradient(90deg,#006847 0 40%,#c8102e 40% 100%)",
  },
};
const TEAM_THEME = {
  bra: "#1faa52", arg: "#5aa9e6", eng: "#e0394b", ger: "#cf2b39",
  ned: "#f47b20", bel: "#e6b32e", usa: "#3563d6", mex: "#1faa52",
  uru: "#5aa9e6", cro: "#e0394b", mar: "#c8313c", col: "#e8b94a",
  sen: "#1faa52", jpn: "#3563d6", sui: "#e23b4e",
};
const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
/* blander to hex-farger; wb = hvor mye av b (0–1) */
function mix(a, b, wb) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(((pa >> sh & 255) * (1 - wb)) + ((pb >> sh & 255) * wb));
  return "#" + [c(16), c(8), c(0)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
const THEME_VARS = ["--green", "--green-dk", "--green-soft", "--accent-ink", "--bg", "--bg-glow",
  "--bg-deep", "--card", "--surface", "--surface2", "--line", "--banner-a", "--banner-b", "--flag-stripe"];
function applyTheme(teamId) {
  const root = document.documentElement;
  const reset = () => THEME_VARS.forEach((v) => root.style.removeProperty(v));
  if (!teamId) return reset();
  const full = THEME_FULL[teamId];
  if (full) { reset(); for (const k in full) root.style.setProperty(k, full[k]); return; }
  const p = TEAM_THEME[teamId];
  if (!p) return reset();
  const black = "#0a0e1a";
  reset();
  const set = (v, val) => root.style.setProperty(v, val);
  set("--green", p); set("--green-dk", p); set("--green-soft", hexA(p, 0.22)); set("--accent-ink", "#fff");
  set("--bg", mix(p, black, 0.87)); set("--bg-glow", mix(p, black, 0.62)); set("--bg-deep", mix(p, "#05070d", 0.9));
  set("--card", mix(p, black, 0.83)); set("--surface", mix(p, black, 0.78)); set("--surface2", mix(p, black, 0.72));
  set("--line", mix(p, "#2a3050", 0.5)); set("--banner-a", mix(p, black, 0.55)); set("--banner-b", mix(p, black, 0.74));
}

function render() {
  const app = $("#app");
  const prevScrollX = window.scrollX;
  const prevScrollY = window.scrollY;
  const prevBracketLeft = app.querySelector(".bracket-scroll")?.scrollLeft || 0;
  const prevGroupsLeft = [...app.querySelectorAll(".groups-scroll")].map((el) => el.scrollLeft);

  app.classList.toggle("wide", state.view === "predict" && state.step === 2);
  if (state.view === "login") app.innerHTML = noticeBar() + viewLogin();
  else if (state.view === "predict") app.innerHTML = noticeBar() + viewPredict();
  else if (state.view === "ranking") app.innerHTML = noticeBar() + viewRanking();
  else if (state.view === "admin") app.innerHTML = noticeBar() + viewAdmin();

  requestAnimationFrame(() => {
    const nextBracket = app.querySelector(".bracket-scroll");
    if (nextBracket) nextBracket.scrollLeft = prevBracketLeft;
    app.querySelectorAll(".groups-scroll").forEach((el, i) => {
      if (prevGroupsLeft[i] != null) el.scrollLeft = prevGroupsLeft[i];
    });
    window.scrollTo(prevScrollX, prevScrollY);
  });
}
const msgHtml = () => (state.msg ? `<div class="${state.msg.type === "ok" ? "msg-ok" : "msg-err"}">${esc(state.msg.text)}</div>` : "");

/* Rød kunngjøringsboks på toppen for alle. Admin får et ✕ for å fjerne den raskt. */
function noticeBar() {
  const n = state.meta && state.meta.notice;
  if (!n) return "";
  return `<div class="notice-bar">
    <span>📢 ${esc(n)}</span>
    ${state.role === "admin" ? `<button class="notice-x" data-act="clear-notice" aria-label="Fjern melding">✕</button>` : ""}
  </div>`;
}

function banner(title, sub, backAct) {
  return `<div class="banner">
    <div class="row between">
      <div><div class="eyebrow">VM-tippet 2026 · USA · Canada · Mexico</div>
      <h1 class="title">${title}</h1></div>
      <div class="row">
        ${backAct ? `<button class="btn ghost onbanner" data-act="${backAct}">←</button>` : ""}
        ${state.role
      ? '<button class="btn ghost onbanner" data-act="logout">Logg ut</button>'
      : '<button class="btn ghost onbanner" data-act="nav-login">Logg inn</button>'}
      </div>
    </div>
    ${sub ? `<div class="sub">${sub}</div>` : ""}
  </div>`;
}

function viewLogin() {
  return `<div class="login">
    <div class="ball">🏆</div>
    <div class="eyebrow">VM i fotball 2026 · USA · Canada · Mexico</div>
    <h1 class="title">VM-tippet 2026</h1>
    <div class="card" style="text-align:left;margin-top:26px">
      <label class="eyebrow" for="login-code">Din kode</label>
      <input id="login-code" class="input code-input" style="margin-top:6px" maxlength="10"
        placeholder="Skriv inn koden du fikk" autocapitalize="characters" autocomplete="off"
        value="${esc(state.code)}" data-enter="login">
      <button class="btn full" style="margin-top:10px" data-act="login">Logg inn</button>
      ${msgHtml()}
      <div class="note" style="margin-top:10px">Du får koden av den som arrangerer konkurransen.
      Admin-koden står i serverloggen første gang serveren startes.</div>
    </div>
  </div>`;
}

/* ---- tippesteg ---- */
function viewPredict() {
  const p = state.pred;
  const locked = state.meta.locked;
  const dl = new Date(state.meta.deadline);
  const msLeft = dl - Date.now();
  const tLeft = msLeft > 0 ? `${Math.floor(msLeft / 36e5)}t ${Math.floor((msLeft % 36e5) / 6e4)}m igjen` : "";
  const sub = locked
    ? "Fristen er ute – tipset er låst. 🔒"
    : `Frist: ${dl.toLocaleString("no-NO", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${tLeft}`;

  if (locked)
    return banner(`Hei, ${esc(state.name)} 👋`, sub) + `
      <div class="card"><div class="note">Tippefristen har gått ut. Følg med på resultatlisten!</div>
      <button class="btn" style="margin-top:10px" data-act="nav-ranking">Se resultatliste →</button></div>`;

  const bk = resolveBracket(p);
  const thirdsOK = p.thirds.length === 8;
  const awardsDone = AWARDS.filter((a) => norm(p.awards[a.key])).length;
  const steps = ["Grupper", "3.-plasser", "Sluttspill", "Priser", "Lever"];
  const done = [true, thirdsOK, bk.done === TOTAL_PICKS, awardsDone === 4, !!p.submittedAt];

  let body = "";
  if (state.step === 0) body = stepGroups(p);
  else if (state.step === 1) body = stepThirds(p, thirdsOK);
  else if (state.step === 2) body = stepBracket(p, bk, thirdsOK);
  else if (state.step === 3) body = stepAwards(p);
  else body = stepSubmit(p, bk, thirdsOK, awardsDone);

  return banner(`Hei, ${esc(state.name)} 👋`, sub) + `
    <div class="steps">${steps.map((s, i) =>
    `<div class="step${state.step === i ? " on" : done[i] ? " done" : ""}" data-act="step" data-i="${i}">${s}</div>`).join("")}
    </div>
    ${body}
    <div class="bottombar"><div class="in">
      <button class="btn sec" style="flex:1" data-act="save" ${state.busy ? "disabled" : ""}>${state.busy ? "Lagrer…" : "💾 Lagre utkast"}</button>
      <span class="badge ${p.submittedAt ? "ok" : "warn"}">${p.submittedAt ? "Levert ✓" : "Ikke levert"}</span>
    </div></div>`;
}

function pointsCard(title, items) {
  return `<div class="points-card">
    <div class="eyebrow">Poeng</div>
    <div class="points-title">${title}</div>
    <ul class="points-list">${items.map((item) => `<li><span class="points-value">${item.value}</span><span>${item.label}</span></li>`).join("")}</ul>
  </div>`;
}

function stepGroups(p) {
  return `${pointsCard("Gruppefase", [
    { value: "2 p", label: "Riktig plassering i gruppen per lag" },
    { value: "1 p", label: "Riktig lag i topp 2, men feil plassering" },
  ])}<div class="note" style="margin:6px 2px">Sett lagene i rekkefølgen du tror gruppene ender.
    <b>1–2</b> går videre, <b>3</b> (gull) kan gå videre.</div>` +
    GROUPS.map((g) => groupCard("Gruppe " + g, p.groups[g], "move", g)).join("") +
    `<button class="btn full" data-act="step" data-i="1">Neste: velg 3.-plasser →</button>`;
}
function groupCard(title, order, act, g, headerExtra) {
  return `<div class="card"><div class="row between"><div class="eyebrow">${title}</div>${headerExtra || ""}</div>` +
    order.map((t, i) => `
      <div class="teamrow">
        <span class="pos${i < 2 ? " q" : i === 2 ? " t" : ""}">${i + 1}</span>
        ${teamHtml(t)}
        <span class="arrows">
          <button class="arrow" data-act="${act}" data-g="${g}" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""} aria-label="Flytt opp">▲</button>
          <button class="arrow" data-act="${act}" data-g="${g}" data-i="${i}" data-d="1" ${i === 3 ? "disabled" : ""} aria-label="Flytt ned">▼</button>
        </span>
      </div>`).join("") + `</div>`;
}

function stepThirds(p, ok) {
  return `${pointsCard("Treere videre", [{ value: "1 p", label: "Riktig 3.-plass lag som går videre" }])}<div class="card">
    <div class="row between"><div class="eyebrow">Hvilke 8 treere går videre?</div>
      <span class="counter">${p.thirds.length}/8 valgt</span></div>
    <div class="note" style="margin:8px 0 4px">Dette er lagene du satte på 3.-plass. Velg de 8 du tror går til sluttspillet.</div>
    ${GROUPS.map((g) => {
    const t = p.groups[g][2], on = p.thirds.includes(t);
    return `<div class="checkrow${on ? " on" : ""}" data-act="third" data-t="${t}">
        <span class="pos t">${g}</span>${teamHtml(t)}<span class="mark">${on ? "✓" : "○"}</span></div>`;
  }).join("")}
  </div>
  <button class="btn full" data-act="step" data-i="2" ${ok ? "" : "disabled"}>
    ${ok ? "Neste: sluttspillet →" : "Velg " + (8 - p.thirds.length) + " til"}</button>`;
}

/* ---- den visuelle braketten ---- */
function bSides(m, bk) {
  const [a, b] = bk.part[m] || [null, null];
  const w = bk.win[m];
  const side = (t) =>
    t
      ? `<div class="bteam${w === t ? " win" : ""}" data-act="pick" data-m="${m}" data-t="${t}">
          ${flag(t)}<span class="tla">${t.toUpperCase()}</span><span class="tname">${esc(TEAMS[t].n)}</span>${w === t ? '<span class="tick">✓</span>' : ""}</div>`
      : `<div class="bteam empty">venter…</div>`;
  return side(a) + side(b);
}
function bMatch(m, bk, head) {
  return `<div class="bmatch"><div class="mhead">${head || "Kamp " + m}</div>${bSides(m, bk)}</div>`;
}
function bracketColumn(ids, bk, label, sideCls) {
  return `<div class="round ${sideCls}"><div class="round-label">${label}</div>
    ${ids.map((id) => bMatch(id, bk)).join("")}</div>`;
}
function stepBracket(p, bk, thirdsOK) {
  const champ = bk.win[FINAL_ID];
  const warn = thirdsOK ? "" : `<div class="msg-err">Velg 8 tredjeplasser først – da fylles hele treet ut.</div>`;
  const center = `<div class="round center-col">
    <div class="round-label">Finale · 19. juli</div>
    <div class="final-card"><div class="mhead">🏆 Finale · MetLife Stadium</div>${bSides(FINAL_ID, bk)}</div>
    <div class="champ-box"><div class="lbl">Champions</div>
      <div class="who">${champ ? flag(champ, true) + "<span>" + esc(TEAMS[champ].n) + "</span>" : "<span>?</span>"}</div></div>
    <div class="bronze-card"><div class="mhead">🥉 Bronsefinale</div>${bSides(BRONZE_ID, bk)}</div>
  </div>`;
  return `${warn}
  ${pointsCard("Sluttspill", [
    { value: "2 p", label: "Til åttedelsfinale" },
    { value: "4 p", label: "Til kvartfinale" },
    { value: "6 p", label: "Til semifinale" },
    { value: "8 p", label: "Til finalen" },
    { value: "10 p", label: "Verdensmester" },
    { value: "4 p", label: "Bronsevinner" },
  ])}
  <div class="note" style="margin:6px 2px">Treet er bygget fra gruppene dine etter FIFAs offisielle oppsett (kamp 73–104).
    Trykk på laget du tror vinner hver kamp – husk også <b>bronsefinalen</b> mellom semifinaletaperne!
    <b>${bk.done}/${TOTAL_PICKS}</b> kamper valgt. ${window.innerWidth < 900 ? "Scroll ned eller dra horisontalt for å se hele treet ↔️" : ""}</div>
  <div class="bracket-scroll"><div class="bracket">
    ${bracketColumn(BRACKET_L.r32, bk, "16-delsfinaler", "side-l")}
    ${bracketColumn(BRACKET_L.r16, bk, "8-delsfinaler", "side-l")}
    ${bracketColumn(BRACKET_L.qf, bk, "Kvartfinaler", "side-l")}
    ${bracketColumn(BRACKET_L.sf, bk, "Semifinale", "side-l")}
    ${center}
    ${bracketColumn(BRACKET_R.sf, bk, "Semifinale", "side-r")}
    ${bracketColumn(BRACKET_R.qf, bk, "Kvartfinaler", "side-r")}
    ${bracketColumn(BRACKET_R.r16, bk, "8-delsfinaler", "side-r")}
    ${bracketColumn(BRACKET_R.r32, bk, "16-delsfinaler", "side-r")}
  </div></div>
  <button class="btn full" data-act="step" data-i="3">Neste: priser →</button>`;
}

/* Emoji-flagg til <select>-listene (bilder funker ikke inni <option>) */
function flagEmoji(teamId) {
  const c = TEAMS[teamId].c;
  if (c === "gb-eng") return "🏴󠁧󠁢󠁥󠁮󠁧󠁿";
  if (c === "gb-sct") return "🏴󠁧󠁢󠁳󠁣󠁴󠁿";
  return String.fromCodePoint(...[...c.toUpperCase()].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

function stepAwards(p) {
  return `${pointsCard("Priser", [{ value: "5 p", label: "Hver riktig pris" }])}` + AWARDS.map((a) => {
    const val = p.awards[a.key] || "";
    const isCustom = val && !a.opts.some((o) => o.n === val);
    return `<div class="card">
      <div class="eyebrow">${a.icon} ${a.label}</div>
      <select class="input" style="margin-top:8px" data-act="award-sel" data-k="${a.key}">
        <option value="">— Velg spiller —</option>
        ${a.opts.map((o) => `<option value="${esc(o.n)}" ${val === o.n ? "selected" : ""}>${flagEmoji(o.t)} ${esc(o.n)} · ${esc(TEAMS[o.t].n)}</option>`).join("")}
        <option value="__custom" ${isCustom ? "selected" : ""}>✏️ Skriv inn en annen…</option>
      </select>
      ${isCustom ? `<input class="input" style="margin-top:8px" placeholder="Navn på spilleren"
          value="${esc(val.trim())}" data-act="award-custom" data-k="${a.key}">` : ""}
    </div>`;
  }).join("") + `<button class="btn full" data-act="step" data-i="4">Neste: lever tipset →</button>`;
}

function stepSubmit(p, bk, thirdsOK, awardsDone) {
  const champ = bk.win[FINAL_ID];
  const ready = thirdsOK && bk.done === TOTAL_PICKS && awardsDone === 4;
  const checks = [
    ["Grupperekkefølge satt", true],
    [`Tredjeplasser valgt (${p.thirds.length}/8)`, thirdsOK],
    [`Sluttspillkamper valgt (${bk.done}/${TOTAL_PICKS})`, bk.done === TOTAL_PICKS],
    [`Priser valgt (${awardsDone}/4)`, awardsDone === 4],
  ];
  return `<div class="card"><div class="eyebrow">Sjekkliste</div>
    ${checks.map(([t, ok]) => `<div class="row" style="padding:7px 0;font-size:14.5px;font-weight:600">
      <span class="badge ${ok ? "ok" : "warn"}">${ok ? "✓" : "!"}</span> ${t}</div>`).join("")}
    ${champ ? `<div class="trophy-line">🏆 ${flag(champ, true)} ${esc(TEAMS[champ].n)} blir verdensmester</div>` : ""}
  </div>
  ${msgHtml()}
  <button class="btn gold full" data-act="submit" ${ready && !state.busy ? "" : "disabled"}>
    ${p.submittedAt ? "Oppdater innsendt tips" : "Send inn tipset 🚀"}</button>
  ${p.submittedAt ? `<div class="note" style="text-align:center;margin-top:8px">
    Levert ${new Date(p.submittedAt).toLocaleString("no-NO")} – du kan endre fram til fristen.</div>` : ""}`;
}

/* ---- kampwidget (swipebar) øverst på resultatlista ---- */
function fxFlag(team) {
  if (team.id && TEAMS[team.id]) return flag(team.id);
  if (team.crest) return `<img class="flag" alt="" loading="lazy" src="${esc(team.crest)}">`;
  return `<span class="flag fx-ph"></span>`;
}
function fxName(team) {
  if (team.id && TEAMS[team.id]) return TEAMS[team.id].n;
  return team.name || team.tla || "?";
}
function fxWhen(utc) {
  const d = new Date(utc), now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = d.toDateString() === tomorrow.toDateString();
  const t = d.toLocaleTimeString("no-NO", { hour: "2-digit", minute: "2-digit" });
  if (sameDay) return "I dag " + t;
  if (isTomorrow) return "I morgen " + t;
  return d.toLocaleString("no-NO", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
function fxStageLabel(m) {
  if (m.group) return "Gruppe " + m.group;
  const map = {
    LAST_32: "16-delsfinale", ROUND_OF_32: "16-delsfinale",
    LAST_16: "Åttedelsfinale", ROUND_OF_16: "Åttedelsfinale",
    QUARTER_FINALS: "Kvartfinale", SEMI_FINALS: "Semifinale",
    THIRD_PLACE: "Bronsefinale", FINAL: "Finale",
  };
  return map[m.stage] || "Sluttspill";
}
function fxBadge(m, minute) {
  if (m.status === "IN_PLAY") return `<span class="fx-badge live">● LIVE${minute != null ? " " + minute + "'" : ""}</span>`;
  if (m.status === "PAUSED") return `<span class="fx-badge live">● PAUSE</span>`;
  if (m.status === "FINISHED") return `<span class="fx-badge done">Slutt</span>`;
  if (["POSTPONED", "SUSPENDED", "CANCELLED"].includes(m.status)) return `<span class="fx-badge">Utsatt</span>`;
  return `<span class="fx-badge next">${esc(fxWhen(m.utcDate))}</span>`;
}
/* Målscorerliste under stillingen (kommer fra kampdetaljene, kan være tom på gratisnivå) */
function fxGoals(goals) {
  if (!goals || !goals.length) return "";
  return `<div class="fx-goals">${goals.map((g) => `
    <div class="fx-goal">
      ${g.team && TEAMS[g.team] ? flag(g.team) : `<span class="flag fx-ph"></span>`}
      <span class="fx-min">${g.minute != null ? g.minute + "'" + (g.injuryTime ? "+" + g.injuryTime : "") : ""}</span>
      <span class="fx-scorer">⚽ ${esc(g.scorer)}${g.type ? ` <span class="fx-gtype">(${esc(g.type)})</span>` : ""}</span>
    </div>`).join("")}</div>`;
}
function fixtureWidget() {
  const fx = state.fixtures;
  if (!fx || !fx.ok || !fx.matches.length) return ""; // skjul stille til data finnes
  const list = fx.matches;
  let i = state.fxIndex;
  if (i == null || i < 0 || i >= list.length) i = (fx.featured != null ? fx.featured : 0);
  const m = list[i];
  const det = state.fxDetail[m.id] || null;
  const minute = (det && det.minute != null) ? det.minute : m.minute;
  const goals = det ? det.goals : null;
  const showScore = ["FINISHED", "IN_PLAY", "PAUSED"].includes(m.status) && m.score.home != null && m.score.away != null;
  const isLive = m.status === "IN_PLAY" || m.status === "PAUSED";
  const mid = showScore
    ? `<div class="fx-score${isLive ? " live" : ""}">${m.score.home}<span>–</span>${m.score.away}</div>`
    : `<div class="fx-vs">mot</div>`;
  return `
  <div class="card fx-card${isLive ? " islive" : ""}">
    <div class="fx-top">
      <span class="fx-stage">${esc(fxStageLabel(m))}</span>
      <span class="fx-top-right">
        ${m.channel ? `<span class="fx-chan ${m.channel === "NRK" ? "nrk" : "tv2"}">${m.channel}</span>` : ""}
        ${fxBadge(m, minute)}
      </span>
    </div>
    <div class="fx-body" data-fx="swipe">
      <button class="fx-arrow" data-act="fx-prev" ${i <= 0 ? "disabled" : ""} aria-label="Forrige">‹</button>
      <div class="fx-match">
        <div class="fx-team">${fxFlag(m.home)}<span class="fx-tn">${esc(fxName(m.home))}</span></div>
        ${mid}
        <div class="fx-team">${fxFlag(m.away)}<span class="fx-tn">${esc(fxName(m.away))}</span></div>
      </div>
      <button class="fx-arrow" data-act="fx-next" ${i >= list.length - 1 ? "disabled" : ""} aria-label="Neste">›</button>
    </div>
    ${fxGoals(goals)}
    ${state.role === "admin" ? `<div class="fx-chan-admin">
      <span>Kanal:</span>
      <button class="fx-chbtn${m.channel === "NRK" && m.channelOverride ? " on" : ""}" data-act="set-channel" data-id="${m.id}" data-ch="NRK">NRK</button>
      <button class="fx-chbtn${m.channel === "TV2" && m.channelOverride ? " on" : ""}" data-act="set-channel" data-id="${m.id}" data-ch="TV2">TV2</button>
      <button class="fx-chbtn${m.channelOverride ? "" : " on"}" data-act="set-channel" data-id="${m.id}" data-ch="">Auto</button>
    </div>` : ""}
    <div class="fx-foot">
      <span>‹ Resultater</span>
      <span class="fx-count">${i + 1} / ${list.length}</span>
      <span>Neste ›</span>
    </div>
  </div>`;
}

/* ---- toppscorerliste (sammenleggbart kort) ---- */
function scorerCard() {
  const s = state.scorers;
  if (!s || !s.ok || !s.scorers.length) return "";
  const list = s.scorers;
  const open = state.showScorers;
  const lead = list[0];
  return `<div class="card scorer-card">
    <div class="scorer-head" data-act="toggle-scorers">
      <span class="eyebrow" style="margin:0">⚽ Toppscorere</span>
      ${open ? "" : `<span class="scorer-lead">${esc(lead.name)} · ${lead.goals} mål</span>`}
      <span class="rank-caret${open ? " open" : ""}" aria-hidden="true">›</span>
    </div>
    ${open ? `<div class="scorer-list">${list.map((p, i) => `
      <div class="scorer-row">
        <span class="scorer-rank">${i + 1}</span>
        ${p.team && TEAMS[p.team] ? flag(p.team) : `<span class="flag fx-ph"></span>`}
        <span class="scorer-name">${esc(p.name)}</span>
        <span class="scorer-goals">${p.goals} mål</span>
      </div>`).join("")}</div>` : ""}
  </div>`;
}

/* ---- resultatliste ---- */
function viewRanking() {
  const r = state.ranking;
  const payoutInfo = r && r.payouts ? `<div class="card" style="margin-bottom:10px">
    <div class="eyebrow">Pott og utbetaling</div>
    <div class="note" style="margin-top:6px">Det er 100 kr per spiller.</div>
    <div class="note" style="margin-top:6px">${r.payouts.playerCount} spillere → pott på ${r.payouts.pot} kr</div>
    <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">
      <span class="badge ok">1. plass: ${r.payouts.first} kr</span>
      <span class="badge ok">2. plass: ${r.payouts.second} kr</span>
      <span class="badge ok">3. plass: ${r.payouts.third} kr</span>
    </div>
  </div>` : "";
  let body;
  if (!r) body = `<div class="center-load"><span class="spin"></span> Regner ut poeng…</div>`;
  else if (!r.rows.length) body = `<div class="card note">Ingen spillere er lagt til ennå.</div>`;
  else {
    const ranks = [];
    r.rows.forEach((row, i) => { ranks[i] = (i > 0 && row.total === r.rows[i - 1].total) ? ranks[i - 1] : i + 1; });
    body = payoutInfo +
      `<div class="rank-hint">👆 Trykk på en spiller for å se tipset og poengene deres</div>` +
      `<div class="card" style="padding:4px 8px">` +
      r.rows.map((row, i) => {
        const rank = ranks[i];
        const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank;
        const open = state.openRow === i;
        let detail = "";
        if (open) {
          detail = `<div style="padding:0 6px 12px">` +
            (row.det
              ? scoreBreakdown(row.det, row.total)
              : `<div class="detail">Gruppespill <b>${row.br.gruppe}</b> · 3.-plasser <b>${row.br.tredje}</b> ·
              Sluttspill <b>${row.br.slutt}</b> · Priser <b>${row.br.priser}</b></div>`);
          if (!r.showPicks) detail += `<div class="note">Tipsene blir synlige når fristen har gått ut. 🤫</div>`;
          else if (!row.picks) detail += `<div class="note">Denne spilleren leverte aldri et tips.</div>`;
          else detail += pickSummary(row.picks, r.results, row.det);
          detail += `</div>`;
        }
        return `<div class="rankrow${open ? " open" : ""}" data-act="rank-open" data-i="${i}">
          <span class="ranknum${rank <= 3 ? " top" : ""}">${medal}</span>
          ${moveTag(row.move)}
          <span class="rname">${esc(row.name)}</span>
          ${row.submitted ? "" : '<span class="badge warn">ikke levert</span>'}
          <span class="rpts">${row.total} p</span>
          <span class="rank-caret${open ? " open" : ""}" aria-hidden="true">›</span></div>${detail}`;
      }).join("") + `</div>`;
  }
  return banner("Resultatliste", "Poengene oppdateres når resultater legges inn.", state.role === "admin" ? "nav-admin" : state.role ? "nav-predict" : null) + fixtureWidget() + scorerCard() + body;
}

function pickSummary(pred, results, det) {
  const bk = resolveBracket(pred);
  const champ = bk.stage.win[0];
  const res = results || {};
  const stages = res.stages || {};
  /* poengmerke oppe til høyre i hver seksjon, vises når fasit finnes */
  const ptsBadge = (earned, max, show) =>
    show ? `<span class="sec-pts">${earned}/${max} p</span>` : "";
  const secHead = (label, earned, max, show) =>
    `<div class="sec-head"><b>${label}</b>${ptsBadge(earned, max, show)}</div>`;
  /* chips som farges grønn/rød mot fasit (uten fasit: nøytral) */
  const listVs = (ids, actual) => {
    const has = Array.isArray(actual) && actual.length > 0;
    return ids.map((t) => {
      const cls = has ? (actual.includes(t) ? " hit" : " miss") : "";
      return `<span class="chip${cls}">${flag(t)} ${esc(TEAMS[t].n)}</span>`;
    }).join("");
  };
  /* gruppelinje: grønn = riktig plass (2p), gul = riktig lag videre men feil
     plass (1p), rød = feil (0p). Farges kun når gruppen er aktivert i admin. */
  const groupRow = (g, t, i) => {
    const act = res.groups && res.groups[g];
    let cls = "", pts = "";
    if (act) {
      const p = act[i] === t ? 2 : i < 2 && act.slice(0, 2).includes(t) ? 1 : 0;
      cls = p === 2 ? " hit2" : p === 1 ? " hit1" : " hit0";
      pts = `<span class="mini-pts">${p}p</span>`;
    }
    return `<div class="mini-row${cls}">
      <span class="mini-pos${i < 2 ? " q" : i === 2 ? " t" : ""}">${i + 1}</span>
      ${flag(t)} <span class="mini-name">${esc(TEAMS[t].n)}</span>${pts}</div>`;
  };
  /* poengsum per gruppe (maks 8) til visning i kortoverskriften */
  const groupPts = (g) => {
    const act = res.groups && res.groups[g];
    if (!act) return "";
    let s = 0;
    pred.groups[g].forEach((t, i) => {
      s += act[i] === t ? 2 : i < 2 && act.slice(0, 2).includes(t) ? 1 : 0;
    });
    return `<span class="gh-pts">${s}/8p</span>`;
  };
  /* fasiten (riktig rekkefølge) i samme rad-format, nøytral (ingen poengfarge).
     Vises kun når gruppen er aktivert / har resultat. */
  const factGroup = (g) => {
    const act = res.groups && res.groups[g];
    if (!act) return "";
    return `<div class="mini-fasit">Fasit</div>` + act.map((t, i) => `<div class="mini-row fasit">
      <span class="mini-pos${i < 2 ? " q" : i === 2 ? " t" : ""}">${i + 1}</span>
      ${flag(t)} <span class="mini-name">${esc(TEAMS[t].n)}</span></div>`).join("");
  };
  /* prislinje med ✓/✗ når fasit er satt */
  const awardLine = (a) => {
    const mine = ((pred.awards && pred.awards[a.key]) || "").trim();
    const fact = ((res.awards && res.awards[a.key]) || "").trim();
    let mark = "";
    if (mine && fact) mark = norm(mine) === norm(fact)
      ? ' <span class="aw-hit">✓ 5p</span>'
      : ' <span class="aw-miss">✗ 0p</span>';
    return `<div>${a.icon} <b>${a.label}:</b> ${esc(mine) || "–"}${mark}</div>`;
  };
  const d = det || null;
  const anyAwardFact = res.awards && Object.values(res.awards).some((v) => (v || "").trim());
  const anyGroupFact = res.groups && Object.keys(res.groups).some((g) => res.groups[g]);
  /* fasit-rad: hvem som faktisk gikk videre i en runde (nøytrale chips) */
  const factChips = (actual) => {
    if (!Array.isArray(actual) || !actual.length) return "";
    return `<div class="mini-fasit">Fasit – gikk videre</div>
      <div class="detail ko-box">${actual.map((t) => TEAMS[t] ? `<span class="chip">${flag(t)} ${esc(TEAMS[t].n)}</span>` : "").join("")}</div>`;
  };
  /* én knockout-runde: sentrert overskrift (med poeng) + boks med chips + fasit */
  const koRound = (head, chips, show, ptsEarned, max, big, actual) => `
    <div class="round-head"><span>${head}</span>${show && d ? `<span class="sec-pts">${ptsEarned}/${max} p</span>` : ""}</div>
    <div class="detail ko-box${big ? " final-box" : ""}">${chips || "–"}</div>
    ${factChips(actual)}`;
  return `
    <div class="detail">
      ${secHead("Gruppene slik de tippet dem", d ? d.gruppe.pts : 0, 96, !!d)}
      <span class="note">(scroll sidelengs →)</span>
      <div class="groups-scroll">${GROUPS.map((g) => `
        <div class="mini-group"><div class="gh"><span>Gruppe ${g}</span>${groupPts(g)}</div>
          ${pred.groups[g].map((t, i) => groupRow(g, t, i)).join("")}
          ${factGroup(g)}
        </div>`).join("")}
      </div>
      ${secHead("Treere videre", d ? d.tredje.pts : 0, 8, !!d)}
      <div>${listVs(pred.thirds || [], res.thirds) || "–"}</div>
      ${factChips(res.thirds)}
    </div>
    <div class="ko-title">Knockout-stage</div>
    ${koRound("Åttedelsfinalen", listVs(bk.stage.r16, stages.r16), !!d, d ? d.r16.pts : 0, 32, false, stages.r16)}
    ${koRound("Kvartfinalen", listVs(bk.stage.qf, stages.qf), !!d, d ? d.qf.pts : 0, 32, false, stages.qf)}
    ${koRound("Semifinalen", listVs(bk.stage.sf, stages.sf), !!d, d ? d.sf.pts : 0, 24, false, stages.sf)}
    ${koRound("Finalen", listVs(bk.stage.fin, stages.fin), !!d, d ? d.fin.pts : 0, 16, true, stages.fin)}
    ${champ ? `<div class="trophy-line">🏆 Tippet verdensmester: ${flag(champ, true)} ${esc(TEAMS[champ].n)}
      ${d ? `<span class="sec-pts" style="margin-left:auto">${d.win.pts}/10 p</span>` : ""}</div>` : ""}
    ${koRound("Bronsefinalen", bk.stage.bronze.length ? listVs(bk.stage.bronze, res.bronze ? [res.bronze] : null) : "", !!d, d ? d.bronze.pts : 0, 4, false, res.bronze ? [res.bronze] : null)}
    <div class="round-head"><span>Premier</span>${d ? `<span class="sec-pts">${d.priser.pts}/20 p</span>` : ""}</div>
    <div class="detail">${AWARDS.map(awardLine).join("")}</div>`;
}

/* poengnedbryting per kategori i resultatlisten (sammenleggbar) */
function scoreBreakdown(det, total) {
  const lines = [
    ["Gruppespill", `${det.gruppe.hits} på riktig plass · ${det.gruppe.top2 || 0} videre på feil plass (1p)`, det.gruppe.pts, 96],
    ["Treere videre", `${det.tredje.hits}/8 riktige`, det.tredje.pts, 8],
    ["Til 8-delsfinale", `${det.r16.hits}/16 lag`, det.r16.pts, 32],
    ["Til kvartfinale", `${det.qf.hits}/8 lag`, det.qf.pts, 32],
    ["Til semifinale", `${det.sf.hits}/4 lag`, det.sf.pts, 24],
    ["Til finalen", `${det.fin.hits}/2 lag`, det.fin.pts, 16],
    ["Verdensmester", det.win.hits ? "✓ riktig" : "–", det.win.pts, 10],
    ["Bronsefinale", det.bronze.hits ? "✓ riktig" : "–", det.bronze.pts, 4],
    ["Priser", `${det.priser.hits}/4 riktige`, det.priser.pts, 20],
  ];
  return `<details class="score-fold"><summary>📊 Poengoversikt · ${total} p <span class="note">(trykk for å vise/skjule)</span></summary>
    <div class="detail score-table">${lines.map(([l, s, p, m]) =>
    `<div class="score-line"><span>${l}</span><span class="score-sub">${s}</span><b>${p}/${m} p</b></div>`).join("")}
    <div class="score-line total"><span>Totalt</span><span class="score-sub"></span><b>${total}/242 p</b></div></div></details>`;
}

/* ---- admin ---- */
function viewAdmin() {
  const a = state.admin;
  const tabs = [["spillere", "Spillere"], ["resultater", "Resultater"], ["innstillinger", "Innstillinger"]];
  let body = "";
  if (a.tab === "spillere") body = adminPlayers(a);
  else if (a.tab === "resultater") body = adminResults(a);
  else body = adminSettings(a);
  return banner("Kontrollrom 🎛️", "Du er logget inn som admin.") + `
    <div class="tabbar">${tabs.map(([k, l]) =>
    `<button class="tab${a.tab === k ? " on" : ""}" data-act="admin-tab" data-k="${k}">${l}</button>`).join("")}
      <button class="tab" data-act="nav-ranking">Resultatliste →</button></div>
    ${msgHtml()}${body}`;
}

function adminPlayers(a) {
  let list = `<div class="note">Laster…</div>`;
  if (a.players) {
    list = a.players.length
      ? a.players.map((p) => `<div class="teamrow">
          <span class="tname">${esc(p.name)}${p.online
          ? ' <span class="badge live">🟢 inne nå</span>'
          : p.lastSeen
            ? ` <span class="badge dim">sist inne ${timeAgo(p.lastSeen)}</span>`
            : ""
        }</span>
          ${p.submitted ? '<span class="badge ok">levert</span>' : '<span class="badge warn">ikke levert</span>'}
          <span class="codebox">${p.code}</span>
          <button class="arrow danger" data-act="del-player" data-code="${p.code}" aria-label="Fjern">✕</button>
        </div>`).join("")
      : `<div class="note">Ingen spillere ennå.</div>`;
  }
  return `<div class="card">
    <div class="eyebrow">Backup av tips</div>
    <div class="note" style="margin:6px 0">Last ned alle tips og spillere som en JSON-fil. Du kan bruke samme fil til å gjenopprette alt senere.</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <button class="btn sec" data-act="export-data" ${state.busy ? "disabled" : ""}>⬇️ Eksporter tips</button>
      <button class="btn sec" data-act="import-data" ${state.busy ? "disabled" : ""}>⬆️ Importer tips</button>
      <input id="import-file" type="file" accept="application/json" style="display:none" data-act="import-file">
    </div>
  </div>
  <div class="card">
    <div class="eyebrow">Legg til spiller</div>
    <div class="row" style="margin-top:8px">
      <input id="new-player" class="input" placeholder="Navn (f.eks. Ola)" data-enter="add-player">
      <button class="btn" data-act="add-player">+</button>
    </div>
    <div class="note" style="margin:8px 0">Hver spiller får en kode – send den til riktig person. Koden er både brukernavn og passord.</div>
    ${list}
  </div>`;
}

function adminResults(a) {
  if (!a.results) return `<div class="center-load"><span class="spin"></span></div>`;
  const r = a.results;
  const rg = r.groups || {};
  const activeG = GROUPS.filter((g) => rg[g]);
  const lockedG = (state.meta && state.meta.lockedGroups) || [];
  const groupsHtml = `<div class="note" style="margin:8px 0">Aktiver hver gruppe når de første kampene i den
      er spilt – poeng telles bare for aktiverte grupper. Vanligvis oppdateres rekkefølgen automatisk fra API-et.
      Bryteren oppe i hvert gruppekort styrer dette: «🔓 Auto» følger API-et, «🔒 Manuell» fryser rekkefølgen og lar
      deg styre den selv (f.eks. ved likt på fair play) – endringene dine lagres da automatisk.</div>
    ${activeG.length < 12 ? `<button class="btn sec" data-act="res-activate" style="margin-bottom:8px">Aktiver alle gruppene (${12 - activeG.length} gjenstår)</button>` : ""}
    ${GROUPS.map((g) => {
    if (!rg[g]) return `<div class="teamrow"><span class="tname">Gruppe ${g}</span>
            <button class="btn sec" data-act="res-activate-one" data-g="${g}" style="padding:8px 14px">Aktiver</button></div>`;
    const isLocked = lockedG.includes(g);
    const lockBtn = `<button class="btn ${isLocked ? "" : "ghost"}" data-act="group-lock" data-g="${g}" style="font-size:11.5px;padding:5px 11px;font-weight:700">${isLocked ? "🔒 Manuell" : "🔓 Auto"}</button>`;
    return groupCard("Gruppe " + g, rg[g], "res-move", g, lockBtn) +
      `<button class="btn ghost" data-act="res-deactivate-one" data-g="${g}" style="margin:-4px 0 12px;font-size:12px;padding:6px 12px">Skru av gruppe ${g}</button>`;
  }).join("")}`;

  const thirdsCur = new Set(activeG.map((g) => rg[g][2]));
  const thirdsOrphan = (r.thirds || []).filter((t) => !thirdsCur.has(t));
  const thirdsHtml = !activeG.length ? "" : `<div class="card">
    <div class="row between"><div class="eyebrow">2 · Treere som gikk videre</div>
      <span class="counter">${(r.thirds || []).length}/8</span></div>
    ${activeG.map((g) => {
    const t = rg[g][2], on = (r.thirds || []).includes(t);
    return `<div class="checkrow${on ? " on" : ""}" data-act="res-third" data-t="${t}">
        <span class="pos t">${g}</span>${teamHtml(t)}<span class="mark">${on ? "✓" : "○"}</span></div>`;
  }).join("")}
    ${thirdsOrphan.map((t) => `<div class="checkrow on" data-act="res-third" data-t="${t}">
        <span class="pos t">${TEAMS[t] ? TEAMS[t].g : "?"}</span>${teamHtml(t)}<span class="note" style="font-size:11px;margin-left:auto">ikke 3. lenger – trykk for å fjerne</span><span class="mark">✓</span></div>`).join("")}
    ${activeG.length < 12 ? `<div class="note" style="margin-top:6px">Treere fra grupper som ikke er aktivert ennå, dukker opp her etter hvert.</div>` : ""}</div>`;

  const advancing = activeG.length
    ? [...activeG.flatMap((g) => rg[g].slice(0, 2)), ...(r.thirds || [])]
    : Object.keys(TEAMS);
  const stageOptions = (key) => {
    const i = STAGE_LABELS.findIndex((s) => s.key === key);
    if (i === 0) return advancing;
    const prev = r.stages[STAGE_LABELS[i - 1].key] || [];
    return prev.length ? prev : advancing;
  };
  const stagesHtml = STAGE_LABELS.map((s, i) => `<div class="card">
    <div class="row between"><div class="eyebrow">${3 + i} · ${s.label}</div>
      <span class="counter">${(r.stages[s.key] || []).length}/${s.count}</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">
      ${stageOptions(s.key).map((t) => {
    const on = (r.stages[s.key] || []).includes(t);
    return `<span class="chip pick${on ? " sel" : ""}" data-act="res-stage" data-k="${s.key}" data-t="${t}" data-max="${s.count}">
          ${flag(t)} ${esc(TEAMS[t].n)} ${on ? "✓" : ""}</span>`;
  }).join("")}
    </div></div>`).join("");

  const sfTeams = (r.stages.sf || []).length ? r.stages.sf : advancing;
  const bronzeHtml = `<div class="card">
    <div class="eyebrow">8 · Bronsefinale – vinneren</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">
      ${sfTeams.map((t) => `<span class="chip pick${r.bronze === t ? " sel" : ""}" data-act="res-bronze" data-t="${t}">
        ${flag(t)} ${esc(TEAMS[t].n)} ${r.bronze === t ? "✓" : ""}</span>`).join("")}
    </div></div>`;

  const awardsHtml = `<div class="card"><div class="eyebrow">9 · Priser (fasit)</div>
    ${AWARDS.map((aw) => `<div style="margin-top:8px">
      <label class="note">${aw.icon} ${aw.label}</label>
      <input class="input" value="${esc(r.awards && r.awards[aw.key] || "")}"
        placeholder="Skriv navnet slik spillerne skrev det" data-act="res-award" data-k="${aw.key}">
    </div>`).join("")}
    <div class="note" style="margin-top:8px">Navn sammenlignes uten hensyn til store/små bokstaver.</div></div>`;

  return `<div class="card">
      <div class="row between"><div class="eyebrow">Auto-henting av resultater</div></div>
      <div class="note" style="margin:6px 0">Hvis serveren har en football-data.org-nøkkel, kan du hente
        gruppetabeller og sluttspillresultater automatisk. Du kan alltid justere manuelt etterpå.</div>
      <button class="btn sec" data-act="sync" ${state.busy ? "disabled" : ""}>${state.busy ? "Henter…" : "🔄 Hent resultater automatisk"}</button>
    </div>
    <div class="card">
      <div class="eyebrow">Bevegelse på resultatlista</div>
      <div class="note" style="margin:6px 0">Pilene «siden i går» nullstilles automatisk hver natt, og manuelle
        rettinger teller ikke som bevegelse. Trykk her hvis du vil sette nullpunktet til stillingen akkurat nå –
        f.eks. etter en større opprydding.</div>
      <button class="btn sec" data-act="rebaseline" ${state.busy ? "disabled" : ""}>${state.busy ? "Nullstiller…" : "↻ Sett nullpunkt på nytt"}</button>
    </div>
    <div class="card"><div class="eyebrow">1 · Gruppetabeller (slik de står nå)</div>${groupsHtml}</div>
    ${thirdsHtml}${stagesHtml}${bronzeHtml}${awardsHtml}
    <button class="btn gold full" data-act="save-results" ${state.busy ? "disabled" : ""}>
      ${state.busy ? "Lagrer…" : "Lagre resultater 💾"}</button>`;
}

function adminSettings(a) {
  const dl = a.draftDeadline || state.meta.deadline;
  const local = new Date(new Date(dl).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const phase = a.draftPhase || state.meta.phase;
  const bh = a.draftBaselineHour != null ? a.draftBaselineHour : (state.meta.baselineHour != null ? state.meta.baselineHour : 16);
  return `<div class="card">
    <div class="eyebrow">Tippefrist</div>
    <input class="input" type="datetime-local" style="margin-top:8px" value="${local}" data-act="set-deadline">
    <div class="eyebrow" style="margin-top:16px">Fase</div>
    <select class="input" style="margin-top:8px" data-act="set-phase">
      <option value="auto" ${phase === "auto" ? "selected" : ""}>Automatisk (lås ved fristen)</option>
      <option value="predict" ${phase === "predict" ? "selected" : ""}>Tving åpen tipping</option>
      <option value="live" ${phase === "live" ? "selected" : ""}>Tving resultatliste (låst)</option>
    </select>
    <div class="eyebrow" style="margin-top:16px">Nullpunkt for piler rulles etter kl.</div>
    <select class="input" style="margin-top:8px" data-act="set-baseline-hour">
      ${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${bh === h ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}
    </select>
    <div class="note" style="margin-top:6px">Norsk tid. Pilene «siden i går» nullstilles ikke på slaget – de blir stående
      til neste kampresultat etter dette klokkeslettet.</div>
    <div class="note" style="margin-top:12px">Poeng: riktig plass i gruppen 2 p · riktig lag i topp 2 (feil plass) 1 p ·
      riktig treer videre 1 p · lag til åttedelsfinale 2 p · kvartfinale 4 p · semifinale 6 p · finale 8 p ·
      verdensmester 10 p · riktig bronsevinner 4 p · hver pris 5 p.</div>
    <button class="btn" style="margin-top:12px" data-act="save-settings" ${state.busy ? "disabled" : ""}>Lagre innstillinger</button>
  </div>
  <div class="card">
    <div class="eyebrow">Kunngjøring (rød boks på toppen)</div>
    <div class="note" style="margin:6px 0">Skriv en melding som vises øverst hos alle – f.eks. «Husk å levere før kl. 9!». La feltet stå tomt og trykk Fjern for å skjule den igjen.</div>
    <textarea class="input" id="notice-input" rows="2" maxlength="280" placeholder="Skriv en melding…" data-act="set-notice">${esc(a.draftNotice != null ? a.draftNotice : (state.meta.notice || ""))}</textarea>
    <div class="row" style="gap:8px;margin-top:10px">
      <button class="btn" data-act="save-notice" ${state.busy ? "disabled" : ""}>Vis melding</button>
      <button class="btn ghost" data-act="clear-notice" ${state.busy ? "disabled" : ""}>Fjern</button>
    </div>
  </div>`;
}

/* ---------------- Handlinger ---------------- */
/* «Hjerteslag» så admin kan se hvem som er inne nå */
let pingTimer = null;
function startPing() {
  stopPing();
  pingTimer = setInterval(() => {
    if (state.code && document.visibilityState === "visible") api("/ping", "POST", {}).catch(() => { });
  }, 25000);
}
function stopPing() {
  if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
}
const timeAgo = (ts) => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "nå nettopp";
  if (m < 60) return m + " min siden";
  const h = Math.floor(m / 60);
  return h < 24 ? h + " t siden" : Math.floor(h / 24) + " d siden";
};

async function doLogin(codeRaw) {
  const code = (codeRaw || "").toUpperCase().trim();
  if (!code) return;
  state.busy = true; state.msg = null;
  try {
    state.code = code;
    const r = await api("/login", "POST", { code });
    localStorage.setItem("vm-code", code);
    state.role = r.role; state.name = r.name;
    state.champion = r.champion || null;
    applyTheme(state.champion);
    state.meta = { deadline: r.deadline, phase: r.phase, locked: r.locked, baselineHour: r.baselineHour };
    startPing();
    if (r.role === "admin") { state.view = "admin"; loadAdmin(); }
    else if (r.locked) { state.view = "ranking"; loadRanking(); }
    else {
      const pr = await api("/prediction");
      state.pred = pr.pred || defaultPred();
      state.view = "predict"; state.step = 0;
    }
  } catch (e) { state.msg = { type: "err", text: e.message }; state.code = codeRaw; }
  state.busy = false; render();
}

async function savePred(submit) {
  state.busy = true; state.msg = null; render();
  try {
    const body = { pred: { ...state.pred, submit } };
    const r = await api("/prediction", "PUT", body);
    state.pred = r.pred;
    applyTheme(state.pred && state.pred.ko && state.pred.ko[FINAL_ID]);
    state.msg = { type: "ok", text: submit ? "Tipset er sendt inn! Du kan endre fram til fristen. ✅" : "Utkast lagret. 💾" };
  } catch (e) { state.msg = { type: "err", text: e.message }; }
  state.busy = false; render();
}

async function loadRanking() {
  state.ranking = null;
  state.fxIndex = null; state.fxManual = false; // start alltid på live/featured-kampen
  render();
  try { state.ranking = await api("/ranking"); }
  catch (e) { state.msg = { type: "err", text: e.message }; }
  await loadFixtures();
  await loadScorers();
  render();
  ensureMatchDetail(currentFixture());
}

/* Henter kampliste til widgeten. Feiler stille – widgeten skjuler seg da bare.
   Så lenge brukeren ikke selv har bladd, følger widgeten «featured» (live-kampen). */
async function loadFixtures() {
  try {
    const fx = await api("/fixtures");
    state.fixtures = fx;
    if (fx.ok && fx.matches.length && !state.fxManual) {
      state.fxIndex = (fx.featured != null) ? fx.featured : 0;
    }
  } catch { /* hold stille */ }
}

/* Henter toppscorerlista. Feiler stille – kortet skjuler seg da bare. */
async function loadScorers() {
  try { state.scorers = await api("/scorers"); } catch { /* hold stille */ }
}
function currentFixture() {
  const fx = state.fixtures;
  if (!fx || !fx.ok || !fx.matches.length) return null;
  let i = state.fxIndex;
  if (i == null || i < 0 || i >= fx.matches.length) i = (fx.featured != null ? fx.featured : 0);
  return fx.matches[i];
}
/* Henter målscorere + minutt for den viste kampen (live/ferdig). Cacher per kamp. */
async function ensureMatchDetail(m) {
  if (!m || !["IN_PLAY", "PAUSED", "FINISHED"].includes(m.status)) return;
  const c = state.fxDetail[m.id];
  if (c) {
    if (m.status === "FINISHED" && c.status === "FINISHED") return; // ferdig: hold på det
    if (c._at && Date.now() - c._at < 20000) return;                // live: maks hvert 20. sek
  }
  try {
    const d = await api("/match/" + m.id);
    if (d && d.ok) { d._at = Date.now(); state.fxDetail[m.id] = d; if (state.view === "ranking" && !fxDrag) render(); }
  } catch { /* stille – widgeten viser bare stilling uten scorere */ }
}

/* Bla én kamp fram (+1 = neste/kommende) eller tilbake (-1 = resultater) */
function stepFixture(dir) {
  const fx = state.fixtures;
  if (!fx || !fx.ok || !fx.matches.length) return;
  let i = (state.fxIndex == null) ? (fx.featured != null ? fx.featured : 0) : state.fxIndex;
  state.fxIndex = Math.max(0, Math.min(fx.matches.length - 1, i + dir));
  state.fxManual = true; // bruker bladde selv → ikke hopp tilbake til live automatisk
  render();
  ensureMatchDetail(currentFixture());
}
async function loadAdmin() {
  try {
    const [pl, rk] = await Promise.all([api("/admin/players"), api("/ranking")]);
    state.admin.players = pl.players;
    state.admin.results = rk.results;
  } catch (e) { state.msg = { type: "err", text: e.message }; }
  render();
}

/* ---------------- Event-delegering ---------------- */
let bracketDrag = null;

document.addEventListener("pointerdown", (e) => {
  const scroller = e.target.closest(".bracket-scroll");
  if (!scroller || e.button !== 0 || e.pointerType === "touch") return;
  if (e.target.closest("[data-act='pick']")) return;
  bracketDrag = {
    el: scroller,
    startX: e.clientX,
    startY: e.clientY,
    startLeft: scroller.scrollLeft,
    startWinY: window.scrollY,
  };
  scroller.classList.add("dragging");
  scroller.setPointerCapture?.(e.pointerId);
});

document.addEventListener("pointermove", (e) => {
  if (!bracketDrag) return;
  const dx = e.clientX - bracketDrag.startX;
  const dy = e.clientY - bracketDrag.startY;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
    bracketDrag.el.scrollLeft = bracketDrag.startLeft - dx;
    // boksen scroller bare horisontalt – vertikalt drar vi selve siden
    window.scrollTo(window.scrollX, bracketDrag.startWinY - dy);
  }
});

document.addEventListener("pointerup", finishBracketDrag);
document.addEventListener("pointercancel", finishBracketDrag);
function finishBracketDrag(e) {
  if (!bracketDrag) return;
  bracketDrag.el.classList.remove("dragging");
  bracketDrag = null;
}

/* Swipe på kampwidgeten – samme følelse som å dra i bracket/grupper.
   Dra til høyre = neste kamp, dra til venstre = resultater (forrige). */
let fxDrag = null;
document.addEventListener("pointerdown", (e) => {
  const sw = e.target.closest('[data-fx="swipe"]');
  if (!sw || e.button !== 0) return;
  if (e.target.closest("[data-act]")) return; // la piltastene jobbe i fred
  fxDrag = { match: sw.querySelector(".fx-match"), startX: e.clientX, startY: e.clientY };
  sw.setPointerCapture?.(e.pointerId);
});
document.addEventListener("pointermove", (e) => {
  if (!fxDrag) return;
  const dx = e.clientX - fxDrag.startX;
  if (fxDrag.match) fxDrag.match.style.transform = `translateX(${Math.max(-80, Math.min(80, dx))}px)`;
});
function finishFxDrag(e) {
  if (!fxDrag) return;
  const dx = (e.clientX || fxDrag.startX) - fxDrag.startX;
  if (fxDrag.match) fxDrag.match.style.transform = "";
  fxDrag = null;
  if (dx > 45) stepFixture(-1);       // dra til høyre → forrige (resultater)
  else if (dx < -45) stepFixture(1);  // dra til venstre → neste kamp (som et bildegalleri)
}
document.addEventListener("pointerup", finishFxDrag);
document.addEventListener("pointercancel", finishFxDrag);

document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  const p = state.pred, a = state.admin;

  if (act === "login") return doLogin($("#login-code").value);
  if (act === "logout") {
    stopPing();
    localStorage.removeItem("vm-code");
    applyTheme(null);
    Object.assign(state, { code: "", role: null, name: "", pred: null, champion: null, view: "login", msg: null, ranking: null });
    return render();
  }
  if (act === "nav-ranking") { state.view = "ranking"; state.openRow = null; loadRanking(); return; }
  if (act === "nav-login") { state.view = "login"; state.msg = null; return render(); }
  if (act === "nav-predict") { state.view = "predict"; return render(); }
  if (act === "nav-admin") { state.view = "admin"; return render(); }
  if (act === "step") { state.step = +el.dataset.i; state.msg = null; return render(); }

  if (act === "move") {
    const { g, i, d } = el.dataset;
    const o = [...p.groups[g]]; const j = +i + +d;
    [o[+i], o[j]] = [o[j], o[+i]];
    p.groups[g] = o;
    p.thirds = p.thirds.filter((t) => o[2] === t || TEAMS[t].g !== g);
    return render();
  }
  if (act === "third") {
    const t = el.dataset.t;
    if (p.thirds.includes(t)) p.thirds = p.thirds.filter((x) => x !== t);
    else if (p.thirds.length < 8) p.thirds.push(t);
    return render();
  }
  if (act === "pick") {
    p.ko[el.dataset.m] = el.dataset.t;
    if (+el.dataset.m === FINAL_ID) applyTheme(el.dataset.t); // live forhåndsvisning av farge
    return render();
  }
  if (act === "save") return savePred(false);
  if (act === "submit") return savePred(true);
  if (act === "rank-open") {
    const i = +el.dataset.i;
    state.openRow = state.openRow === i ? null : i;
    return render();
  }
  if (act === "fx-prev") { stepFixture(-1); return; }
  if (act === "fx-next") { stepFixture(1); return; }
  if (act === "toggle-scorers") { state.showScorers = !state.showScorers; return render(); }
  if (act === "set-channel") {
    const id = el.dataset.id, ch = el.dataset.ch;
    try {
      await api("/admin/channel", "PUT", { matchId: id, channel: ch });
      await loadFixtures();
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    return render();
  }

  /* admin */
  if (act === "admin-tab") { a.tab = el.dataset.k; state.msg = null; return render(); }
  if (act === "export-data") {
    state.busy = true; state.msg = null; render();
    try {
      const data = await api("/admin/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `gamba-tips-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      state.msg = { type: "ok", text: "Tips eksportert ✓" };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "import-data") {
    document.getElementById("import-file")?.click();
    return;
  }
  if (act === "add-player") {
    const name = $("#new-player").value.trim();
    if (!name) return;
    try { await api("/admin/players", "POST", { name }); await loadAdmin(); }
    catch (err) { state.msg = { type: "err", text: err.message }; render(); }
    return;
  }
  if (act === "del-player") {
    if (!confirm("Fjerne denne spilleren og tipset deres?")) return;
    try { await api("/admin/players/" + el.dataset.code, "DELETE"); await loadAdmin(); }
    catch (err) { state.msg = { type: "err", text: err.message }; render(); }
    return;
  }
  if (act === "res-activate") {
    a.results.groups = a.results.groups || {};
    GROUPS.forEach((g) => { if (!a.results.groups[g]) a.results.groups[g] = [...GROUP_TEAMS[g]]; });
    return render();
  }
  if (act === "res-activate-one") {
    a.results.groups = a.results.groups || {};
    if (!a.results.groups[el.dataset.g]) a.results.groups[el.dataset.g] = [...GROUP_TEAMS[el.dataset.g]];
    return render();
  }
  if (act === "res-deactivate-one") {
    const g = el.dataset.g;
    if (!confirm(`Skru av gruppe ${g}? Rekkefølgen du har satt i den glemmes, og gruppen teller ikke poeng før du aktiverer den igjen.`)) return;
    delete a.results.groups[g];
    a.results.thirds = (a.results.thirds || []).filter((t) => TEAMS[t].g !== g);
    return render();
  }
  if (act === "res-move") {
    const { g, i, d } = el.dataset;
    const o = [...a.results.groups[g]]; const j = +i + +d;
    [o[+i], o[j]] = [o[j], o[+i]];
    a.results.groups[g] = o;
    a.results.thirds = (a.results.thirds || []).filter((t) => o[2] === t || TEAMS[t].g !== g);
    render();
    // låst gruppe styres manuelt → lagre rekkefølgen med en gang
    if ((state.meta?.lockedGroups || []).includes(g)) {
      try { await api("/admin/results", "PUT", { results: a.results }); }
      catch (err) { state.msg = { type: "err", text: err.message }; render(); }
    }
    return;
  }
  if (act === "res-third") {
    const t = el.dataset.t, r = a.results;
    r.thirds = r.thirds || [];
    if (r.thirds.includes(t)) r.thirds = r.thirds.filter((x) => x !== t);
    else if (r.thirds.length < 8) r.thirds.push(t);
    return render();
  }
  if (act === "res-stage") {
    const { k, t, max } = el.dataset, s = a.results.stages;
    s[k] = s[k] || [];
    if (s[k].includes(t)) s[k] = s[k].filter((x) => x !== t);
    else if (s[k].length < +max) s[k].push(t);
    return render();
  }
  if (act === "res-bronze") {
    a.results.bronze = a.results.bronze === el.dataset.t ? null : el.dataset.t;
    return render();
  }
  if (act === "save-results") {
    state.busy = true; render();
    try { await api("/admin/results", "PUT", { results: a.results }); state.msg = { type: "ok", text: "Resultater lagret ✓ – poengene er oppdatert." }; }
    catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "save-settings") {
    state.busy = true; render();
    try {
      const r = await api("/admin/settings", "PUT", {
        deadline: a.draftDeadline || state.meta.deadline,
        phase: a.draftPhase || state.meta.phase,
        baselineHour: a.draftBaselineHour != null ? a.draftBaselineHour : state.meta.baselineHour,
      });
      state.meta = { ...state.meta, deadline: r.deadline, phase: r.phase, locked: r.locked, baselineHour: r.baselineHour };
      a.draftBaselineHour = null;
      state.msg = { type: "ok", text: "Innstillinger lagret ✓" };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "sync") {
    state.busy = true; render();
    try {
      const r = await api("/admin/sync", "POST", {});
      state.msg = { type: "ok", text: r.summary.join(" ") };
      await loadAdmin();
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "rebaseline") {
    if (!confirm("Sette nullpunktet til stillingen akkurat nå? Alle piler nullstilles til «uendret».")) return;
    state.busy = true; render();
    try {
      await api("/admin/rebaseline", "POST", {});
      state.msg = { type: "ok", text: "Nullpunkt satt ✓ – bevegelsen er nullstilt." };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "save-notice") {
    const text = ($("#notice-input")?.value ?? a.draftNotice ?? "").trim();
    state.busy = true; render();
    try {
      const r = await api("/admin/notice", "PUT", { notice: text });
      state.meta.notice = r.notice; a.draftNotice = null;
      state.msg = { type: "ok", text: r.notice ? "Melding vises nå på toppen ✓" : "Meldingen er fjernet ✓" };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "clear-notice") {
    state.busy = true; render();
    try {
      const r = await api("/admin/notice", "PUT", { notice: "" });
      state.meta.notice = r.notice; a.draftNotice = "";
      state.msg = { type: "ok", text: "Meldingen er fjernet ✓" };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; return render();
  }
  if (act === "group-lock") {
    const g = el.dataset.g;
    const nowLocked = !((state.meta?.lockedGroups || []).includes(g));
    try {
      if (nowLocked) await api("/admin/results", "PUT", { results: a.results }); // frys nåværende rekkefølge
      const r = await api("/admin/group-lock", "PUT", { group: g, locked: nowLocked });
      state.meta.lockedGroups = r.lockedGroups || [];
      state.msg = { type: "ok", text: nowLocked ? `Gruppe ${g} styres nå manuelt – sync rører den ikke, og endringer lagres automatisk.` : `Gruppe ${g} følger API-et igjen.` };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    return render();
  }
});

document.addEventListener("change", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  if (act === "award-sel") {
    const k = el.dataset.k;
    state.pred.awards[k] = el.value === "__custom" ? " " : el.value;
    render();
  }
  if (act === "set-deadline") state.admin.draftDeadline = new Date(el.value).toISOString();
  if (act === "set-phase") state.admin.draftPhase = el.value;
  if (act === "set-baseline-hour") state.admin.draftBaselineHour = parseInt(el.value, 10);
  if (act === "import-file") {
    const file = el.files && el.files[0];
    if (!file) return;
    state.busy = true; state.msg = null; render();
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await api("/admin/import", "POST", { data });
      await loadAdmin();
      state.msg = { type: "ok", text: "Tips importert ✓" };
    } catch (err) { state.msg = { type: "err", text: err.message }; }
    state.busy = false; el.value = ""; return render();
  }
});

document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  if (el.dataset.act === "award-custom") state.pred.awards[el.dataset.k] = el.value || " ";
  if (el.dataset.act === "set-notice") state.admin.draftNotice = el.value;
  if (el.dataset.act === "res-award") {
    state.admin.results.awards = state.admin.results.awards || {};
    state.admin.results.awards[el.dataset.k] = el.value;
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const el = e.target.closest("[data-enter]");
  if (!el) return;
  if (el.dataset.enter === "login") doLogin(el.value);
  if (el.dataset.enter === "add-player") document.querySelector('[data-act="add-player"]').click();
});

/* ---------------- Oppstart ---------------- */
(async function boot() {
  try {
    state.meta = await api("/meta");
    if (state.code) return doLogin(state.code);
    if (state.meta && state.meta.locked) { state.view = "ranking"; loadRanking(); return; }
  } catch { /* server nede – vis login med feil ved forsøk */ }
  render();
})();

/* Auto-oppdater spillerlisten i adminpanelet hvert 20. sekund,
   men aldri mens admin holder på å skrive inn et navn. */
setInterval(async () => {
  if (state.role !== "admin" || state.view !== "admin" || state.admin.tab !== "spillere") return;
  const inp = document.querySelector("#new-player");
  if (inp && (inp.value || document.activeElement === inp)) return;
  try {
    const pl = await api("/admin/players");
    state.admin.players = pl.players;
    render();
  } catch { /* stille – prøver igjen om 20 sek */ }
}, 20000);

/* Oppdater resultatlista og kampwidgeten jevnlig (hvert 30. sek) mens man ser på
   den – så scorer og poeng tikker inn av seg selv under kampene. Hopper over mens
   man drar i widgeten eller når fanen ligger i bakgrunnen. */
setInterval(async () => {
  if (state.view !== "ranking" || document.visibilityState !== "visible" || fxDrag) return;
  try { state.meta = await api("/meta"); } catch { /* behold forrige */ }
  try { state.ranking = await api("/ranking"); } catch { /* behold forrige */ }
  await loadFixtures();
  await loadScorers();
  if (state.view === "ranking" && !fxDrag) render();
  ensureMatchDetail(currentFixture());
}, 30000);