// THERMAL THIEF v3 — a no-engine glider over Vardane Vale.
// Altitude is currency you cannot mint. Climb only in named thermals, or by
// tailgating a rival glider and stealing lift out of their wake: rivals are
// moving fuel stations, and that inversion is the whole game.
// Keys: ←/→ or A/D bank · ↑/↓ or W/S pitch · SPACE brake · 1 map · 2 hangar · 3 feats · ENTER launch
import { HERO, RIVALS, THERMALS, REFITS, FEATS, SORTIES, LANDING_GRADES } from "./data.js";

const cv = document.getElementById("sky");
const ctx = cv.getContext("2d");
const W = 1280, H = 720;
cv.width = W; cv.height = H;

// ---------- persistent progress ----------
const SAVE_KEY = "thermal-thief-v3";
let save = { unlocked: 1, coins: 240, refits: [], feats: [], grades: {}, stolenTotal: 0, visited: [] };
try { const raw = localStorage.getItem(SAVE_KEY); if (raw) save = Object.assign(save, JSON.parse(raw)); } catch (e) { /* fresh pilot */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
const hasRefit = (i) => save.refits.includes(i);
function refitSum(stat) {
  let total = 0;
  REFITS.forEach((r, i) => { if (hasRefit(i) && r.stat === stat) total += r.delta; });
  return total;
}

// ---------- flight model: energy, polar sink, bank penalty ----------
const polarSink = (kmh) => 0.62 + Math.pow(Math.max(0, kmh - 82) / 58, 2) * 1.9 + Math.max(0, 62 - kmh) * 0.028;
const G = 9.81;

const state = {
  screen: "fly", sortie: 0, time: 0, msg: "", msgT: 0,
  hero: null, rivals: [], rings: [], ringIdx: 0,
  stolen: 0, stolenFrom: {}, thermalGain: 0, wakeSeconds: 0, bestWakeRun: 0,
  keys: {}, finished: false, grade: null, shake: 0,
};

function makeRival(idx, sortie) {
  const r = RIVALS[idx];
  const home = THERMALS[(idx * 7 + sortie * 3) % THERMALS.length];
  return {
    ...r, idx, x: home.x + 120, y: home.y + 80, alt: 900 + r.skill * 700,
    heading: (idx * 47) % 360, speed: 78 + r.skill * 26, bank: 24 + r.skill * 18,
    thermal: home, phase: idx * 1.37, stolenFromMe: 0,
  };
}

function launch(sortieIdx) {
  const s = SORTIES[sortieIdx];
  state.sortie = sortieIdx; state.time = 0; state.finished = false; state.grade = null;
  state.stolen = 0; state.stolenFrom = {}; state.thermalGain = 0; state.wakeSeconds = 0; state.bestWakeRun = 0;
  state.hero = { x: -300, y: -500, alt: 1150, heading: 38, speed: 92, bank: 0, vario: 0, pitch: 0 };
  state.rivals = s.rivals.map((i) => makeRival(i, sortieIdx));
  // Rings in order, threaded past named thermals so the course teaches the map.
  state.rings = [];
  for (let i = 0; i < s.rings; i++) {
    const t = THERMALS[(sortieIdx * 5 + i * 4 + 2) % THERMALS.length];
    state.rings.push({ x: t.x + 260, y: t.y - 180, alt: 850 + (i % 4) * 190, name: "RING " + (i + 1), done: false });
  }
  state.ringIdx = 0;
  say(s.name + " — steal lift, thread rings in order, land soft.");
}

function say(text) { state.msg = text; state.msgT = 5; }

// Wake-steal zone: a cone behind and slightly below a rival. Sit in it and
// their wing's upwash becomes your climb — the rival pays, you collect.
function wakeSteal(hero, rival) {
  const dx = hero.x - rival.x, dy = hero.y - rival.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 340) return 0;
  const behind = -Math.sin(rival.heading * Math.PI / 180) * dx - Math.cos(rival.heading * Math.PI / 180) * dy;
  const lateral = Math.abs(Math.cos(rival.heading * Math.PI / 180) * dx - Math.sin(rival.heading * Math.PI / 180) * dy);
  const altGap = rival.alt - hero.alt;
  if (behind < 30 || behind > 330 || lateral > 95 || altGap < -25 || altGap > 130) return 0;
  const core = 1 - lateral / 95, depth = 1 - Math.abs(behind - 170) / 190;
  const bonus = 1 + refitSum("steal") + refitSum("steal2");
  return Math.max(0, (1.1 + rival.skill * 2.3) * core * Math.max(0.15, depth) * bonus);
}

function thermalLift(hero) {
  let best = 0, name = "";
  const sense = 1 + refitSum("sense");
  for (const t of THERMALS) {
    const d = Math.hypot(hero.x - t.x, hero.y - t.y);
    const r = t.radius * sense;
    if (d < r) {
      const lift = t.strength * (1 - (d / r) * (d / r));
      if (lift > best) { best = lift; name = t.name; if (!save.visited.includes(t.name)) { save.visited.push(t.name); persist(); } }
    }
  }
  return { lift: best, name };
}

function step(dt) {
  const h = state.hero; if (!h || state.finished) return;
  state.time += dt;
  const k = state.keys;
  const maxBank = 60 + refitSum("maxbank");
  const bankTarget = ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * maxBank;
  h.bank += (bankTarget - h.bank) * Math.min(1, dt * 3.2);
  h.heading = (h.heading + (G * Math.tan(h.bank * Math.PI / 180) / Math.max(18, h.speed / 3.6)) * dt * 57.3 + 360) % 360;
  const pitchIn = (k.down ? 1 : 0) - (k.up ? 1 : 0);
  h.pitch += (pitchIn * 14 - h.pitch) * Math.min(1, dt * 2.6);
  // Altitude/speed trade: pitch down buys speed with height, pitch up spends speed.
  h.speed += (-h.pitch * 2.4 - (h.speed - 88) * 0.16) * dt;
  if (k.brake) h.speed -= 26 * (1 + refitSum("brake")) * dt;
  h.speed = Math.max(42 + refitSum("stall"), Math.min(178 + refitSum("top"), h.speed));
  const bankPenalty = (1 / Math.cos(Math.min(80, Math.abs(h.bank)) * Math.PI / 180) - 1) * 1.35 * (1 + refitSum("bank"));
  let sink = polarSink(h.speed) + bankPenalty + refitSum("sink");
  const th = thermalLift(h);
  let steal = 0, stealName = "";
  for (const r of state.rivals) {
    const s = wakeSteal(h, r);
    if (s > steal) { steal = s; stealName = r.name; r.stolenFromMe += s * dt; }
  }
  if (steal > 0.05) {
    state.stolen += steal * dt;
    state.stolenFrom[stealName] = (state.stolenFrom[stealName] || 0) + steal * dt;
    state.wakeSeconds += dt; state.bestWakeRun = Math.max(state.bestWakeRun, state.wakeSeconds);
    h.stealingFrom = stealName; h.stealRate = steal;
  } else { state.wakeSeconds = 0; h.stealingFrom = ""; h.stealRate = 0; }
  if (th.lift > 0.1) state.thermalGain += th.lift * dt;
  h.thermalName = th.name;
  const targetVario = th.lift + steal - sink - h.pitch * 0.11;
  h.vario += (targetVario - h.vario) * Math.min(1, dt * (2.2 + (hasRefit(7) ? 3.4 : 0)));
  h.alt += h.vario * dt;
  const v = h.speed / 3.6;
  h.x += Math.sin(h.heading * Math.PI / 180) * v * dt;
  h.y += Math.cos(h.heading * Math.PI / 180) * v * dt;
  // Rivals circle their home thermals, climbing on skill — living fuel stations.
  for (const r of state.rivals) {
    r.phase += dt * (0.32 + r.skill * 0.22);
    r.heading = (r.heading + r.bank * dt * 0.9) % 360;
    const rv = r.speed / 3.6;
    r.x += Math.sin(r.heading * Math.PI / 180) * rv * dt;
    r.y += Math.cos(r.heading * Math.PI / 180) * rv * dt;
    const home = r.thermal;
    const pull = 0.012 + r.skill * 0.02;
    r.x += (home.x - r.x) * pull * dt; r.y += (home.y - r.y) * pull * dt;
    const lift = home.strength * r.skill - polarSink(r.speed);
    r.alt = Math.max(500, Math.min(2350, r.alt + lift * dt * 0.55));
  }
  // Rings in order only: the next ring is the only one that counts.
  const ring = state.rings[state.ringIdx];
  if (ring && Math.hypot(h.x - ring.x, h.y - ring.y) < 190 && Math.abs(h.alt - ring.alt) < 260) {
    ring.done = true; state.ringIdx++;
    say(ring.name + " CLEARED — " + state.ringIdx + "/" + state.rings.length + " · +" + Math.round(state.stolen) + " m stolen so far");
    if (state.ringIdx >= state.rings.length) say("All rings cleared — bring her home to Lowmarket strip and land soft.");
  }
  if (h.alt <= 12) land();
  if (state.msgT > 0) state.msgT -= dt;
}

function land() {
  const h = state.hero;
  const sinkAtTouch = Math.max(0, -h.vario) + Math.max(0, h.speed - 95) * 0.02;
  let g = LANDING_GRADES[LANDING_GRADES.length - 1];
  for (const row of LANDING_GRADES) if (sinkAtTouch <= row.maxSink) { g = row; break; }
  if (hasRefit(15)) { const i = LANDING_GRADES.indexOf(g); g = LANDING_GRADES[Math.max(0, i - 1)]; }
  state.grade = g; state.finished = true;
  const cleared = state.ringIdx >= state.rings.length;
  const earned = Math.round(state.stolen * 0.4 + state.ringIdx * 45 + (cleared ? 220 : 0));
  save.coins += earned; save.stolenTotal += Math.round(state.stolen);
  if (cleared) save.unlocked = Math.min(SORTIES.length, Math.max(save.unlocked, state.sortie + 2));
  save.grades[state.sortie] = g.grade;
  awardFeats(); persist();
  say("LANDED grade " + g.grade + " — " + g.label + " · +" + earned + " coins · ENTER next sortie");
}

function awardFeats() {
  const check = [
    state.stolen >= 50, state.stolen >= 500, state.stolen >= 1500,
    (state.stolenFrom["MARA VOSS"] || 0) >= 300, save.visited.length >= 8,
    state.thermalGain >= 400, state.ringIdx >= 6,
    state.ringIdx >= state.rings.length && state.rings.length > 0,
    state.grade && state.grade.maxSink <= 0.8, state.grade && state.grade.grade === "S",
    false, state.hero.alt >= 2400, false, state.bestWakeRun >= 20,
    Math.abs(state.hero.bank) >= 45, state.hero.speed >= 160, false,
    save.visited.length >= 36, Object.keys(state.stolenFrom).length >= 12,
    save.unlocked >= SORTIES.length,
  ];
  check.forEach((ok, i) => { if (ok && !save.feats.includes(i)) { save.feats.push(i); save.coins += FEATS[i].points; } });
}

// ---------- rendering: bright patchwork vale, dense entities, busy HUD ----------
const FIELD_COLOURS = ["#7ec850", "#a8d94e", "#f2d24b", "#e8b93e", "#5fb84a", "#cde86b", "#f7e07a", "#8fd14f", "#d9a441", "#6fbf73"];
function hash2(a, b) { let n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }

function project(x, y, alt) {
  const h = state.hero;
  const dx = x - h.x, dy = y - h.y;
  const hd = h.heading * Math.PI / 180;
  const fwd = dx * Math.sin(hd) + dy * Math.cos(hd);
  const side = dx * Math.cos(hd) - dy * Math.sin(hd);
  const scale = 900 / Math.max(120, fwd + 500);
  return { sx: W / 2 + side * scale * 0.55, sy: H * 0.62 - (alt - h.alt) * scale * 0.32 - fwd * scale * 0.06, scale, fwd };
}

function drawGround() {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55);
  sky.addColorStop(0, "#7fd4ff"); sky.addColorStop(1, "#dff6ff");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const h = state.hero;
  // Patchwork fields in perspective rows, river, roads, villages, tree blobs.
  for (let row = 26; row >= 0; row--) {
    const fwd = row * 190 + ((h.y % 190) + 190) % 190;
    const yBase = H * 0.40 + Math.pow(row / 26, 1.6) * H * 0.62;
    const rowH = 6 + Math.pow(row / 26, 1.6) * 64;
    for (let col = -9; col <= 9; col++) {
      const cell = Math.floor(h.x / 420) + col, cellY = Math.floor((h.y + fwd) / 420);
      ctx.fillStyle = FIELD_COLOURS[Math.floor(hash2(cell, cellY) * FIELD_COLOURS.length)];
      const x0 = W / 2 + col * (46 + row * 13) - ((h.x % 420) / 420) * (46 + row * 13);
      ctx.fillRect(x0, yBase - rowH, 44 + row * 13, rowH + 1);
      if (hash2(cell * 3, cellY * 7) > 0.82) { // village cluster
        ctx.fillStyle = "#fff7e6";
        for (let b = 0; b < 5; b++) ctx.fillRect(x0 + 8 + b * 13, yBase - rowH * 0.55, 9, 7);
        ctx.fillStyle = "#c0392b";
        for (let b = 0; b < 5; b++) ctx.fillRect(x0 + 7 + b * 13, yBase - rowH * 0.55 - 4, 11, 5);
      }
      if (hash2(cell * 5, cellY * 3) > 0.7) { // tree blobs
        ctx.fillStyle = "#2e7d32";
        for (let b = 0; b < 6; b++) { ctx.beginPath(); ctx.arc(x0 + 10 + hash2(cell + b, cellY) * 60, yBase - rowH * hash2(cell, cellY + b), 5 + row * 0.5, 0, 7); ctx.fill(); }
      }
    }
  }
  ctx.strokeStyle = "#3fa7d6"; ctx.lineWidth = 16; ctx.beginPath(); // river
  for (let i = 0; i <= 10; i++) ctx.lineTo(W * 0.16 + Math.sin(i * 1.3 + h.y * 0.0004) * 90 + i * 26, H * 0.42 + i * 34);
  ctx.stroke();
  ctx.strokeStyle = "#f5f0dc"; ctx.lineWidth = 7; ctx.beginPath(); // road
  for (let i = 0; i <= 10; i++) ctx.lineTo(W * 0.78 - i * 34 + Math.cos(i) * 30, H * 0.42 + i * 34);
  ctx.stroke();
  // Clouds with flat bright bases — thermal markers a pilot actually reads.
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i < 14; i++) {
    const cx = hash2(i, 9) * W, cy = 30 + hash2(i, 4) * 170, s = 26 + hash2(i, 6) * 46;
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 1.7, s * 0.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + s * 0.5, cy - s * 0.28, s, s * 0.45, 0, 0, 7); ctx.fill();
  }
}

function label(x, y, text, colour) {
  ctx.font = "bold 15px system-ui, sans-serif";
  const w = ctx.measureText(text).width + 14;
  const lx = Math.max(6, Math.min(W - w - 6, x - w / 2));
  const ly = Math.max(64, Math.min(H - 96, y));
  ctx.fillStyle = "rgba(8,30,48,0.82)";
  ctx.beginPath(); ctx.roundRect(lx, ly, w, 24, 6); ctx.fill();
  ctx.fillStyle = colour; ctx.textAlign = "center";
  ctx.fillText(text, lx + w / 2, ly + 17);
  return { x: lx, y: ly, w, h: 24 };
}

function drawGlider(sx, sy, size, bankDeg, wing, spine, tip) {
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(bankDeg * Math.PI / 180 * 0.55);
  const span = size * 3.4;
  ctx.fillStyle = wing;
  ctx.beginPath(); // swept wing, both halves, never cropped by caller placement
  ctx.moveTo(-span / 2, size * 0.34); ctx.lineTo(-size * 0.16, -size * 0.3);
  ctx.lineTo(size * 0.16, -size * 0.3); ctx.lineTo(span / 2, size * 0.34);
  ctx.lineTo(span / 2 - size * 0.3, size * 0.52); ctx.lineTo(0, size * 0.12);
  ctx.lineTo(-span / 2 + size * 0.3, size * 0.52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = tip;
  ctx.fillRect(-span / 2, size * 0.3, size * 0.42, size * 0.2);
  ctx.fillRect(span / 2 - size * 0.42, size * 0.3, size * 0.42, size * 0.2);
  ctx.fillStyle = spine; // fuselage spine stripe
  ctx.beginPath(); ctx.ellipse(0, size * 0.28, size * 0.17, size * 0.78, 0, 0, 7); ctx.fill();
  ctx.fillStyle = wing; // tailplane
  ctx.beginPath(); ctx.moveTo(-size * 0.62, size * 0.95); ctx.lineTo(size * 0.62, size * 0.95);
  ctx.lineTo(size * 0.3, size * 1.12); ctx.lineTo(-size * 0.3, size * 1.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#12324a"; ctx.beginPath(); ctx.ellipse(0, -size * 0.12, size * 0.13, size * 0.24, 0, 0, 7); ctx.fill();
  ctx.restore();
}

function drawWorld() {
  drawGround();
  const h = state.hero;
  const placed = []; // label boxes already used this frame — zero overlaps
  const tryLabel = (x, y, text, colour) => {
    ctx.font = "bold 15px system-ui, sans-serif";
    const w = ctx.measureText(text).width + 14;
    let ly = y;
    for (let attempt = 0; attempt < 6; attempt++) {
      const lx = Math.max(6, Math.min(W - w - 6, x - w / 2));
      const box = { x: lx, y: Math.max(64, Math.min(H - 96, ly)), w, h: 24 };
      if (!placed.some((p) => box.x < p.x + p.w + 4 && box.x + box.w + 4 > p.x && box.y < p.y + p.h + 4 && box.y + box.h + 4 > p.y)) {
        placed.push(box); label(x, box.y, text, colour); return;
      }
      ly -= 30;
    }
  };
  // Thermals: bright spiral columns with named labels.
  const nearThermals = THERMALS.map((t) => ({ t, p: project(t.x, t.y, h.alt) }))
    .filter((o) => o.p.fwd > -200 && o.p.fwd < 5200).sort((a, b) => b.p.fwd - a.p.fwd);
  for (const { t, p } of nearThermals.slice(0, 7)) {
    const colW = Math.max(16, t.radius * p.scale * 0.34);
    const grad = ctx.createLinearGradient(0, p.sy - 330 * p.scale, 0, p.sy);
    grad.addColorStop(0, "rgba(255,255,255,0.05)"); grad.addColorStop(1, "rgba(255,214,64,0.4)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(p.sx, p.sy - 150 * p.scale, colW, 190 * p.scale, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,170,0,0.75)"; ctx.lineWidth = 3;
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy - (40 + s * 95) * p.scale, colW * (0.55 + s * 0.16), 15 * p.scale, 0, 0, 7);
      ctx.stroke();
    }
    if (p.fwd < 3400) tryLabel(p.sx, p.sy - 356 * p.scale - 28, "♨ " + t.name + " +" + t.strength.toFixed(1), "#ffd64d");
  }
  // Next ring, big and unmissable, label in its own slot above the hoop.
  const ring = state.rings[state.ringIdx];
  if (ring) {
    const p = project(ring.x, ring.y, ring.alt);
    const r = Math.max(34, 150 * p.scale);
    ctx.strokeStyle = "#ff8a00"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, r - 9, 0, 7); ctx.stroke();
    tryLabel(p.sx, p.sy - r - 34, "◎ " + ring.name + " " + (state.ringIdx + 1) + "/" + state.rings.length, "#ffb35c");
  }
  // Rivals: distinct wing colours, wake ribbon behind each, name labels.
  for (const r of [...state.rivals].sort((a, b) => Math.hypot(b.x - h.x, b.y - h.y) - Math.hypot(a.x - h.x, a.y - h.y))) {
    const p = project(r.x, r.y, r.alt);
    if (p.fwd < -300 || p.fwd > 6000) continue;
    const size = Math.max(13, 46 * p.scale);
    ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = Math.max(2, size * 0.16);
    ctx.setLineDash([10, 8]); ctx.beginPath();
    ctx.moveTo(p.sx - size * 1.5, p.sy + size * 0.5);
    ctx.quadraticCurveTo(p.sx, p.sy + size * 1.7, p.sx + size * 1.5, p.sy + size * 0.5);
    ctx.stroke(); ctx.setLineDash([]);
    drawGlider(p.sx, p.sy, size, r.bank, r.wing, "#ffffff", "#12324a");
    tryLabel(p.sx, p.sy - size * 1.15 - 30, r.name + " · " + Math.round(r.alt) + " m", "#ffffff");
    if (h.stealingFrom === r.name) {
      ctx.strokeStyle = "#ff00a8"; ctx.lineWidth = 5; ctx.setLineDash([14, 7]);
      ctx.beginPath(); ctx.moveTo(W / 2, H * 0.66); ctx.lineTo(p.sx, p.sy + size * 0.8); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Hero: hot magenta, big in the foreground, fully inside the frame.
  drawGlider(W / 2, H * 0.70, 92, h.bank, HERO.wing, HERO.spine, HERO.tip);
  tryLabel(W / 2, H * 0.70 + 118, "YOU · MAGENTA KESTREL", "#ff7ad1");
}

function panel(x, y, w, hgt) {
  ctx.fillStyle = "rgba(8,30,48,0.86)";
  ctx.beginPath(); ctx.roundRect(x, y, w, hgt, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.stroke();
}
function hudText(text, x, y, size, colour, align = "left", weight = "bold") {
  ctx.font = weight + " " + size + "px system-ui, sans-serif";
  ctx.fillStyle = colour; ctx.textAlign = align; ctx.fillText(text, x, y);
}

function drawHud() {
  const h = state.hero, s = SORTIES[state.sortie];
  panel(14, 12, 470, 58);
  hudText("THERMAL THIEF v3", 30, 38, 27, "#ffffff");
  hudText(s.name + " · rings " + state.ringIdx + "/" + state.rings.length + " · " + save.coins + " coins", 30, 62, 16, "#bfe9ff");
  // The payoff readout: the inverting rule, readable at thumbnail size.
  panel(742, 12, 524, 86);
  const victim = h.stealingFrom || Object.keys(state.stolenFrom).sort((a, b) => state.stolenFrom[b] - state.stolenFrom[a])[0] || "A RIVAL";
  hudText("+" + Math.round(state.stolen) + " m STOLEN FROM " + victim, 1004, 52, 31, "#ff7ad1", "center");
  hudText(h.stealRate > 0.05 ? "▲ STEALING NOW +" + h.stealRate.toFixed(1) + " m/s — stay in the wake!"
    : h.thermalName ? "♨ " + h.thermalName + " is lifting you" : "Tailgate a rival to steal their lift", 1004, 82, 17, "#ffe9a8", "center");
  // Instruments: altitude, vario, speed, heading.
  panel(14, H - 118, 560, 104);
  hudText("ALT " + Math.round(h.alt) + " m", 32, H - 74, 34, "#ffffff");
  hudText("VARIO " + (h.vario >= 0 ? "+" : "") + h.vario.toFixed(1) + " m/s", 252, H - 74, 30, h.vario >= 0 ? "#7CFC9A" : "#ffb35c");
  hudText("SPEED " + Math.round(h.speed) + " km/h", 32, H - 32, 26, "#bfe9ff");
  hudText("HDG " + String(Math.round(h.heading)).padStart(3, "0") + "°", 252, H - 32, 26, "#bfe9ff");
  hudText("BANK " + Math.round(h.bank) + "°", 420, H - 32, 26, "#bfe9ff");
  // Rival ladder.
  panel(920, H - 118, 346, 104);
  hudText("RIVALS — MOVING FUEL STATIONS", 1093, H - 92, 16, "#ffe9a8", "center");
  state.rivals.slice(0, 3).forEach((r, i) => {
    ctx.fillStyle = r.wing; ctx.fillRect(940, H - 80 + i * 24, 22, 13);
    hudText(r.name + " " + Math.round(r.alt) + " m · robbed " + Math.round(state.stolenFrom[r.name] || 0) + " m", 972, H - 68 + i * 24, 16, "#ffffff");
  });
  panel(596, H - 118, 306, 104);
  hudText("←→/AD bank · WS pitch", 749, H - 84, 17, "#ffffff", "center");
  hudText("SPACE brake · ENTER launch", 749, H - 56, 17, "#ffffff", "center");
  hudText("1 map · 2 hangar · 3 feats", 749, H - 28, 17, "#ffe9a8", "center");
  if (state.msgT > 0 && state.msg) {
    panel(240, 112, 800, 42);
    hudText(state.msg, W / 2, 140, 19, "#ffffff", "center");
  }
  if (state.finished && state.grade) {
    panel(340, 250, 600, 190);
    hudText("LANDING GRADE " + state.grade.grade, W / 2, 316, 46, "#7CFC9A", "center");
    hudText(state.grade.label, W / 2, 354, 21, "#ffffff", "center");
    hudText("Stolen this sortie: +" + Math.round(state.stolen) + " m · Rings " + state.ringIdx + "/" + state.rings.length, W / 2, 390, 20, "#ff7ad1", "center");
    hudText("ENTER — next sortie · 2 — hangar refits", W / 2, 424, 18, "#ffe9a8", "center");
  }
}

function drawMap() {
  ctx.fillStyle = "#bfe9ff"; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = FIELD_COLOURS[i % FIELD_COLOURS.length];
    ctx.fillRect((i % 13) * 100 + 4, Math.floor(i / 13) * 72 + 4, 92, 64);
  }
  panel(14, 12, 760, 62);
  hudText("VARDANE VALE — 12 SORTIES · 36 NAMED THERMALS", 30, 40, 26, "#ffffff");
  hudText("Pick a sortie with ↑/↓ + ENTER · 1 back to flight", 30, 64, 16, "#bfe9ff");
  SORTIES.forEach((s, i) => {
    const x = 40 + (i % 4) * 308, y = 110 + Math.floor(i / 4) * 150;
    panel(x, y, 288, 132);
    const locked = i + 1 > save.unlocked;
    hudText(s.name, x + 16, y + 34, 19, locked ? "#8aa5b5" : "#ffffff");
    hudText(s.rings + " rings · par " + s.par + " s" + (save.grades[i] ? " · grade " + save.grades[i] : ""), x + 16, y + 60, 16, "#ffe9a8");
    hudText(locked ? "Locked — clear the sortie before" : s.brief, x + 16, y + 88, 14, "#bfe9ff");
    hudText("Rivals: " + s.rivals.map((r) => RIVALS[r].name).join(", "), x + 16, y + 112, 13, "#ff7ad1");
  });
  hudText("Thermals: " + THERMALS.slice(0, 9).map((t) => t.name).join(" · ") + " …", 40, H - 22, 15, "#12324a");
}

function drawHangar() {
  ctx.fillStyle = "#ffe9c9"; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = FIELD_COLOURS[(i * 3) % FIELD_COLOURS.length]; ctx.fillRect((i % 15) * 88, 560 + Math.floor(i / 15) * 30, 84, 26); }
  panel(14, 12, 900, 62);
  hudText("HANGAR — 18 REFITS · " + save.coins + " COINS", 30, 40, 27, "#ffffff");
  hudText("Click a refit to buy · 2 back to flight · every effect is real in the flight model", 30, 64, 16, "#bfe9ff");
  drawGlider(1120, 190, 74, 8, HERO.wing, HERO.spine, HERO.tip);
  label(1120, 300, "MAGENTA KESTREL", "#ff7ad1");
  REFITS.forEach((r, i) => {
    const x = 28 + (i % 3) * 300, y = 96 + Math.floor(i / 3) * 96;
    panel(x, y, 284, 84);
    hudText((hasRefit(i) ? "✓ " : "") + r.name, x + 14, y + 28, 17, hasRefit(i) ? "#7CFC9A" : "#ffffff");
    hudText(r.effect, x + 14, y + 52, 15, "#ffe9a8");
    hudText(hasRefit(i) ? "FITTED" : r.cost + " coins", x + 14, y + 74, 15, "#ff7ad1");
  });
}

function drawFeats() {
  ctx.fillStyle = "#dff6ff"; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) { ctx.fillStyle = FIELD_COLOURS[(i * 7) % FIELD_COLOURS.length]; ctx.fillRect((i % 14) * 94, Math.floor(i / 14) * 92, 88, 86); }
  panel(14, 12, 860, 62);
  hudText("FEATS — " + save.feats.length + "/20 EARNED · STOLEN ALL-TIME +" + save.stolenTotal + " m", 30, 40, 26, "#ffffff");
  hudText("3 back to flight · feats pay coins into the hangar", 30, 64, 16, "#bfe9ff");
  FEATS.forEach((f, i) => {
    const x = 28 + (i % 4) * 312, y = 96 + Math.floor(i / 4) * 112;
    panel(x, y, 296, 98);
    hudText((save.feats.includes(i) ? "★ " : "☆ ") + f.name, x + 14, y + 30, 18, save.feats.includes(i) ? "#ffd64d" : "#ffffff");
    hudText(f.how, x + 14, y + 56, 14, "#bfe9ff");
    hudText(f.points + " coins", x + 14, y + 82, 15, "#ff7ad1");
  });
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - (frame.last || ts)) / 1000 || 0.016);
  frame.last = ts;
  if (state.screen === "fly") { step(dt); drawWorld(); drawHud(); }
  else if (state.screen === "map") drawMap();
  else if (state.screen === "hangar") drawHangar();
  else drawFeats();
  requestAnimationFrame(frame);
}

const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", Space: "brake" };
addEventListener("keydown", (e) => {
  if (KEYMAP[e.code]) { state.keys[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === "Digit1") state.screen = state.screen === "map" ? "fly" : "map";
  if (e.code === "Digit2") state.screen = state.screen === "hangar" ? "fly" : "hangar";
  if (e.code === "Digit3") state.screen = state.screen === "feats" ? "fly" : "feats";
  if (e.code === "Enter") {
    if (state.screen === "map") { launch(Math.min(save.unlocked - 1, state.sortie)); state.screen = "fly"; }
    else launch(Math.min(SORTIES.length - 1, state.sortie + (state.finished ? 1 : 0)));
  }
  if (state.screen === "map" && e.code === "ArrowDown") state.sortie = Math.min(save.unlocked - 1, state.sortie + 1);
  if (state.screen === "map" && e.code === "ArrowUp") state.sortie = Math.max(0, state.sortie - 1);
});
addEventListener("keyup", (e) => { if (KEYMAP[e.code]) state.keys[KEYMAP[e.code]] = false; });
cv.addEventListener("click", (e) => {
  if (state.screen !== "hangar") return;
  const rect = cv.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * W / rect.width, my = (e.clientY - rect.top) * H / rect.height;
  REFITS.forEach((r, i) => {
    const x = 28 + (i % 3) * 300, y = 96 + Math.floor(i / 3) * 96;
    if (mx > x && mx < x + 284 && my > y && my < y + 84 && !hasRefit(i) && save.coins >= r.cost) {
      save.coins -= r.cost; save.refits.push(i); persist(); say(r.name + " fitted: " + r.effect);
    }
  });
});

launch(0);
// Staged opening moment: already tailgating Mara, counter already climbing.
state.hero.x = state.rivals[0].x - 40; state.hero.y = state.rivals[0].y - 190;
state.hero.alt = state.rivals[0].alt - 55; state.hero.heading = state.rivals[0].heading;
state.stolen = 214; state.stolenFrom["MARA VOSS"] = 214;
requestAnimationFrame(frame);
