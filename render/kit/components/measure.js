// kit component group 'measure': dialScale, clockRing, bars, calendar, slider. Loaded by core.js; shared helpers come from K.
const { createCanvas } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K, env) => {
const { FPS, IMG, MAP } = env, FR = 1 / FPS;
const { spr, pop, DRAW, stroked, label, sun, scale } = K;
function dialScale(ctx, cx, top, w, lt, t0, value, { kg = 1000 } = {}) { // platform + dial; needle settles just under the 1 kg mark
  const p = prog(lt, t0, t0 + DRAW), f = pop(lt, t0 + DRAW) || 1;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stroked(ctx, () => { ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx + w / 2, top); }, w, p, { lw: 12, col: C.ink });
  stroked(ctx, () => { ctx.moveTo(cx, top); ctx.lineTo(cx, top + 32); }, 32, p, { lw: 10, col: C.ink });
  const r = 74, dy = top + 32 + r + 6;
  ctx.translate(cx, dy); ctx.scale(f, f);
  stroked(ctx, () => ctx.arc(0, 0, r, Math.PI * 0.75, Math.PI * 2.25 - 1e-4), r * Math.PI * 1.5, p, { lw: 10, col: C.ink });
  if (lt > t0 + DRAW) {
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5, big = i === 10; ctx.strokeStyle = big ? C.ember : C.ink; ctx.lineWidth = big ? 7 : 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8)); ctx.lineTo(Math.cos(a) * (r - (big ? 30 : 20)), Math.sin(a) * (r - (big ? 30 : 20))); ctx.stroke(); }
    font(ctx, 26, 'bold'); ctx.fillStyle = C.ember; ctx.textAlign = 'center'; ctx.fillText('1 kg', Math.cos(Math.PI * 2.25) * (r + 34), Math.sin(Math.PI * 2.25) * (r + 34) + 6); ctx.textAlign = 'left';
    const target = value / kg, sw = spr(lt - t0 - DRAW, 9, 0.35), frac = clamp(target * Math.min(1.25, sw), 0, 1.2);
    const a = Math.PI * 0.75 + frac * Math.PI * 1.5; ctx.strokeStyle = C.wreck; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 24), Math.sin(a) * (r - 24)); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
  }
  ctx.restore();
  return dy + r;
}
function clockRing(ctx, cx, cy, r, lt, t0, hours, { col = C.mari, ticks = 0, hands = false, handsAt = null, label = '' } = {}) { // v3 (sow048): `hands` = white clock face with 12 hour marks + hour/minute hands that spin forward to 12:00 at handsAt (minute hand 2 turns, ease, burst + ring pulse on arrival), `label` pill under the ring (e.g. MIDNIGHT). // ring sweeps to N hours (of 30). v2 (sow037): full circles drawn (1e-4 fix), drop shadow, `ticks` = n marks that light marigold as the sweep passes (12 = months), end knob with glint, echo pulse when full
  const p = easeOut(prog(lt, t0, t0 + 0.5)), sweep = (hours / 30) * Math.PI * 2 * p, TAU = Math.PI * 2 - 1e-4;
  ctx.save(); ctx.lineCap = 'round';
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.strokeStyle = '#D9D3CC'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, Math.min(sweep, TAU))); ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, TAU); ctx.stroke();
  for (let i = 0; i < ticks; i++) { const a = -Math.PI / 2 + (i / ticks) * Math.PI * 2, lit = sweep >= (i / ticks) * Math.PI * 2 - 1e-3 && p > 0;
    ctx.strokeStyle = lit ? C.ink : '#B9B2AA'; ctx.lineWidth = lit ? 6 : 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r + 24), cy + Math.sin(a) * (r + 24)); ctx.lineTo(cx + Math.cos(a) * (r + 42), cy + Math.sin(a) * (r + 42)); ctx.stroke(); }
  if (p > 0) { const a = -Math.PI / 2 + Math.min(sweep, TAU), kx = cx + Math.cos(a) * r, ky = cy + Math.sin(a) * r;
    ctx.beginPath(); ctx.arc(kx, ky, 17, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(kx - 5, ky - 5, 5, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); }
  if (p >= 1 && hours >= 30) { const ph = ((lt - t0 - 0.5) % 1.6) / 1.6; ctx.save(); ctx.globalAlpha = 0.4 * (1 - ph); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, (r + 14) * (1 + 0.25 * ph), 0, TAU); ctx.stroke(); ctx.restore(); }
  if (hands) { const fe = K.spr(lt - t0, 14, 0.55); ctx.save(); ctx.translate(cx, cy); ctx.scale(fe, fe);
    ctx.beginPath(); ctx.arc(0, 0, r - 18, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = i % 3 ? r - 40 : r - 52; ctx.lineWidth = i % 3 ? 4 : 7; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); ctx.lineTo(Math.sin(a) * (r - 30), -Math.cos(a) * (r - 30)); ctx.stroke(); }
    const q = handsAt != null ? easeInOut(prog(lt, handsAt, handsAt + 1.1)) : 0, mins = lerp(9 * 60 + 40, 24 * 60, q); // 9:40 PM → 12:00
    const ha = (mins / 60 % 12) / 12 * Math.PI * 2, ma = (mins % 60) / 60 * Math.PI * 2;
    for (const [a, len, lw, c] of [[ha, r * 0.42, 14, C.ink], [ma, r * 0.66, 9, C.ember]]) { ctx.save(); ctx.rotate(a); ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -len); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (handsAt != null && lt > handsAt + 1.1) { K.burst(ctx, lt, handsAt + 1.1, { n: 10, r0: r * 0.3, r1: r * 0.9, size: 8, col: C.mari, seed: 4 }); const ph = ((lt - handsAt - 1.1) % 1.4) / 1.4; ctx.globalAlpha *= 0.5 * (1 - ph); ctx.strokeStyle = C.mari; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, (r + 14) * (1 + 0.22 * ph), 0, TAU); ctx.stroke(); }
    ctx.restore(); }
  if (label) { const le = K.spr(lt - t0 - 0.2, 16, 0.55); if (le > 0) { ctx.save(); ctx.translate(cx, cy + r + 100); ctx.scale(lerp(0.6, 1, le), lerp(0.6, 1, le)); font(ctx, 56, 'head'); const tw = ctx.measureText(label).width + 60; rr(ctx, -tw / 2, -44, tw, 88, 44); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 2); ctx.restore(); } }
  ctx.restore();
}
function bars(ctx, cx, base, lt, items, Hmax = 520, bracket = null) { // v3 (sow046): `bracket` {from, to, text, at}: dimension bracket from the top of bar `from` down to bar `to` + ember pill ("−74%")
  _bars(ctx, cx, base, lt, items, Hmax);
  if (bracket && lt >= bracket.at) { const vmax = Math.max(...items.map(b => b.value)), n = items.length, gap = 80, bw = 160, x0 = cx - (n * bw + (n - 1) * gap) / 2, xr = x0 + n * bw + (n - 1) * gap + 50;
    const yA = base - Hmax * items[bracket.from].value / vmax, yB = base - Hmax * items[bracket.to].value / vmax, p = easeOut(prog(lt, bracket.at, bracket.at + 0.45)), yb = lerp(yA, yB, p);
    ctx.save(); ctx.strokeStyle = C.ember; ctx.fillStyle = C.ember; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.moveTo(x0 + bracket.from * (bw + gap) + bw, yA); ctx.lineTo(xr, yA); ctx.moveTo(x0 + bracket.to * (bw + gap) + bw, yB); ctx.lineTo(xr, yB); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(xr, yA); ctx.lineTo(xr, yb); ctx.stroke(); if (p > 0.9) { ctx.beginPath(); ctx.moveTo(xr, yB + 4); ctx.lineTo(xr - 16, yB - 22); ctx.lineTo(xr + 16, yB - 22); ctx.closePath(); ctx.fill(); }
    const e = spr(lt - bracket.at - 0.35, 16, 0.5); if (e > 0) { ctx.translate(xr + 30, (yA + yB) / 2); ctx.scale(lerp(0.5, 1, e), lerp(0.5, 1, e)); font(ctx, 60, 'head'); const tw = ctx.measureText(bracket.text).width + 44; rr(ctx, 0, -42, tw, 84, 42); ctx.fillStyle = C.ember; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(bracket.text, 22, 3); ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); }
}
function _bars(ctx, cx, base, lt, items, Hmax) { // to scale: heights proportional to value (real data). v2: spring growth (exact after 0.9 s), axis + ticks, highlight, shadow, sheen, label pops
  const vmax = Math.max(...items.map(b => b.value)), n = items.length, gap = 80, bw = 160, x0 = cx - (n * bw + (n - 1) * gap) / 2, x1 = x0 + n * bw + (n - 1) * gap, tA = Math.min(...items.map(b => b.t0));
  if (lt >= tA) { ctx.save(); ctx.globalAlpha *= easeOut(prog(lt, tA, tA + 0.3)); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0 - 40, base); ctx.lineTo(x1 + 40, base); ctx.stroke(); ctx.lineWidth = 4; for (let i = 0; i <= 4; i++) { const xx = lerp(x0 - 30, x1 + 30, i / 4); ctx.beginPath(); ctx.moveTo(xx, base); ctx.lineTo(xx, base + 14); ctx.stroke(); } ctx.restore(); }
  items.forEach((b, i) => { if (lt < b.t0) return; const g = lt - b.t0 > 0.9 ? 1 : spr(lt - b.t0, 11, 0.6), h = Hmax * b.value / vmax * g, x = x0 + i * (bw + gap), path = () => rr(ctx, x, base - h, bw, Math.max(1, h), 22);
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.drawImage(K.SHADOW, x - 20, base - 22, bw + 40, 40); ctx.restore();
    ctx.save(); path(); ctx.fillStyle = b.col || C.mari; ctx.fill(); K.hilite(ctx, path, x, base - h, bw * 0.4, h, { top: 1, a: 0.16, shade: 0 }); path(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
    K.sheen(ctx, path, x, base - h, bw, h, lt, { every: 3.3, a: 0.35, phase: 0.4 * i - b.t0 - 0.6 });
    const lp = spr(lt - b.t0 - 0.45, 18, 0.55); if (lp > 0) { ctx.save(); ctx.translate(x + bw / 2, base - h - 24); ctx.scale(lerp(0.5, 1, lp), lerp(0.5, 1, lp)); ctx.globalAlpha *= clamp(lp * 2); label(ctx, b.label, 0, 0, 64, C.ink, { room: bw + gap }); ctx.restore();
      if (b.sub) { font(ctx, 40, 'label'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(b.sub, x + bw / 2, base + 52); ctx.textAlign = 'left'; } } ctx.restore(); });
}
function calendar(ctx, cx, cy, lt, t0, mon, yr, from = ['NOV', '2026']) { // v2: page stack behind, binder rings, page shades as it flips, header highlight, sheen
  const p = easeInOut(prog(lt, t0, t0 + 0.4));
  const draw = (m, y, sy) => { ctx.save(); ctx.translate(cx, cy); const body = () => rr(ctx, -140, -120, 280, 240, 30);
    for (const k of [2, 1]) { ctx.save(); ctx.translate(k * 5, k * 7); body(); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } // pages underneath
    ctx.scale(1, Math.max(0.001, sy)); ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.16)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; body(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = C.wreck; ctx.fillRect(-140, -120, 280, 64); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-140, -120, 280, 22);
    ctx.fillStyle = 'rgba(21,19,18,0.06)'; ctx.fillRect(-140, 96, 280, 24); if (sy < 1) { ctx.fillStyle = `rgba(21,19,18,${(0.3 * (1 - sy)).toFixed(3)})`; ctx.fillRect(-140, -120, 280, 240); } ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7; body(); ctx.stroke(); font(ctx, 96, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(m, 0, 36); font(ctx, 36, 'bold'); ctx.fillStyle = '#fff'; ctx.fillText(y, 0, -88);
    K.sheen(ctx, body, -140, -120, 280, 240, lt, { every: 3.4, a: 0.3, phase: 2 - t0 });
    for (const bx of [-78, 78]) { rr(ctx, bx - 10, -142, 20, 46, 10); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx - 5, -136, 4, 30); } // binder rings
    ctx.restore(); ctx.textAlign = 'left'; };
  if (p < 0.5) draw(from[0], from[1], 1 - p * 2); else draw(mon, yr, (p - 0.5) * 2); }

function slider(ctx, cx, y, w, lt, t0, from, to, { steps = 0, words = null, icons = '', readout = false } = {}) { // v3 (sow044): `icons: 'volume'` = speaker icons (quiet left, loud right with waves) instead of suns; `readout` = live % bubble above the knob that rolls with it
  // v2 (sow042): drop shadow, track hilite + sheen, minor ticks, shaded knob with glint + squash on arrival,
  // `steps` n = detent dots + the knob clicks through them (not a glide), `words` [left, right] small labels replace the two suns
  if (lt < t0 - 0.4) return; const dur = 0.5 + 0.12 * steps, raw = prog(lt, t0, t0 + dur), kk = Math.min(steps, Math.floor(raw * steps) + 1), loc = (lt - t0) - (kk - 1) * dur / Math.max(1, steps);
  const v = steps ? lerp(from, to, lt <= t0 ? 0 : raw >= 1 ? 1 : (kk - 1 + clamp(K.spr(loc, 18, 0.55), 0, 1.08)) / steps) : lerp(from, to, easeInOut(raw));
  const kx = cx - w / 2 + w * v, settle = Math.exp(-Math.max(0, lt - t0 - 0.5 - 0.12 * steps) * 8), sq = raw >= 1 ? 1 + 0.12 * settle * Math.sin((lt - t0) * 30) : 1;
  ctx.save(); ctx.lineCap = 'round';
  const track = () => { ctx.beginPath(); rr(ctx, cx - w / 2 - 14, y - 14, w + 28, 28, 14); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; track(); ctx.fillStyle = '#D9D3CC'; ctx.fill(); ctx.restore();
  ctx.save(); track(); ctx.clip(); ctx.fillStyle = C.mari; ctx.fillRect(cx - w / 2 - 14, y - 14, kx - (cx - w / 2 - 14), 28); ctx.restore();
  K.hilite(ctx, track, cx - w / 2 - 14, y - 14, w + 28, 28, { a: 0.35, shade: 0.08 }); track(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); K.sheen(ctx, track, cx - w / 2, y - 14, w, 28, lt, { every: 3, a: 0.4 });
  const nT = steps || 10; for (let i = 0; i <= nT; i++) { const x = cx - w / 2 + w * (steps ? lerp(from, to, i / nT) : i / nT); ctx.beginPath(); if (steps) { ctx.arc(x, y + 44, 9, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = x <= kx + 1 ? C.ember : '#B9B2AA'; ctx.fill(); } else { ctx.moveTo(x, y + 26); ctx.lineTo(x, y + 38); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(21,19,18,0.45)'; ctx.stroke(); } }
  ctx.save(); ctx.translate(kx, y); ctx.scale(1 / sq, sq); ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 4, 24, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(21,19,18,0.08)'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(-10, -11, 7, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill(); ctx.restore(); // glint
  if (raw >= 1) { ctx.save(); ctx.translate(kx, y); K.burst(ctx, lt, t0 + 0.5 + 0.12 * steps, { n: 8, r0: 36, r1: 90, size: 6, col: C.mari, seed: 4 }); ctx.restore(); }
  if (words) { font(ctx, 44, 'head'); ctx.textBaseline = 'middle'; ctx.fillStyle = '#5E5750'; ctx.textAlign = 'center'; ctx.fillText(words[0], cx - w / 2 + 40, y - 66); ctx.fillStyle = C.ink; ctx.fillText(words[1], cx + w / 2 - 40, y - 66); }
  else if (icons === 'volume') for (const [sx, sz, nw] of [[cx - w / 2 - 74, 0.8, 0], [cx + w / 2 + 78, 1, 2]]) { ctx.save(); ctx.translate(sx, y); ctx.scale(sz, sz);
    ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(-12, -12); ctx.lineTo(6, -28); ctx.lineTo(6, 28); ctx.lineTo(-12, 12); ctx.lineTo(-26, 12); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    for (let k = 1; k <= nw; k++) { ctx.beginPath(); ctx.arc(4, 0, 12 + k * 13, -0.8, 0.8); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); } ctx.restore(); }
  else { sun(ctx, cx - w / 2 - 70, y, 16, lt + 9, 0, 0.4); sun(ctx, cx + w / 2 + 74, y, 22, lt + 9, 0, 1); }
  if (readout && lt > t0 - 0.4) { const pct = Math.round(v * 100), e = clamp((lt - t0 + 0.4) / 0.25); ctx.save(); ctx.globalAlpha *= e; ctx.translate(kx, y - 92); ctx.scale(sq, 1 / sq);
    ctx.beginPath(); rr(ctx, -70, -34, 140, 68, 22); ctx.moveTo(-14, 33); ctx.lineTo(0, 52); ctx.lineTo(14, 33); ctx.fillStyle = C.ink; ctx.fill();
    font(ctx, 44, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pct + ' %', 0, 2); ctx.restore(); }
  ctx.restore(); }
const box_ = (ctx, x, y, w, h, r, fill, lw = 9) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); };
const enter_ = (ctx, lt, t0) => { const f = K.pop(lt, t0); ctx.scale(f || 0.001, f || 0.001); return f > 0; };
// ruler v2 (sow049): default = cm ruler (n ticks, major every 5). `unit: 'in'` = n inches, 1/8-inch ticks (½ and whole longer),
// inch numbers; `vertical` stands it up (0 at the bottom, numbers stay upright); `mark` (inches) + `markAt` = a marigold
// bracket runs from 0 to `mark` along the edge, end tick snaps + burst, then the `label` pill (e.g. 2") springs in beside it.
function ruler(ctx, lt, t0, w, n, { unit = 'cm', vertical = false, mark = null, markAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = easeOut(prog(lt, t0, t0 + 0.3));
  ctx.save(); ctx.globalAlpha = clamp(e * 2); if (vertical) { ctx.rotate(-Math.PI / 2); ctx.translate(lerp(-60, 0, e), 0); } else ctx.translate(0, lerp(60, 0, e));
  if (unit !== 'in') { box_(ctx, -w / 2 - 30, -45, w + 60, 90, 12, C.mari, 7);
    for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n, l = i % 5 ? 22 : 44; ctx.beginPath(); ctx.moveTo(x, -45); ctx.lineTo(x, -45 + l); ctx.lineWidth = i % 5 ? 4 : 6; ctx.strokeStyle = C.ink; ctx.stroke();
      if (i < n) { ctx.beginPath(); ctx.moveTo(x + w / n / 2, -45); ctx.lineTo(x + w / n / 2, -33); ctx.lineWidth = 3; ctx.stroke(); } }
    ctx.restore(); return; }
  const H = 104, y0 = -H / 2, pin = w / n, path = () => rr(ctx, -w / 2 - 28, y0, w + 56, H, 14);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; path(); ctx.fillStyle = '#FFF4DC'; ctx.fill(); ctx.restore();
  K.hilite(ctx, path, -w / 2 - 28, y0, w + 56, H, { a: 0.25 }); path(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineCap = 'butt';
  for (let i = 0; i <= n * 8; i++) { const x = -w / 2 + i * pin / 8, l = i % 8 === 0 ? 42 : i % 4 === 0 ? 30 : i % 2 === 0 ? 20 : 13; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + l); ctx.lineWidth = i % 8 === 0 ? 5 : 3; ctx.stroke(); }
  font(ctx, 34, 'head'); ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * pin; ctx.save(); ctx.translate(x + (i === 0 ? 12 : i === n ? -12 : 0), y0 + 70); if (vertical) ctx.rotate(Math.PI / 2); ctx.fillText(String(i), 0, 0); ctx.restore(); }
  K.sheen(ctx, path, -w / 2 - 28, y0, w + 56, H, lt, { every: 3, a: 0.35, phase: 0.4 - t0 });
  if (mark !== null && markAt !== null && lt >= markAt) { const p = easeInOut(clamp((lt - markAt) / 0.45)), xe = -w / 2 + mark * pin * p, yb = y0 - 26;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-w / 2, yb); ctx.lineTo(xe, yb); ctx.stroke(); ctx.strokeStyle = C.mari; ctx.lineWidth = 9; ctx.stroke();
    for (const [x, on] of [[-w / 2, true], [xe, p >= 1]]) if (on) { ctx.beginPath(); ctx.moveTo(x, yb - 22); ctx.lineTo(x, y0 + 4); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore(); if (p >= 1 && lt - markAt < 0.8) { ctx.save(); ctx.translate(xe, yb); K.burst(ctx, lt, markAt + 0.45, { n: 8, r0: 16, r1: 90, size: 6, col: C.ember, seed: 4 }); ctx.restore(); }
    if (label && lt >= markAt + 0.45) { const le = K.spr(lt - markAt - 0.45, 16, 0.55); font(ctx, 64, 'head'); const tw = ctx.measureText(label).width + 60, th = 92;
      ctx.save(); if (vertical) { ctx.translate(-w / 2 + mark * pin / 2, H / 2 + 26); ctx.rotate(Math.PI / 2); ctx.translate(tw / 2, 0); } else ctx.translate(-w / 2 + mark * pin / 2, yb - 86); ctx.scale(lerp(0.6, 1, le), lerp(0.6, 1, le)); ctx.globalAlpha *= clamp(le * 1.6);
      K.pill2(ctx, -tw / 2, -th / 2, tw, th, C.ink, { lt, t0: markAt }); font(ctx, 64, 'head'); ctx.fillStyle = C.mari; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); } }
  ctx.restore();
}
function gauge(ctx, lt, t0, frac, markFrac, col, { steps = 0, stepEvery = 0.32, ghost = null, ghostLabel = '', ghostAt = null, max = 0, unit = '', ends = false } = {}) { // v4 (sow051): `ghost` frac = dashed ember ghost needle + pill (`ghostLabel`) springs in at `ghostAt`; `unit` + `max` = live readout bubble under the hub that rolls up in 0.35 s (counter rule) while the needle springs ("16 W"); `ends` = 0 / max labels at the dial ends // v3 (sow042): `steps` n = needle clicks through n numbered stops (one per `stepEvery` s, spring each), stop numbers light ember when reached, burst per click
  // semicircle dial r 200, 21 ticks; v2: bezel ring, glass glint, needle springs past and settles on `frac` (exact after 1 s), counterweight + needle shadow
  ctx.save(); if (!enter_(ctx, lt, t0)) { ctx.restore(); return; }
  const r = 200, a0 = Math.PI, A = a => a0 + Math.PI * a, face = () => { ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 2 * Math.PI); ctx.lineTo(r, 24); ctx.lineTo(-r, 24); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; face(); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r + 16, Math.PI, 2 * Math.PI); ctx.lineWidth = 12; ctx.strokeStyle = C.stone; ctx.stroke(); // bezel
  face(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  const st = lt - t0 - 0.1, nStop = steps ? Math.max(1, Math.round(frac * steps)) : 0, kNow = steps ? clamp(Math.floor(st / stepEvery) + 1, 0, nStop) : 0, stepT = st - (kNow - 1) * stepEvery;
  const p = steps ? (st <= 0 ? 0 : (kNow - 1 + (stepT > 1 ? 1 : spr(stepT, 16, 0.5))) / steps) : (st > 1 ? 1 : st <= 0 ? 0 : spr(st, 10, 0.5)) * frac;
  ctx.beginPath(); ctx.arc(0, 0, r - 34, Math.PI, A(clamp(Math.max(p, 0.001), 0, 1))); ctx.lineWidth = 26; ctx.strokeStyle = col || C.mari; ctx.lineCap = 'butt'; ctx.stroke();
  for (let i = 0; i <= 20; i++) { const a = A(i / 20), l = i % 5 ? 16 : 30; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10)); ctx.lineTo(Math.cos(a) * (r - 10 - l), Math.sin(a) * (r - 10 - l)); ctx.lineWidth = i % 5 ? 4 : 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
  if (markFrac !== undefined) { const a = A(markFrac); ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r + 14), Math.sin(a) * (r + 14)); ctx.lineTo(Math.cos(a) * (r - 70), Math.sin(a) * (r - 70)); ctx.lineWidth = 8; ctx.strokeStyle = C.wreck; ctx.lineCap = 'round'; ctx.stroke(); }
  const na = A(p), nx = Math.cos(na), ny = Math.sin(na);
  ctx.beginPath(); ctx.moveTo(-nx * 34 + 6, -ny * 34 + 8); ctx.lineTo(nx * (r - 50) + 6, ny * (r - 50) + 8); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(21,19,18,0.18)'; ctx.lineCap = 'round'; ctx.stroke(); // needle shadow
  ctx.beginPath(); ctx.moveTo(-nx * 34, -ny * 34); ctx.lineTo(nx * (r - 50), ny * (r - 50)); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(-nx * 34, -ny * 34, 12, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); // counterweight
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r - 8, Math.PI * 1.12, Math.PI * 1.42); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round'; ctx.stroke(); // glass glint
  if (ghost !== null && lt >= (ghostAt ?? t0 + 1)) { const gt = ghostAt ?? t0 + 1, ge = K.spr(lt - gt, 14, 0.55), ga = A(ghost), gx = Math.cos(ga), gy = Math.sin(ga); // ghost needle (rival value) + pill at its tip
    ctx.save(); ctx.globalAlpha *= clamp(ge * 1.5); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -lt * 24; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(gx * (r - 50) * clamp(ge), gy * (r - 50) * clamp(ge)); ctx.lineWidth = 10; ctx.strokeStyle = C.ember; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(gx * (r + 30), gy * (r + 30), 14 * ge, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ember; ctx.fill();
    if (ghostLabel) { font(ctx, 44, 'head'); const tw = ctx.measureText(ghostLabel).width + 48, px = gx * (r + 30), py = gy * (r + 30) - 62; ctx.save(); ctx.translate(px, py + (1 - ge) * 16); K.pill2(ctx, -tw / 2, -34, tw, 68, C.ember, { lt, t0: gt }); font(ctx, 44, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ghostLabel, 0, 3); ctx.restore(); }
    ctx.restore(); }
  if (ends && max) { font(ctx, 40, 'head'); ctx.fillStyle = '#5E5750'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('0', -r + 4, 40); ctx.fillText(String(max), r - 4, 40); }
  if (unit && max) { const v = K.CHECK || st >= 0.35 ? Math.round(frac * max) : Math.round(easeOut(clamp(st / 0.35)) * frac * max), sq = st > 0 && st < 1.2 ? 1 + 0.06 * Math.exp(-st * 5) * Math.sin(st * 30) : 1; // live readout under the hub
    ctx.save(); ctx.translate(0, 96); ctx.scale(sq, 1 / sq); font(ctx, 72, 'head'); const t = `${v} ${unit}`, tw = Math.max(200, ctx.measureText(t).width + 56); rr(ctx, -tw / 2, -50, tw, 100, 50); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 0, 4); ctx.restore(); }
  if (steps) for (let k = 1; k <= steps; k++) { const a = A(k / steps), on = k <= kNow && st > 0, sx = Math.cos(a) * (r + 62), sy = Math.sin(a) * (r + 62), pk = on ? 1 + 0.25 * Math.exp(-(st - (k - 1) * stepEvery) * 9) : 1; // numbered stop pads outside the bezel
    ctx.save(); ctx.translate(sx, sy); ctx.scale(pk, pk); ctx.beginPath(); ctx.arc(0, 0, 36, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = on ? C.mari : C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    font(ctx, 46, 'head'); ctx.fillStyle = on ? C.ink : '#5E5750'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(k), 0, 3); ctx.restore();
    if (on) { ctx.save(); ctx.translate(sx, sy); K.burst(ctx, lt, t0 + 0.1 + (k - 1) * stepEvery, { n: 7, r0: 36, r1: 80, size: 6, col: C.mari, seed: k }); ctx.restore(); } }
  ctx.restore();
}
function thermometer(ctx, lt, t0, level) { // v2 (sow033): glass tube with highlight + minor ticks, liquid turns ember when hot (> 0.7) and wobbles, bulb glint, sheen, heat shimmer above a hot tube
  ctx.save(); if (!enter_(ctx, lt, t0)) { ctx.restore(); return; }
  const lv = lerp(0, 0.75, easeOut(prog(lt, t0, t0 + 0.35))) + (level - 0.75) * easeInOut(prog(lt, t0 + 0.35, t0 + 0.9));
  const hot = clamp((lv - 0.55) / 0.3), liq = `rgb(${Math.round(lerp(91, 194, hot))},${Math.round(lerp(141, 65, hot))},${Math.round(lerp(239, 12, hot))})`;
  const tube = () => { ctx.beginPath(); rr(ctx, -38, -200, 76, 300, 38); };
  box_(ctx, -38, -200, 76, 300, 38, C.paper);
  const top = lerp(90, -176, clamp(lv)) + 3 * Math.sin(lt * 7) * clamp(lt - t0 - 0.9); ctx.fillStyle = liq; ctx.fillRect(-16, top, 32, 110 - top);
  ctx.beginPath(); ctx.ellipse(0, top, 16, 5, 0, 0, 2 * Math.PI - 1e-4); ctx.fill();                     // meniscus
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-28, -176, 7, 250);                                // glass highlight
  ctx.beginPath(); ctx.arc(0, 130, 62, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = liq; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(-20, 110, 13, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); // bulb glint
  K.sheen(ctx, tube, -38, -200, 76, 300, lt, { every: 2.8, a: 0.35 });
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(38, -160 + i * 44); ctx.lineTo(62, -160 + i * 44); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (i < 5) { ctx.beginPath(); ctx.moveTo(38, -138 + i * 44); ctx.lineTo(52, -138 + i * 44); ctx.lineWidth = 3; ctx.stroke(); } }
  if (hot > 0) for (let k = 0; k < 3; k++) { const ph = (lt * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 0.4 * hot * Math.sin(Math.PI * ph); ctx.beginPath();
    for (let y = 0; y <= 60; y += 6) { const x = (k - 1) * 26 + 7 * Math.sin(y / 9 + lt * 5); y ? ctx.lineTo(x, -215 - ph * 60 - y) : ctx.moveTo(x, -215 - ph * 60); }
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// scoreTable (VERDICT.md): rows {label, score, max, at}; each row slides in at `at`, its bar fills score/max and the
// "score/max" value lands at the end. w = total width; drawn from (0,0) top-centre, row height 92
function scoreTable(ctx, lt, rows, { w = 1100, total = null, totalAt = null } = {}) { // v2: zebra rows, bar highlight + end knob + sheen, score rolls up, tick on a full score, TOTAL springs in
  const lw = w * 0.42, bw = w * 0.36, rh = 92;
  rows.forEach((r, i) => { if (lt < r.at) return; const a = easeOut(prog(lt, r.at, r.at + 0.25)), f = easeOut(prog(lt, r.at + 0.15, r.at + 0.6)), y = i * rh;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - a) * -40, 0);
    if (i % 2 === 0) { rr(ctx, -w / 2 - 16, y + 6, w + 32, rh - 12, 18); ctx.fillStyle = 'rgba(21,19,18,0.035)'; ctx.fill(); }
    font(ctx, 46, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(r.label, -w / 2, y + rh / 2);
    const bx = -w / 2 + lw, bh = rh - 44, track = () => rr(ctx, bx, y + 22, bw, bh, bh / 2); track(); ctx.fillStyle = '#EAE5DE'; ctx.fill();
    if (f > 0) { const fw = Math.max(bh, bw * f * r.score / r.max), fill = () => rr(ctx, bx, y + 22, fw, bh, bh / 2), full = r.score / r.max >= 0.99;
      fill(); ctx.fillStyle = full ? '#3DBE6B' : C.mari; ctx.fill(); K.hilite(ctx, fill, bx, y + 22, fw, bh, { top: 0.42, a: 0.25, shade: 0 });
      ctx.beginPath(); ctx.arc(bx + fw - bh / 2, y + 22 + bh / 2, bh / 2 - 6, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); // end knob
      if (f >= 1) K.sheen(ctx, fill, bx, y + 22, fw, bh, lt, { every: 3.6, a: 0.4, phase: 0.25 * i - r.at - 0.6 }); }
    track(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    const v = K.CHECK || f >= 1 ? r.score : Math.round(r.score * f); font(ctx, 52, 'head'); ctx.fillStyle = C.ember; ctx.textAlign = 'right'; if (f > 0.05 || K.CHECK) ctx.fillText(`${v}/${r.max}`, w / 2, y + rh / 2);
    if (f >= 1 && r.score / r.max >= 0.99) { const tp = easeOut(prog(lt, r.at + 0.6, r.at + 0.85)); stroked(ctx, () => { ctx.moveTo(bx + bw + 18, y + rh / 2); ctx.lineTo(bx + bw + 30, y + rh / 2 + 12); ctx.lineTo(bx + bw + 52, y + rh / 2 - 14); }, 60, tp, { lw: 8, col: '#3DBE6B' }); }
    ctx.restore(); });
  if (total !== null && totalAt !== null && lt >= totalAt) { const y = rows.length * rh + 20, e = spr(lt - totalAt, 16, 0.55); ctx.save(); ctx.globalAlpha *= clamp(e * 1.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(lerp(-w / 2, w / 2, clamp(e)), y); ctx.stroke();
    font(ctx, 52, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('TOTAL', -w / 2, y + 50); ctx.fillStyle = C.ember; ctx.textAlign = 'right'; ctx.save(); ctx.translate(w / 2, y + 50); const k = K.CHECK ? 1 : lerp(0.6, 1, e); ctx.scale(k, k); ctx.fillText(total, 0, 0); ctx.restore(); ctx.restore(); }
  ctx.textAlign = 'left';
}

Object.assign(K, { dialScale, clockRing, bars, calendar, slider , ruler, gauge, thermometer, scoreTable });
};
