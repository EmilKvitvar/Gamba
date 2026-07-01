/* ============================================================
   VM-TIPPET 2026 — server
   Node.js + Express. Data lagres i en JSON-fil (DATA_DIR/db.json).
   Start:  npm install && npm start
   Miljøvariabler:
     PORT                  (standard 3000)
     DATA_DIR              (standard ./data — sett til /data på Render-disk)
     ADMIN_CODE            (valgfri — ellers genereres en og printes i loggen)
     FOOTBALL_DATA_TOKEN   (valgfri — API-nøkkel fra football-data.org for auto-sync)
   ============================================================ */

const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const BACKUP_FILE = path.join(DATA_DIR, "db.backup.json");
const LEGACY_DB_FILE = path.join(__dirname, "data", "db.json");

/* ---------------- Turneringsdata (offisielt, FIFA kamp 73–104) ---------------- */
const GROUPS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
const GROUP_TEAMS = {
  A: ["mex", "rsa", "kor", "cze"], B: ["can", "bih", "qat", "sui"],
  C: ["bra", "mar", "hai", "sco"], D: ["usa", "par", "aus", "tur"],
  E: ["ger", "cuw", "civ", "ecu"], F: ["ned", "jpn", "swe", "tun"],
  G: ["bel", "egy", "irn", "nzl"], H: ["esp", "cpv", "ksa", "uru"],
  I: ["fra", "sen", "irq", "nor"], J: ["arg", "alg", "aut", "jor"],
  K: ["por", "cod", "uzb", "col"], L: ["eng", "cro", "gha", "pan"],
};
const TEAM_GROUP = {};
GROUPS.forEach((g) => GROUP_TEAMS[g].forEach((t) => (TEAM_GROUP[t] = g)));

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

const PTS = { exactPos: 2, top2: 1, third: 1, r16: 2, qf: 4, sf: 6, fin: 8, win: 10, bronze: 4, award: 5 };
const STAGES = [
  { key: "r16", pts: PTS.r16 }, { key: "qf", pts: PTS.qf }, { key: "sf", pts: PTS.sf },
  { key: "fin", pts: PTS.fin }, { key: "win", pts: PTS.win },
];
const AWARD_KEYS = ["ts", "gg", "mvp", "ung"];

/* ---------------- Database (enkel JSON-fil) ---------------- */
let db = null;
function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
function writeJsonFile(filePath, data) {
  const tempPath = filePath + ".tmp";
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2));
  fs.renameSync(tempPath, filePath);
}
function applyEnvAdminCode(envAdminCode) {
  if (!envAdminCode || !db || !db.meta) return;
  if (db.meta.adminCode !== envAdminCode) {
    db.meta.adminCode = envAdminCode;
    saveDb();
    console.log("Admin-kode oppdatert fra miljøvariabel: " + envAdminCode);
  }
}
function loadDb() {
  ensureDataDir();
  const envAdminCode = (process.env.ADMIN_CODE || "").toUpperCase().trim();
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    } catch (err) {
      console.warn("Kunne ikke lese hoveddatabase; bruker backup i stedet.", err.message);
      if (fs.existsSync(BACKUP_FILE)) db = JSON.parse(fs.readFileSync(BACKUP_FILE, "utf8"));
      else throw err;
    }
    if (!db.meta) db.meta = {};
    applyEnvAdminCode(envAdminCode);
    return;
  }
  if (fs.existsSync(BACKUP_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(BACKUP_FILE, "utf8"));
      writeJsonFile(DB_FILE, db);
      console.log("Gjenopprettet database fra backup.");
      applyEnvAdminCode(envAdminCode);
      return;
    } catch (err) {
      console.warn("Kunne ikke gjenopprette fra backup.", err.message);
    }
  }
  if (fs.existsSync(LEGACY_DB_FILE) && !fs.existsSync(DB_FILE)) {
    try {
      const legacy = JSON.parse(fs.readFileSync(LEGACY_DB_FILE, "utf8"));
      writeJsonFile(DB_FILE, legacy);
      writeJsonFile(BACKUP_FILE, legacy);
      db = legacy;
      console.log("Migrerte eksisterende lokal database til den nye lagringsstien.");
      applyEnvAdminCode(envAdminCode);
      return;
    } catch (err) {
      console.warn("Kunne ikke migrere gammel database.", err.message);
    }
  }
  const adminCode = envAdminCode || genCode().toUpperCase();
  db = {
    meta: {
      adminCode,
      deadline: "2026-06-11T07:00:00.000Z", // 09:00 norsk tid
      phase: "auto", // auto | predict | live
      notice: "", // kunngjøring som vises som rød boks på toppen for alle
      lockedGroups: [], // grupper admin styrer manuelt – sync hopper over disse
      rankSnapshot: null, // nullpunkt for bevegelse på resultatlista («siden i går»)
      rankBaselineHour: 16, // norsk time da nullpunktet får rulle (lat rulling ved neste resultat)
      channelOverrides: {}, // matchId -> "NRK"/"TV2" (overstyrer den automatiske kanalen)
      results: { groups: null, thirds: [], stages: { r16: [], qf: [], sf: [], fin: [], win: [] }, bronze: null, awards: {} },
    },
    players: [],
    preds: {},
  };
  saveDb();
  console.log("==============================================");
  console.log("  Ny liga opprettet! Admin-kode: " + adminCode);
  console.log("==============================================");
}
function saveDb() {
  ensureDataDir();
  const data = JSON.stringify(db, null, 2);
  fs.writeFileSync(BACKUP_FILE, data);
  writeJsonFile(DB_FILE, db);
  dailyBackup(data);
}
/* Skriver én datert kopi per dag (db.YYYY-MM-DD.json) og beholder de siste 7.
   NB: hvis serveren kjører uten en varig disk, forsvinner også disse ved redeploy –
   ta derfor en manuell «Eksporter tips» innimellom som ekstra sikkerhet. */
let lastBackupDay = null;
function dailyBackup(data) {
  const day = new Date().toISOString().slice(0, 10);
  if (day === lastBackupDay) return;
  try {
    const dir = path.join(DATA_DIR, "backups");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `db.${day}.json`), data);
    lastBackupDay = day;
    // behold kun de 7 nyeste
    const files = fs.readdirSync(dir).filter((f) => f.startsWith("db.") && f.endsWith(".json")).sort();
    while (files.length > 7) fs.unlinkSync(path.join(dir, files.shift()));
  } catch (e) { /* backup er «best effort» – ikke stopp lagring om det feiler */ }
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function genCode() {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return s;
}
const norm = (s) => (s || "").trim().toLowerCase();

/* ---------------- Sluttspill-logikk ---------------- */
function assignThirds(chosen) {
  const slots = R32.filter((m) => m.b.t === "3").map((m) => ({
    id: m.id,
    opts: chosen.filter((c) => m.b.gs.includes(TEAM_GROUP[c])),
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
    const pk = ko[m.id];
    win[m.id] = pk && (pk === a || pk === b) ? pk : null;
  });
  [R16, QF, SF].forEach((round) =>
    round.forEach((m) => {
      const a = win[m.a] || null, b = win[m.b] || null;
      part[m.id] = [a, b];
      const pk = ko[m.id];
      win[m.id] = pk && (pk === a || pk === b) ? pk : null;
    })
  );
  // Finale (104): vinnerne av 101 og 102. Bronse (103): taperne.
  const fa = win[101] || null, fb = win[102] || null;
  part[FINAL_ID] = [fa, fb];
  const fpk = ko[FINAL_ID];
  win[FINAL_ID] = fpk && (fpk === fa || fpk === fb) ? fpk : null;
  const loser = (mid) => (part[mid] && win[mid] ? part[mid].find((t) => t && t !== win[mid]) || null : null);
  const ba = loser(101), bb = loser(102);
  part[BRONZE_ID] = [ba, bb];
  const bpk = ko[BRONZE_ID];
  win[BRONZE_ID] = bpk && (bpk === ba || bpk === bb) ? bpk : null;

  const stage = {
    r16: R32.map((m) => win[m.id]).filter(Boolean),
    qf: R16.map((m) => win[m.id]).filter(Boolean),
    sf: QF.map((m) => win[m.id]).filter(Boolean),
    fin: SF.map((m) => win[m.id]).filter(Boolean),
    win: win[FINAL_ID] ? [win[FINAL_ID]] : [],
    bronze: win[BRONZE_ID] ? [win[BRONZE_ID]] : [],
  };
  return { part, win, stage };
}

function scorePred(pred, results) {
  const br = { gruppe: 0, tredje: 0, slutt: 0, priser: 0 };
  // detaljert nedbryting: poeng + antall riktige per kategori
  const det = {
    gruppe: { pts: 0, hits: 0, top2: 0 }, // hits = riktige plasseringer, top2 = videre på feil plass (1p)
    tredje: { pts: 0, hits: 0 },
    r16: { pts: 0, hits: 0 },
    qf: { pts: 0, hits: 0 },
    sf: { pts: 0, hits: 0 },
    fin: { pts: 0, hits: 0 },
    win: { pts: 0, hits: 0 },
    bronze: { pts: 0, hits: 0 },
    priser: { pts: 0, hits: 0 },
  };
  if (!pred) return { total: 0, br, det };
  const res = results || {};
  if (res.groups) {
    GROUPS.forEach((g) => {
      const act = res.groups[g], p = pred.groups && pred.groups[g];
      if (!act || !p) return;
      p.forEach((t, i) => {
        if (act[i] === t) { det.gruppe.pts += PTS.exactPos; det.gruppe.hits += 1; }
        else if (i < 2 && act.slice(0, 2).includes(t)) { det.gruppe.pts += PTS.top2; det.gruppe.top2 += 1; }
      });
    });
  }
  if (Array.isArray(res.thirds)) {
    (pred.thirds || []).forEach((t) => {
      if (res.thirds.includes(t)) { det.tredje.pts += PTS.third; det.tredje.hits += 1; }
    });
  }
  const { stage } = resolveBracket(pred);
  if (res.stages) {
    STAGES.forEach((s) => {
      const act = res.stages[s.key] || [];
      (stage[s.key] || []).forEach((t) => {
        if (act.includes(t)) { det[s.key].pts += s.pts; det[s.key].hits += 1; }
      });
    });
  }
  if (res.bronze && stage.bronze[0] === res.bronze) { det.bronze.pts += PTS.bronze; det.bronze.hits = 1; }
  if (res.awards) {
    AWARD_KEYS.forEach((k) => {
      const mine = norm(pred.awards && pred.awards[k]);
      const fact = norm(res.awards[k]);
      if (mine && fact && mine === fact) { det.priser.pts += PTS.award; det.priser.hits += 1; }
    });
  }
  br.gruppe = det.gruppe.pts;
  br.tredje = det.tredje.pts;
  br.slutt = det.r16.pts + det.qf.pts + det.sf.pts + det.fin.pts + det.win.pts + det.bronze.pts;
  br.priser = det.priser.pts;
  return { total: br.gruppe + br.tredje + br.slutt + br.priser, br, det };
}

/* ---------------- Hjelpere ---------------- */
function isLocked() {
  const m = db.meta;
  if (m.phase === "live") return true;
  if (m.phase === "predict") return false;
  return Date.now() > new Date(m.deadline).getTime();
}
function publicMeta() {
  return { deadline: db.meta.deadline, phase: db.meta.phase, locked: isLocked(), notice: db.meta.notice || "", lockedGroups: db.meta.lockedGroups || [], baselineHour: baselineHour() };
}

/* ---------------- Express ---------------- */
const app = express();
app.use(express.json({ limit: "200kb" }));
app.use(express.static(path.join(__dirname, "public")));

function getRole(req) {
  const code = (req.headers["x-code"] || "").toUpperCase().trim();
  if (!code) return null;
  if (code === db.meta.adminCode) return { role: "admin", code, name: "Admin" };
  const p = db.players.find((x) => x.code === code);
  return p ? { role: "player", code, name: p.name } : null;
}
const lastSeen = {}; // kode -> tidspunkt for siste aktivitet (kun i minne, nullstilles ved omstart)
function requireAuth(req, res, next) {
  const s = getRole(req);
  if (!s) return res.status(401).json({ error: "Ugyldig kode." });
  req.session = s;
  if (s.role === "player") lastSeen[s.code] = Date.now();
  next();
}
function requireAdmin(req, res, next) {
  if (req.session.role !== "admin") return res.status(403).json({ error: "Krever admin." });
  next();
}
function normalizeImportedData(payload) {
  const players = Array.isArray(payload && payload.players) ? payload.players : [];
  const preds = payload && payload.preds && typeof payload.preds === "object" ? payload.preds : {};
  const seen = new Set();
  const normalizedPlayers = [];
  players.forEach((entry) => {
    const name = String(entry && entry.name || "").trim().slice(0, 30);
    let code = String(entry && entry.code || "").toUpperCase().trim();
    if (!name || !code) return;
    if (code === db.meta.adminCode || seen.has(code)) return;
    seen.add(code);
    normalizedPlayers.push({ name, code });
  });
  const normalizedPreds = {};
  normalizedPlayers.forEach((player) => {
    const pred = preds[player.code];
    if (pred && typeof pred === "object") normalizedPreds[player.code] = { ...pred, name: pred.name || player.name };
  });
  return { players: normalizedPlayers, preds: normalizedPreds };
}

app.get("/api/meta", (req, res) => res.json(publicMeta()));

app.post("/api/login", (req, res) => {
  const code = ((req.body && req.body.code) || "").toUpperCase().trim();
  if (code === db.meta.adminCode) return res.json({ role: "admin", name: "Admin", ...publicMeta() });
  const p = db.players.find((x) => x.code === code);
  if (!p) return res.status(401).json({ error: "Fant ingen spiller med den koden." });
  const pred = db.preds[code];
  const champion = (pred && pred.ko && pred.ko[FINAL_ID]) || null;
  res.json({ role: "player", name: p.name, champion, ...publicMeta() });
});

app.get("/api/prediction", requireAuth, (req, res) => {
  res.json({ pred: db.preds[req.session.code] || null, ...publicMeta() });
});

app.put("/api/prediction", requireAuth, (req, res) => {
  if (req.session.role !== "player") return res.status(403).json({ error: "Bare spillere kan tippe." });
  if (isLocked()) return res.status(423).json({ error: "Fristen er ute – tippingen er låst." });
  const p = req.body && req.body.pred;
  if (!p || typeof p !== "object") return res.status(400).json({ error: "Mangler tips." });
  // grunnleggende validering
  const groups = {};
  for (const g of GROUPS) {
    const o = p.groups && p.groups[g];
    if (!Array.isArray(o) || o.length !== 4 || [...o].sort().join() !== [...GROUP_TEAMS[g]].sort().join())
      return res.status(400).json({ error: "Ugyldig grupperekkefølge i gruppe " + g });
    groups[g] = o;
  }
  const thirds = Array.isArray(p.thirds) ? p.thirds.slice(0, 8).filter((t) => TEAM_GROUP[t]) : [];
  const ko = {};
  if (p.ko && typeof p.ko === "object")
    for (const [k, v] of Object.entries(p.ko)) if (TEAM_GROUP[v]) ko[k] = v;
  const awards = {};
  AWARD_KEYS.forEach((k) => (awards[k] = String((p.awards && p.awards[k]) || "").slice(0, 60)));
  db.preds[req.session.code] = {
    name: req.session.name, groups, thirds, ko, awards,
    submittedAt: p.submit ? Date.now() : (db.preds[req.session.code] || {}).submittedAt || null,
    updatedAt: Date.now(),
  };
  saveDb();
  res.json({ ok: true, pred: db.preds[req.session.code] });
});

/* ---------------- Bevegelse på resultatlista («siden i går») ----------------
   Pilene regnes fra DELT rang (antall spillere med strengt flere poeng + 1), så
   like-poengede deler rangtall – manuell omstokking gir derfor aldri falsk
   bevegelse. Nullpunktet «rulles» ikke på et fast klokkeslett: etter rulletimen
   (norsk tid, standard 16:00) blir det LOV å rulle, men selve byttet skjer først
   ved neste ekte kampresultat som faktisk endrer poeng – pilene blir derfor
   stående til da. Manuelle korreksjoner absorberes (se absorbIntoBaseline) og
   teller verken som bevegelse eller utløser en rulling. Lagres i meta.rankSnapshot
   (overlever deploy så lenge db.json ligger på en varig disk). */
const todayStr = () => new Date().toISOString().slice(0, 10);

function baselineHour() {
  const h = parseInt(db.meta.rankBaselineHour, 10);
  return Number.isFinite(h) && h >= 0 && h <= 23 ? h : 16;
}
// Dato + time i norsk tid (håndterer sommer-/vintertid automatisk).
function osloNow() {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  });
  const p = {};
  for (const part of fmt.formatToParts(new Date())) p[part.type] = part.value;
  return { date: `${p.year}-${p.month}-${p.day}`, hour: parseInt(p.hour, 10) };
}
// Hvilken «periode» nullpunktet hører til: dagens dato hvis vi har passert
// rulletimen, ellers gårsdagens (perioden startet ved gårsdagens rulletime).
function currentBaselinePeriod() {
  const { date, hour } = osloNow();
  if (hour >= baselineHour()) return date;
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function currentPoints() {
  const pts = {};
  for (const p of db.players) pts[p.code] = scorePred(db.preds[p.code] || null, db.meta.results).total;
  return pts;
}
function ranksFromPoints(points) {
  const vals = Object.values(points);
  const rank = {};
  for (const code in points) rank[code] = 1 + vals.filter((v) => v > points[code]).length;
  return rank;
}
function pointsChanged(a, b) {
  for (const k in a) if ((a[k] || 0) !== (b[k] || 0)) return true;
  for (const k in b) if (!(k in a)) return true;
  return false;
}
// Seeder et nullpunkt første gang det mangler helt (rull skjer via maybeRollBaseline).
function ensureRankBaseline(points) {
  if (!db.meta.rankSnapshot) {
    db.meta.rankSnapshot = { period: currentBaselinePeriod(), points: { ...points } };
    saveDb();
  }
}
// Lat rulling: hvis vi ikke alt har rullet for inneværende periode, fryses
// stillingen RETT FØR endringen som nytt nullpunkt. Kalles fra runSync.
function maybeRollBaseline(pointsBefore) {
  const period = currentBaselinePeriod();
  const snap = db.meta.rankSnapshot;
  if (!snap || snap.period !== period) {
    db.meta.rankSnapshot = { period, points: { ...pointsBefore } };
  }
}
// Kjør en endring som IKKE skal telle som bevegelse (manuell korreksjon):
// flytt nullpunktet med samme differanse, så pilene ikke blinker av rettingen.
function absorbIntoBaseline(mutate) {
  const snap = db.meta.rankSnapshot;
  if (!snap || !snap.points) return mutate();
  const before = currentPoints();
  mutate();
  const after = currentPoints();
  for (const code in after) {
    const delta = (after[code] || 0) - (before[code] || 0);
    if (delta) snap.points[code] = (snap.points[code] || 0) + delta;
  }
}

app.get("/api/ranking", (req, res) => {
  const s = getRole(req);
  const locked = isLocked();
  // Etter fristen er resultatlisten offentlig – før fristen kreves innlogging
  if (!s && !locked) return res.status(401).json({ error: "Ugyldig kode." });
  if (s && s.role === "player") lastSeen[s.code] = Date.now();
  const showPicks = locked || (s && s.role === "admin");
  const playerCount = db.players.length;
  const pot = playerCount * 100;
  const payouts = {
    playerCount,
    pot,
    first: Math.round(pot * 0.7),
    second: Math.round(pot * 0.2),
    third: Math.round(pot * 0.1),
  };
  const scoreByCode = {};
  for (const p of db.players) scoreByCode[p.code] = scorePred(db.preds[p.code] || null, db.meta.results);
  const curPts = {};
  for (const c in scoreByCode) curPts[c] = scoreByCode[c].total;
  ensureRankBaseline(curPts);
  const curRank = ranksFromPoints(curPts);
  const baseRank = ranksFromPoints((db.meta.rankSnapshot && db.meta.rankSnapshot.points) || {});
  const rows = db.players.map((p) => {
    const pred = db.preds[p.code] || null;
    const sc = scoreByCode[p.code];
    const inBase = Object.prototype.hasOwnProperty.call(baseRank, p.code);
    return {
      name: p.name,
      total: sc.total,
      br: sc.br,
      det: sc.det,
      submitted: !!(pred && pred.submittedAt),
      move: inBase ? baseRank[p.code] - curRank[p.code] : null, // + opp, − ned, 0 uendret, null = ny i dag
      picks: showPicks ? pred : undefined,
    };
  });
  rows.sort((a, b) => b.total - a.total);
  res.json({ locked, showPicks, rows, results: db.meta.results, payouts });
});

/* ---- Admin ---- */
app.get("/api/admin/export", requireAuth, requireAdmin, (req, res) => {
  res.json({
    exportedAt: new Date().toISOString(),
    players: db.players.map((p) => ({ ...p })),
    preds: db.preds,
  });
});
app.post("/api/admin/import", requireAuth, requireAdmin, (req, res) => {
  const payload = req.body && req.body.data;
  if (!payload || typeof payload !== "object") return res.status(400).json({ error: "Mangler importdata." });
  const imported = normalizeImportedData(payload);
  if (!imported.players.length) return res.status(400).json({ error: "Fant ingen spillere i importfilen." });
  db.players = imported.players;
  db.preds = imported.preds;
  saveDb();
  res.json({ ok: true, imported: imported.players.length });
});
/* Lite «hjerteslag» fra klienten så admin kan se hvem som er inne */
app.post("/api/ping", requireAuth, (req, res) => res.json({ ok: true }));

app.get("/api/admin/players", requireAuth, requireAdmin, (req, res) => {
  const now = Date.now();
  res.json({
    players: db.players.map((p) => {
      const pred = db.preds[p.code];
      const seen = lastSeen[p.code] || null;
      return {
        ...p,
        submitted: !!(pred && pred.submittedAt),
        online: !!seen && now - seen < 60000, // aktiv siste minutt
        lastSeen: seen,
        updatedAt: (pred && pred.updatedAt) || null,
      };
    }),
  });
});
app.post("/api/admin/players", requireAuth, requireAdmin, (req, res) => {
  const name = String((req.body && req.body.name) || "").trim().slice(0, 30);
  if (!name) return res.status(400).json({ error: "Navn mangler." });
  let code = genCode();
  while (db.players.some((p) => p.code === code) || code === db.meta.adminCode) code = genCode();
  db.players.push({ name, code });
  saveDb();
  res.json({ name, code });
});
app.delete("/api/admin/players/:code", requireAuth, requireAdmin, (req, res) => {
  const code = req.params.code.toUpperCase();
  db.players = db.players.filter((p) => p.code !== code);
  delete db.preds[code];
  saveDb();
  res.json({ ok: true });
});
app.put("/api/admin/results", requireAuth, requireAdmin, (req, res) => {
  const r = req.body && req.body.results;
  if (!r) return res.status(400).json({ error: "Mangler resultater." });
  absorbIntoBaseline(() => { db.meta.results = r; });
  saveDb();
  res.json({ ok: true });
});
app.put("/api/admin/settings", requireAuth, requireAdmin, (req, res) => {
  const { deadline, phase, baselineHour } = req.body || {};
  if (deadline) db.meta.deadline = new Date(deadline).toISOString();
  if (["auto", "predict", "live"].includes(phase)) db.meta.phase = phase;
  if (baselineHour != null) {
    const h = parseInt(baselineHour, 10);
    if (Number.isFinite(h) && h >= 0 && h <= 23) db.meta.rankBaselineHour = h;
  }
  saveDb();
  res.json({ ok: true, ...publicMeta() });
});

/* Kunngjøring som vises som rød boks på toppen for alle. Tom tekst = fjern. */
app.put("/api/admin/notice", requireAuth, requireAdmin, (req, res) => {
  const notice = String((req.body && req.body.notice) || "").trim().slice(0, 280);
  db.meta.notice = notice;
  saveDb();
  res.json({ ok: true, ...publicMeta() });
});

/* Lås/lås opp en gruppe for manuell styring. Låste grupper hoppes over av sync. */
app.put("/api/admin/group-lock", requireAuth, requireAdmin, (req, res) => {
  const g = String((req.body && req.body.group) || "").toUpperCase();
  if (!GROUPS.includes(g)) return res.status(400).json({ error: "Ukjent gruppe." });
  const locked = req.body && req.body.locked;
  const set = new Set(db.meta.lockedGroups || []);
  if (locked) set.add(g); else set.delete(g);
  db.meta.lockedGroups = [...set];
  saveDb();
  res.json({ ok: true, ...publicMeta() });
});

/* Nullstill bevegelsen på resultatlista: sett nullpunktet til stillingen nå. */
app.post("/api/admin/rebaseline", requireAuth, requireAdmin, (req, res) => {
  db.meta.rankSnapshot = { period: currentBaselinePeriod(), points: currentPoints() };
  saveDb();
  res.json({ ok: true });
});

/* Overstyr TV-kanal for én kamp. Tom/"auto" = tilbake til automatisk. */
app.put("/api/admin/channel", requireAuth, requireAdmin, (req, res) => {
  const id = String((req.body && req.body.matchId) || "").replace(/[^0-9]/g, "");
  const ch = String((req.body && req.body.channel) || "").toUpperCase();
  if (!id) return res.status(400).json({ error: "Mangler kamp-id." });
  db.meta.channelOverrides = db.meta.channelOverrides || {};
  if (ch === "NRK" || ch === "TV2") db.meta.channelOverrides[id] = ch;
  else delete db.meta.channelOverrides[id];
  saveDb();
  res.json({ ok: true });
});

/* ============================================================
   Integrasjon mot football-data.org
   Gratis nøkkel: https://www.football-data.org/  →  sett FOOTBALL_DATA_TOKEN.
   - /api/fixtures        : offentlig kampliste (kommende/live/ferdig) til widgeten
   - /api/admin/sync      : manuell henting av resultater (admin)
   - autoTick()           : automatisk periodisk henting når det er kamper
   All henting fra football-data caches i minnet så vi ikke bryter rategrensen
   (gratis: ~10 kall/min). Klientene snakker bare med VÅR server, aldri direkte
   med football-data – derfor ligger heller ikke API-nøkkelen i nettleseren.
   ============================================================ */
const FD_BASE = "https://api.football-data.org/v4/competitions/WC";
const FD_V4 = "https://api.football-data.org/v4";
const FD_STAGE = {
  LAST_32: "r32", ROUND_OF_32: "r32",
  LAST_16: "r16", ROUND_OF_16: "r16",
  QUARTER_FINALS: "qf", SEMI_FINALS: "sf",
  THIRD_PLACE: "bronze", FINAL: "final",
};
const fdToken = () => process.env.FOOTBALL_DATA_TOKEN;

async function fdGet(p) {
  const r = await fetch(FD_BASE + p, { headers: { "X-Auth-Token": fdToken() } });
  if (!r.ok) throw new Error("football-data svarte " + r.status);
  return r.json();
}
async function fdGetV4(p) {
  const r = await fetch(FD_V4 + p, { headers: { "X-Auth-Token": fdToken() } });
  if (!r.ok) throw new Error("football-data svarte " + r.status);
  return r.json();
}
/* Oversetter et football-data-lagobjekt til vår interne lag-id (FIFA-trigram) */
function tlaToId(team) {
  const tla = (team && team.tla ? team.tla : "").toLowerCase();
  if (TEAM_GROUP[tla]) return tla;
  const name = norm(team && team.name);
  return Object.keys(TEAM_GROUP).find((id) => name.includes(id)) || null;
}

/* ---- Cache (i minnet) ---- */
const fdCache = { matches: null, matchesAt: 0, standings: null, standingsAt: 0, scorers: null, scorersAt: 0 };
const FD_MIN_GAP = 20000;          // aldri to kall tettere enn 20 sek
const FD_TTL_LIVE = 30000;         // 30 sek mens en kamp pågår
const FD_TTL_IDLE = 300000;        // 5 min ellers
const FD_TTL_STANDINGS = 120000;   // tabeller endrer seg sjeldnere

const hasLive = (matches) =>
  (matches || []).some((m) => m.status === "IN_PLAY" || m.status === "PAUSED");

async function getMatches(force) {
  const age = Date.now() - fdCache.matchesAt;
  if (fdCache.matches && !force) {
    const ttl = hasLive(fdCache.matches) ? FD_TTL_LIVE : FD_TTL_IDLE;
    if (age < ttl) return fdCache.matches;
  }
  if (fdCache.matches && age < FD_MIN_GAP) return fdCache.matches; // hard ratevern
  const data = await fdGet("/matches");
  fdCache.matches = data.matches || [];
  fdCache.matchesAt = Date.now();
  return fdCache.matches;
}
async function getStandings(force) {
  const age = Date.now() - fdCache.standingsAt;
  if (fdCache.standings && !force && age < FD_TTL_STANDINGS) return fdCache.standings;
  const data = await fdGet("/standings");
  fdCache.standings = data.standings || [];
  fdCache.standingsAt = Date.now();
  return fdCache.standings;
}
async function getScorers(force) {
  const age = Date.now() - fdCache.scorersAt;
  if (fdCache.scorers && !force && age < 300000) return fdCache.scorers; // 5 min cache
  const data = await fdGet("/scorers?limit=20");
  fdCache.scorers = data.scorers || [];
  fdCache.scorersAt = Date.now();
  return fdCache.scorers;
}

/* ---- Normalisering til widgeten ---- */
function fxTeam(t) {
  if (!t) return { id: null, name: "?", tla: "", crest: null };
  return {
    id: tlaToId(t),
    name: t.shortName || t.name || t.tla || "?",
    tla: t.tla || "",
    crest: t.crest || null,
  };
}
/* ---- TV-kanal (NRK/TV2) per kamp ----
   Gruppespillet er fast fordelt (kilde: publisert VM-program). Sluttspillet følger
   et mønster per runde. Admin kan overstyre enkeltkamper (db.meta.channelOverrides).
   NB: ved samtidige sluttspillkamper kan den ene flyttes til TV2 Sport 1 – da må
   admin evt. rette kanalen manuelt. */
const MATCH_CHANNEL = { "mex-rsa": "TV2", "cze-kor": "NRK", "bih-can": "NRK", "par-usa": "TV2", "qat-sui": "NRK", "bra-mar": "TV2", "hai-sco": "TV2", "aus-tur": "TV2", "cuw-ger": "NRK", "jpn-ned": "TV2", "civ-ecu": "TV2", "swe-tun": "TV2", "cpv-esp": "TV2", "bel-egy": "NRK", "ksa-uru": "NRK", "irn-nzl": "NRK", "fra-sen": "TV2", "irq-nor": "TV2", "alg-arg": "NRK", "aut-jor": "NRK", "cod-por": "NRK", "cro-eng": "TV2", "gha-pan": "TV2", "col-uzb": "TV2", "cze-rsa": "NRK", "bih-sui": "TV2", "can-qat": "TV2", "kor-mex": "TV2", "aus-usa": "NRK", "mar-sco": "NRK", "bra-hai": "NRK", "par-tur": "NRK", "ned-swe": "NRK", "civ-ger": "TV2", "cuw-ecu": "TV2", "jpn-tun": "NRK", "esp-ksa": "NRK", "bel-irn": "TV2", "cpv-uru": "TV2", "egy-nzl": "TV2", "arg-aut": "TV2", "fra-irq": "NRK", "nor-sen": "NRK", "alg-jor": "TV2", "eng-gha": "NRK", "por-uzb": "TV2", "cro-pan": "NRK", "cod-col": "TV2", "can-sui": "NRK", "bih-qat": "NRK", "bra-sco": "NRK", "hai-mar": "NRK", "cze-mex": "TV2", "kor-rsa": "TV2", "civ-cuw": "TV2", "ecu-ger": "TV2", "ned-tun": "TV2", "jpn-swe": "TV2", "tur-usa": "NRK", "aus-par": "NRK", "fra-nor": "NRK", "irq-sen": "NRK", "col-por": "NRK", "cod-uzb": "NRK", "cpv-ksa": "NRK", "esp-uru": "NRK", "egy-irn": "TV2", "bel-nzl": "TV2", "eng-pan": "TV2", "cro-gha": "TV2", "alg-aut": "NRK", "arg-jor": "NRK" };
const STAGE_CHANNEL = { LAST_32: "TV2", ROUND_OF_32: "TV2", LAST_16: "NRK", ROUND_OF_16: "NRK", QUARTER_FINALS: "TV2", SEMI_FINALS: "TV2", THIRD_PLACE: "NRK", FINAL: "NRK" };
function autoChannel(m) {
  if (m.stage === "GROUP_STAGE") {
    const h = tlaToId(m.homeTeam), a = tlaToId(m.awayTeam);
    if (h && a) return MATCH_CHANNEL[[h, a].sort().join("-")] || null;
    return null;
  }
  return STAGE_CHANNEL[m.stage] || null;
}

function normalizeFixtures(matches) {
  return (matches || [])
    .map((m) => ({
      id: m.id,
      utcDate: m.utcDate,
      status: m.status,
      minute: (m.minute != null ? m.minute : null),
      injuryTime: (m.injuryTime != null ? m.injuryTime : null),
      stage: m.stage,
      group: (m.group || "").replace("GROUP_", "") || null,
      matchday: m.matchday || null,
      home: fxTeam(m.homeTeam),
      away: fxTeam(m.awayTeam),
      channel: autoChannel(m),
      score: {
        home: (m.score && m.score.fullTime && m.score.fullTime.home != null) ? m.score.fullTime.home : null,
        away: (m.score && m.score.fullTime && m.score.fullTime.away != null) ? m.score.fullTime.away : null,
      },
    }))
    .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate));
}
/* Hvilken kamp skal vises først:
   1) en kamp som pågår, 2) en kamp der avspark er passert men ikke ferdig
   (football-data henger ofte etter med live-status), 3) en helt nylig ferdigspilt
   (vis sluttresultatet en stund), 4) neste kommende, 5) siste ferdigspilte. */
function featuredIndex(list) {
  const now = Date.now();
  const t = (m) => new Date(m.utcDate).getTime();
  const over = ["FINISHED", "POSTPONED", "SUSPENDED", "CANCELLED"];

  let i = list.findIndex((m) => m.status === "IN_PLAY" || m.status === "PAUSED");
  if (i >= 0) return i;

  // avspark passert, ikke ferdig, innen 3,5 t → antagelig i gang akkurat nå
  i = list.findIndex((m) => !over.includes(m.status) && t(m) <= now && now - t(m) < 3.5 * 3600000);
  if (i >= 0) return i;

  // nylig ferdig (avspark innen siste 2,5 t) → la sluttresultatet henge litt
  for (let j = list.length - 1; j >= 0; j--) {
    if (list[j].status === "FINISHED" && now - t(list[j]) < 2.5 * 3600000) return j;
  }

  // neste kommende
  i = list.findIndex((m) => (m.status === "SCHEDULED" || m.status === "TIMED") && t(m) >= now);
  if (i >= 0) return i;

  // ellers siste ferdigspilte
  for (let j = list.length - 1; j >= 0; j--) if (list[j].status === "FINISHED") return j;
  return 0;
}

/* Regner ut gruppetabellen ut fra kampene – inkludert kamper som PÅGÅR, slik at
   en live-ledelse vises i tabellen med en gang (tabellen er da foreløpig og kan
   endre seg helt til kampen er ferdig). Brukes når den offisielle /standings-
   tabellen mangler – API-et gir alltid kampene, så da bygger vi tabellen selv. */
function computeGroupTables(matches) {
  const out = {};
  GROUPS.forEach((g) => {
    const teams = GROUP_TEAMS[g];
    const stat = {};
    teams.forEach((t) => (stat[t] = { pts: 0, gd: 0, gf: 0 }));
    const groupMatches = []; // for innbyrdes oppgjør
    let counted = 0;
    (matches || []).forEach((m) => {
      if (m.stage !== "GROUP_STAGE") return;
      const inProgress = m.status === "IN_PLAY" || m.status === "PAUSED";
      if (m.status !== "FINISHED" && !inProgress) return;
      const h = tlaToId(m.homeTeam), a = tlaToId(m.awayTeam);
      if (!stat[h] || !stat[a]) return; // tilhører ikke denne gruppen
      const ft = (m.score && m.score.fullTime) ? m.score.fullTime : {};
      // live-kamp uten registrert mål ennå teller som 0–0
      const hs = ft.home != null ? ft.home : (inProgress ? 0 : null);
      const as = ft.away != null ? ft.away : (inProgress ? 0 : null);
      if (hs == null || as == null) return;
      counted++;
      groupMatches.push({ h, a, hs, as });
      stat[h].gf += hs; stat[a].gf += as;
      stat[h].gd += hs - as; stat[a].gd += as - hs;
      if (hs > as) stat[h].pts += 3; else if (as > hs) stat[a].pts += 3;
      else { stat[h].pts += 1; stat[a].pts += 1; }
    });
    if (!counted) return; // ingen kamper i gang/spilt → ikke aktiver gruppen ennå
    // innbyrdes oppgjør (brukes når poeng/målforskjell/mål er likt).
    // NB: kan ikke skille lag som står helt likt uten å ha møtt hverandre –
    // der bruker FIFA fair play (kort), som ikke finnes i gratis-API-et.
    const h2h = (x, y) => {
      let r = 0;
      groupMatches.forEach((m) => {
        if (m.h === x && m.a === y) r = m.hs > m.as ? -1 : m.as > m.hs ? 1 : r;
        else if (m.h === y && m.a === x) r = m.hs > m.as ? 1 : m.as > m.hs ? -1 : r;
      });
      return r;
    };
    out[g] = teams.slice().sort((x, y) =>
      stat[y].pts - stat[x].pts || stat[y].gd - stat[x].gd || stat[y].gf - stat[x].gf ||
      h2h(x, y) || teams.indexOf(x) - teams.indexOf(y)
    );
  });
  return out;
}

/* ---- Resultatlogikk (brukes av både manuell og automatisk sync) ---- */
function applyResults(matches, standings) {
  const summary = [];
  const r = db.meta.results;

  // 1) Gruppetabeller — offisiell /standings hvis tilgjengelig, ellers regnet ut fra kampene
  const groups = r.groups || {};
  const fromStandings = {};
  (standings || []).forEach((s) => {
    const g = (s.group || "").replace("GROUP_", "");
    if (!GROUPS.includes(g) || !s.table) return;
    const order = s.table
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((row) => tlaToId(row.team))
      .filter(Boolean);
    if (order.length === 4) fromStandings[g] = order;
  });
  const fromMatches = computeGroupTables(matches);
  const locked = db.meta.lockedGroups || [];
  let mapped = 0, off = 0;
  GROUPS.forEach((g) => {
    if (locked.includes(g)) { if (groups[g]) mapped++; return; } // styres manuelt – ikke rør
    const order = fromStandings[g] || fromMatches[g];
    if (order && order.length === 4) { groups[g] = order; mapped++; if (fromStandings[g]) off++; }
  });
  if (mapped) {
    r.groups = groups;
    const src = off === mapped ? "offisiell tabell" : off ? `${off} offisiell, ${mapped - off} utregnet` : "utregnet fra kampene";
    summary.push(`Gruppetabeller oppdatert (${mapped}/12 – ${src}).`);
  }

  // 2) Sluttspillkamper
  const finished = (matches || []).filter((m) => m.status === "FINISHED" && FD_STAGE[m.stage]);
  const winners = { r32: [], r16: [], qf: [], sf: [], bronze: [], final: [] };
  const r32teams = new Set();
  finished.forEach((m) => {
    const stage = FD_STAGE[m.stage];
    const home = tlaToId(m.homeTeam), away = tlaToId(m.awayTeam);
    if (stage === "r32") { if (home) r32teams.add(home); if (away) r32teams.add(away); }
    const w = m.score && m.score.winner === "HOME_TEAM" ? home : m.score && m.score.winner === "AWAY_TEAM" ? away : null;
    if (w) winners[stage].push(w);
  });
  if (r32teams.size && r.groups) {
    const top2 = new Set(GROUPS.flatMap((g) => (r.groups[g] || []).slice(0, 2)));
    const thirds = [...r32teams].filter((t) => !top2.has(t));
    // Ikke overskriv manuelt valgte treere: fyll bare ut automatisk når lista er tom.
    if (thirds.length && !(Array.isArray(r.thirds) && r.thirds.length)) {
      r.thirds = thirds; summary.push(`Treere videre: ${thirds.length}.`);
    }
  }
  if (winners.r32.length) { r.stages.r16 = winners.r32; summary.push(`Til åttedelsfinale: ${winners.r32.length}.`); }
  if (winners.r16.length) { r.stages.qf = winners.r16; summary.push(`Til kvartfinale: ${winners.r16.length}.`); }
  if (winners.qf.length) { r.stages.sf = winners.qf; summary.push(`Til semifinale: ${winners.qf.length}.`); }
  if (winners.sf.length) { r.stages.fin = winners.sf; summary.push(`Til finale: ${winners.sf.length}.`); }
  if (winners.final.length) { r.stages.win = winners.final; summary.push("Verdensmester registrert! 🏆"); }
  if (winners.bronze.length) { r.bronze = winners.bronze[0]; summary.push("Bronsevinner registrert."); }
  return summary;
}

async function runSync(force) {
  if (!fdToken()) throw new Error("FOOTBALL_DATA_TOKEN er ikke satt på serveren.");
  const matches = await getMatches(force);
  // Standings er ekstra – mangler den på gratisnivået, regner vi tabellen fra kampene
  let standings = [];
  try { standings = await getStandings(force); } catch (e) { /* hopp over, bruk kampene */ }
  const before = currentPoints();
  const summary = applyResults(matches, standings);
  if (pointsChanged(before, currentPoints())) maybeRollBaseline(before);
  saveDb();
  return summary;
}

/* ---- Endepunkter ---- */
// Offentlig: brukes av kampwidgeten øverst på resultatlista
app.get("/api/fixtures", async (req, res) => {
  if (!fdToken()) return res.json({ ok: false, reason: "no-token", matches: [] });
  try {
    const matches = await getMatches(false);
    const list = normalizeFixtures(matches);
    const ov = db.meta.channelOverrides || {};
    list.forEach((f) => { if (ov[f.id]) { f.channel = ov[f.id]; f.channelOverride = true; } });
    res.json({ ok: true, matches: list, featured: featuredIndex(list), fetchedAt: fdCache.matchesAt });
  } catch (e) {
    if (fdCache.matches) {
      const list = normalizeFixtures(fdCache.matches);
      return res.json({ ok: true, stale: true, matches: list, featured: featuredIndex(list), fetchedAt: fdCache.matchesAt });
    }
    res.json({ ok: false, reason: "error", error: e.message, matches: [] });
  }
});

// Offentlig: toppscorerliste for VM (gratis hos football-data)
app.get("/api/scorers", async (req, res) => {
  if (!fdToken()) return res.json({ ok: false, reason: "no-token", scorers: [] });
  try {
    const raw = await getScorers(false);
    const scorers = raw.map((s) => ({
      name: (s.player && s.player.name) || "?",
      team: tlaToId(s.team),
      teamName: (s.team && (s.team.tla || s.team.shortName || s.team.name)) || "",
      goals: s.goals != null ? s.goals : 0,
      penalties: s.penalties != null ? s.penalties : null,
      assists: s.assists != null ? s.assists : null,
    })).filter((s) => s.goals > 0);
    res.json({ ok: true, scorers, fetchedAt: fdCache.scorersAt });
  } catch (e) {
    if (fdCache.scorers) {
      const scorers = fdCache.scorers.map((s) => ({
        name: (s.player && s.player.name) || "?", team: tlaToId(s.team),
        teamName: (s.team && (s.team.tla || s.team.shortName || s.team.name)) || "",
        goals: s.goals || 0, penalties: s.penalties ?? null, assists: s.assists ?? null,
      })).filter((s) => s.goals > 0);
      return res.json({ ok: true, stale: true, scorers, fetchedAt: fdCache.scorersAt });
    }
    res.json({ ok: false, reason: "error", error: e.message, scorers: [] });
  }
});

// Admin: manuell henting (henter ferskt, uavhengig av cache)
app.post("/api/admin/sync", requireAuth, requireAdmin, async (req, res) => {
  if (!fdToken()) return res.status(400).json({ error: "FOOTBALL_DATA_TOKEN er ikke satt på serveren." });
  try {
    const summary = await runSync(true);
    res.json({ ok: true, summary: summary.length ? summary : ["Ingen nye resultater å hente ennå."] });
  } catch (e) {
    res.status(502).json({ error: "Sync feilet: " + e.message });
  }
});

/* ---- Kampdetaljer (målscorere + minutt) for én kamp ----
   Offentlig, brukes av widgeten. Caches per kamp-id. NB: målscorerlister krever
   ofte et betalt nivå hos football-data – da kommer `goals` tom, og widgeten
   viser bare stilling og minutt. */
const SCORE_TYPE = { OWN: "selvmål", PENALTY: "straffe" };
const matchDetailCache = {}; // id -> { at, data }
async function getMatchDetail(id) {
  const c = matchDetailCache[id];
  if (c) {
    const live = c.data && (c.data.status === "IN_PLAY" || c.data.status === "PAUSED");
    const ttl = live ? 30000 : 600000;
    if (Date.now() - c.at < ttl) return c.data;
  }
  const data = await fdGetV4("/matches/" + id);
  matchDetailCache[id] = { at: Date.now(), data };
  return data;
}
app.get("/api/match/:id", async (req, res) => {
  if (!fdToken()) return res.json({ ok: false, reason: "no-token" });
  const id = String(req.params.id).replace(/[^0-9]/g, "");
  if (!id) return res.json({ ok: false, reason: "bad-id" });
  try {
    const m = await getMatchDetail(id);
    const goals = (m.goals || []).map((g) => ({
      minute: g.minute != null ? g.minute : null,
      injuryTime: g.injuryTime != null ? g.injuryTime : null,
      team: tlaToId(g.team),
      scorer: (g.scorer && g.scorer.name) || "",
      type: SCORE_TYPE[g.type] || null,
    }));
    res.json({
      ok: true,
      id: +id,
      status: m.status,
      minute: m.minute != null ? m.minute : null,
      score: {
        home: (m.score && m.score.fullTime && m.score.fullTime.home != null) ? m.score.fullTime.home : null,
        away: (m.score && m.score.fullTime && m.score.fullTime.away != null) ? m.score.fullTime.away : null,
      },
      goals,
    });
  } catch (e) {
    res.json({ ok: false, reason: "error", error: e.message });
  }
});

/* ---- Automatisk periodisk henting ----
   Sjekker hvert minutt. Når en kamp pågår synkes resultatene ofte (hvert ~90 sek),
   ellers en sjelden gang (hver halvtime) som sikkerhetsnett. Gjør ingenting uten token. */
let lastAutoSync = 0;
async function autoTick() {
  if (!fdToken()) return;
  try {
    const matches = await getMatches(false); // oppdaterer cachen etter TTL
    const live = hasLive(matches);
    const due = Date.now() - lastAutoSync > (live ? 90000 : 1800000);
    if (due) { await runSync(false); lastAutoSync = Date.now(); }
  } catch (e) { /* stille – prøver igjen neste minutt */ }
}
setInterval(autoTick, 60000);
if (fdToken()) getMatches(false).catch(() => { }); // varm opp cachen ved oppstart

loadDb();
app.listen(PORT, () => console.log(`VM-tippet kjører på http://localhost:${PORT}`));