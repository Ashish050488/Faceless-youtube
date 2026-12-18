// kit component group 'magnet': magnetic phone accessories (sow043). render.js places them with x, y, s.
// magSnap (generic phone seen from the BACK with a dashed marigold magnet ring; an accessory — `kind` 'ssd' | 'wallet' |
// 'battery' — flies in from the side, field arcs pulse, it SNAPS with a squash + burst; `fail` = no ring (grey dashed + red
// cross), the accessory touches, slides down and falls off; `caseAt` = a clear case slides on, the ring lights on the
// case and the accessory snaps for real) · thinSide (drive edge-on, caliper jaws clamp) · dropTest (0–m metre ruler, the drive falls, squash-bounces, green tick) · magnetQ (horseshoe magnet + red "?" + field arcs; poster emotion `magnet`).
// Own flat drawings, no brand marks.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const METAL = '#C9CDD2', METAL_D = '#8E949B', BODY = '#DCE3EA', GREY = '#A39C95';
const txt = (ctx, t, x, y, px, col) => { font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
const easeInQ = t => { t = clamp(t); return t * t * t; };

// accessory around (0,0), width aw: ssd = arched slab with LED + USB-C stub; wallet = leather card sleeve; battery = pack with LEDs
function accessory(ctx, kind, aw, lt, lit, col = null) { // v2 (sow051): kind 'speaker' = mini magnetic speaker (pill body in `col`, two mesh grilles, side buttons, strap loop, LED)
  const ah = aw * 1.12; ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  const path = () => { ctx.beginPath(); if (kind === 'ssd') { const r = aw / 2; ctx.moveTo(-r, ah / 2 - 18); ctx.lineTo(-r, -ah / 2 + r); ctx.arc(0, -ah / 2 + r, r, Math.PI, 0); ctx.lineTo(r, ah / 2 - 18); ctx.quadraticCurveTo(r, ah / 2, r - 18, ah / 2); ctx.lineTo(-r + 18, ah / 2); ctx.quadraticCurveTo(-r, ah / 2, -r, ah / 2 - 18); ctx.closePath(); } else rr(ctx, -aw / 2, -ah / 2, aw, ah, kind === 'wallet' ? 26 : kind === 'speaker' ? aw * 0.42 : 34); };
  ctx.save(); ctx.translate(10, 14); path(); ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fill(); ctx.restore(); // drop shadow
  path(); if (kind === 'speaker') { ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-aw * 0.16, -ah / 2 + 6); ctx.bezierCurveTo(-aw * 0.2, -ah / 2 - aw * 0.42, aw * 0.2, -ah / 2 - aw * 0.42, aw * 0.16, -ah / 2 + 6); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#4A4440'; ctx.stroke(); ctx.restore(); } // strap loop
  path(); ctx.fillStyle = kind === 'speaker' ? (col || '#F07A2E') : kind === 'wallet' ? '#B5643A' : kind === 'battery' ? '#F4F2EE' : METAL; ctx.fill();
  K.hilite(ctx, path, -aw / 2, -ah / 2, aw, ah, { top: 0.42, a: 0.32, shade: 0.12 });
  if (kind === 'ssd') { // brushed lines, status LED, USB-C stub at the bottom
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * aw / 12, -ah); ctx.lineTo(i * aw / 12 + aw * 0.25, ah); ctx.stroke(); } ctx.restore();
    ctx.beginPath(); ctx.arc(-aw * 0.28, ah * 0.36, 9, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = lit ? '#3B82F6' : METAL_D; ctx.fill();
    if (lit) { ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(lt * 6); ctx.beginPath(); ctx.arc(-aw * 0.28, ah * 0.36, 20, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#93C5FD'; ctx.fill(); ctx.restore(); }
    rr(ctx, -34, ah / 2 - 6, 68, 26, 10); ctx.fillStyle = METAL_D; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); rr(ctx, -20, ah / 2 + 2, 40, 9, 4); ctx.fillStyle = C.ink; ctx.fill();
    ctx.globalAlpha *= 0.55; txt(ctx, 'SSD', 0, -ah * 0.02, aw * 0.16, '#6B7178'); ctx.globalAlpha = 1;
  } else if (kind === 'speaker') { // two round mesh grilles (dot mesh + ring), side buttons, status LED
    for (const gy of [-ah * 0.2, ah * 0.2]) { const gr = aw * 0.3; ctx.save(); ctx.beginPath(); ctx.arc(0, gy, gr, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fill(); ctx.clip();
      ctx.fillStyle = 'rgba(21,19,18,0.45)'; for (let yy = -gr; yy <= gr; yy += 11) for (let xx = -gr + ((yy / 11) & 1) * 5.5; xx <= gr; xx += 11) { ctx.beginPath(); ctx.arc(xx, gy + yy, 2.6, 0, Math.PI * 2 - 1e-4); ctx.fill(); } ctx.restore();
      const pulse = lit ? 1 + 0.035 * Math.max(0, Math.sin(lt * 14)) : 1; ctx.beginPath(); ctx.arc(0, gy, gr * pulse, 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
    for (let i = 0; i < 3; i++) { rr(ctx, -aw / 2 - 9, -ah * 0.18 + i * ah * 0.13, 12, ah * 0.09, 5); ctx.fillStyle = '#4A4440'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(aw * 0.3, -ah * 0.42, 7, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = lit ? '#22C55E' : '#8E949B'; ctx.fill();
    if (lit) { ctx.save(); ctx.globalAlpha = 0.3 + 0.25 * Math.sin(lt * 6); ctx.beginPath(); ctx.arc(aw * 0.3, -ah * 0.42, 16, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#86EFAC'; ctx.fill(); ctx.restore(); }
  } else if (kind === 'wallet') { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); rr(ctx, -aw / 2 + 14, -ah / 2 + 14, aw - 28, ah - 28, 16); ctx.stroke(); ctx.setLineDash([]);
    rr(ctx, -aw / 2 + 24, -ah / 2 + 40, aw - 48, ah * 0.3, 10); ctx.fillStyle = '#F4F2EE'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  } else { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-aw * 0.24 + i * aw * 0.16, ah * 0.32, 9, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = i < 3 || lit ? '#22C55E' : '#D6D3D1'; ctx.fill(); } const k = aw / 260; ctx.save(); ctx.translate(0, -ah * 0.06); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(-30, 8); ctx.lineTo(-2, 8); ctx.lineTo(-10, 60); ctx.lineTo(30, -8); ctx.lineTo(2, -8); ctx.closePath(); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  path(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  K.sheen(ctx, path, -aw / 2, -ah / 2, aw, ah, lt, { every: 2.9, a: 0.5 });
  ctx.restore(); return ah;
}

// magnet ring on the back: dashed outer ring + 12 magnet segments; on = marigold (pulse on snap), off = grey dashed
function ring(ctx, r, lt, on, flash) {
  ctx.save(); ctx.lineCap = 'round';
  if (on) { if (flash > 0) { ctx.save(); ctx.globalAlpha = 0.5 * flash; ctx.beginPath(); ctx.arc(0, 0, r * (1.15 + 0.35 * (1 - flash)), 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 16; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.save(); ctx.rotate(a); rr(ctx, r - 13, -14, 26, 28, 7); ctx.fillStyle = i % 2 ? C.mari : '#FFC95C'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, r - 30, 0, Math.PI * 2 - 1e-4); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -lt * 30; ctx.lineWidth = 5; ctx.strokeStyle = C.ember; ctx.stroke();
  } else { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2 - 1e-4); ctx.setLineDash([18, 16]); ctx.lineWidth = 7; ctx.strokeStyle = GREY; ctx.stroke(); }
  ctx.restore();
}

// field arcs between the ring (0,0) and the accessory at (dx, 0): 3 dashed marigold arcs, alpha a
function field(ctx, dx, r, a, lt) {
  if (a <= 0.02) return; ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.setLineDash([16, 14]); ctx.lineDashOffset = lt * 90; ctx.lineWidth = 6; ctx.strokeStyle = C.mari;
  for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(r * 0.6, 0); ctx.bezierCurveTo(dx * 0.35, -k * r * 0.42, dx * 0.65, -k * r * 0.42, dx - r * 0.5, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.6, 0); ctx.bezierCurveTo(dx * 0.35, k * r * 0.42, dx * 0.65, k * r * 0.42, dx - r * 0.5, 0); ctx.stroke(); }
  ctx.restore();
}

// magSnap: phone back h tall (w ≈ 0.49 h) at (0,0); accessory flies in from +x (side = 1) or −x and snaps at snapAt.
function magSnap(ctx, lt, t0, { h = 620, kind = 'ssd', col = null, snapAt = null, fail = false, caseAt = null, tickAt = null, side = 1, label = '' } = {}) {
  if (lt < t0) return; const w = h * 0.49, r = w * 0.31, cy = h * 0.05, ts = snapAt ?? t0 + 0.55, aw = r * 2.05;
  const caseE = caseAt != null ? K.spr(lt - caseAt, 13, 0.62) : 0, ts2 = caseAt != null ? caseAt + 0.6 : null, onRing = !fail || caseE > 0.6;
  ctx.save(); ctx.lineJoin = 'round';
  // phone body (back): shadow, body, side buttons, camera bump top-left, hilite + sheen
  const body = () => rr(ctx, -w / 2, -h / 2, w, h, w * 0.16);
  ctx.save(); ctx.translate(14, 18); body(); ctx.fillStyle = 'rgba(21,19,18,0.16)'; ctx.fill(); ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; for (const [y0, hh] of [[-0.3, 0.1], [-0.15, 0.16]]) { rr(ctx, -w / 2 - 12, h * y0, 16, h * hh, 6); ctx.fillStyle = METAL; ctx.fill(); ctx.stroke(); }
  body(); ctx.fillStyle = BODY; ctx.fill(); K.hilite(ctx, body, -w / 2, -h / 2, w, h, { top: 0.3, a: 0.4, shade: 0.08 }); body(); ctx.stroke();
  const bx = -w / 2 + w * 0.1, by = -h / 2 + h * 0.05, bw = w * 0.26, bh = h * 0.36; rr(ctx, bx, by, bw, bh, bw / 2); ctx.fillStyle = '#C3CCD6'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 3; i++) { const lx = bx + bw / 2, ly = by + bh * (0.18 + i * 0.32); ctx.beginPath(); ctx.arc(lx, ly, bw * 0.34, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(lx, ly, bw * 0.18, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#3A4350'; ctx.fill(); ctx.beginPath(); ctx.arc(lx - bw * 0.1, ly - bw * 0.1, bw * 0.06, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(bx + bw + w * 0.08, by + bh * 0.2, w * 0.03, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#FFF4DC'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); // flash
  rr(ctx, -w * 0.12, h / 2 - 7, w * 0.24, 10, 5); ctx.fillStyle = C.ink; ctx.fill(); // USB-C port on the bottom edge
  K.sheen(ctx, body, -w / 2, -h / 2, w, h, lt, { every: 3.3, a: 0.4 });
  // clear case slides up over the phone at caseAt
  if (caseE > 0) { ctx.save(); ctx.translate(0, (1 - caseE) * h * 1.1); ctx.globalAlpha *= clamp(caseE * 2); const cw = w + 34, ch = h + 34;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, w * 0.18); ctx.fillStyle = 'rgba(255,255,255,0.38)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, -cw / 2 + 10, -ch / 2 + 10, cw - 20, ch * 0.12, 20); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); ctx.restore(); }
  // ring (+ cross when there is none)
  const tsN = onRing && fail ? ts2 : ts, flash = clamp(1 - (lt - tsN) / 0.5) * (lt >= tsN ? 1 : 0);
  ctx.save(); ctx.translate(0, cy); ring(ctx, r, lt, onRing, flash);
  if (fail && caseE < 0.6) { const tx = ts + 0.08; if (lt >= tx) { ctx.save(); ctx.globalAlpha *= clamp(1 - caseE * 2); ctx.scale(0.62, 0.62); K.crossMark(ctx, lt, tx); ctx.restore(); } }
  ctx.restore();
  // accessory: approach (ease-in = magnetic pull), snap squash, or slide-and-fall when there is no magnet
  const startX = side * (w / 2 + aw * 0.6 + 40), path = (t1, tn) => { const u = prog(lt, t1 - 0.5, t1); return { x: lerp(startX, 0, easeInQ(u)), u }; };
  let ax, ay = cy, rot = 0, sq = 0, alpha = 1, lit = false, fieldA = 0, show = true;
  if (fail && ts2 != null && lt >= ts2 - 0.5) { const p = path(ts2); ax = p.x; fieldA = p.u < 1 ? Math.sin(p.u * Math.PI) : 0; if (lt >= ts2) { const d = lt - ts2; sq = Math.exp(-d * 9) * Math.sin(d * 34) * 0.08; lit = true; } }
  else if (fail) { const p = path(ts); ax = p.x; fieldA = p.u < 1 ? Math.sin(p.u * Math.PI) * 0.35 : 0; if (lt >= ts) { const d = lt - ts - 0.12; if (d > 0) { ay = cy + 0.5 * 2600 * d * d; rot = side * 0.35 * Math.sin(d * 9) * (1 + d * 2); alpha = clamp(1 - (ay - cy) / (h * 0.95)); } if (alpha <= 0) show = false; } }
  else { const p = path(ts); ax = p.x; fieldA = p.u < 1 ? Math.sin(p.u * Math.PI) : 0; if (lt >= ts) { const d = lt - ts; sq = Math.exp(-d * 9) * Math.sin(d * 34) * 0.08; lit = true; } }
  if (lt < (fail && ts2 != null && lt >= ts2 - 0.5 ? ts2 : ts) - 0.5) show = show && false;
  if (show) { ctx.save(); ctx.translate(0, cy); field(ctx, ax, r, fieldA * 0.9, lt); ctx.restore();
    // short cable from the drive's USB-C stub to the phone's bottom port once it is attached
    const att = !fail ? (lt >= ts ? clamp((lt - ts) / 0.3) : 0) : (ts2 != null && lt >= ts2 ? clamp((lt - ts2) / 0.3) : 0);
    if (kind === 'ssd' && att > 0) { const ah = aw * 1.12, y0 = cy + ah / 2 + 18; ctx.save(); ctx.globalAlpha *= att; ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(0, y0); ctx.bezierCurveTo(w * 0.3, y0 + 20, w * 0.25, h / 2 + 40, 0, h / 2 + 4); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#F2F0EC'; ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(ax, ay); ctx.rotate(rot + (1 - clamp((lt - (ts - 0.5)) / 0.5)) * side * 0.18); ctx.scale(1 + sq, 1 - sq); accessory(ctx, kind, aw, lt, lit, col); ctx.restore(); }
  const tb = fail ? ts2 : ts; if (tb != null && lt >= tb) { ctx.save(); ctx.translate(0, cy); K.burst(ctx, lt, tb, { n: 12, r0: r * 1.1, r1: r * 2.0, size: 11, col: C.mari, seed: 4 }); ctx.restore(); }
  if (fail && lt >= ts + 0.15 && (ts2 == null || lt < ts2)) { ctx.save(); ctx.translate(0, h * 0.5); K.burst(ctx, lt, ts + 0.55, { n: 8, r0: 30, r1: 120, size: 8, col: GREY, seed: 7 }); ctx.restore(); }
  // green tick badge
  if (tickAt != null && lt >= tickAt) { const e = K.spr(lt - tickAt, 16, 0.5); ctx.save(); ctx.translate(w / 2 + 10, -h / 2 + 40); ctx.scale(e, e); ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#22C55E'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-6, 20); ctx.lineTo(26, -18); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore(); }
  if (label) { const a = clamp((lt - t0 - 0.2) / 0.25); ctx.save(); ctx.globalAlpha *= a; txt(ctx, label, 0, h / 2 + 96, 60, C.ink); ctx.restore(); }
  ctx.restore();
}

// dropTest: vertical ruler 0 … `m` metres (h tall, left of centre) and a silver drive (accessory 'ssd') that falls from the
// top mark to the floor at dropAt (gravity), lands with squash-bounce + dust burst, then a green tick pops (tickAt); `label` under it
function dropTest(ctx, lt, t0, { h = 900, m = 2, dropAt = null, tickAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6), td = dropAt ?? t0 + 0.4, rx = -150, top = -h / 2, floor = h / 2, aw = 150, ah = aw * 1.12;
  ctx.save(); ctx.globalAlpha *= clamp((lt - t0) / 0.15); ctx.translate(0, lerp(40, 0, e)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  rr(ctx, -260, floor, 520, 22, 11); ctx.fillStyle = '#E2DED8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // floor
  const rp = () => rr(ctx, rx - 40, top - 20, 80, h + 20, 14); ctx.save(); ctx.translate(8, 10); rp(); ctx.fillStyle = 'rgba(21,19,18,0.14)'; ctx.fill(); ctx.restore();
  rp(); ctx.fillStyle = '#FFF4DC'; ctx.fill(); K.hilite(ctx, rp, rx - 40, top - 20, 80, h + 20, { top: 0.5, a: 0.3, shade: 0 }); rp(); ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i <= m * 10; i++) { const y = floor - (h - 20) * i / (m * 10), big = i % 10 === 0, mid = i % 5 === 0; ctx.beginPath(); ctx.moveTo(rx + 40, y); ctx.lineTo(rx + 40 - (big ? 44 : mid ? 30 : 16), y); ctx.lineWidth = big ? 6 : 4; ctx.strokeStyle = C.ink; ctx.stroke();
    if (big) txt(ctx, (i / 10) + ' M', rx - 100, y, 44, C.ink); }
  // falling drive
  const g = 2 * (h - ah) / Math.pow(0.55, 2), d = Math.max(0, lt - td), fall = Math.min(h - ah - 10, 0.5 * g * d * d), landed = fall >= h - ah - 10, tl = td + 0.55;
  const sq = landed ? Math.exp(-(lt - tl) * 8) * Math.sin((lt - tl) * 30) * 0.12 : 0, y = top + ah / 2 + fall;
  if (!landed && d > 0.05) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = C.stone; ctx.lineWidth = 5; for (const dx of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(110 + dx, y - ah / 2 - 20); ctx.lineTo(110 + dx, y - ah / 2 - 20 - Math.min(160, fall * 0.5)); ctx.stroke(); } ctx.restore(); }
  ctx.save(); ctx.translate(110, y + (landed ? ah / 2 * sq : 0)); ctx.rotate(landed ? 0 : 0.05 * Math.sin(lt * 8)); ctx.scale(1 + sq, 1 - sq); accessory(ctx, 'ssd', aw, lt, landed); ctx.restore();
  if (landed) { ctx.save(); ctx.translate(110, floor); K.burst(ctx, lt, tl, { n: 10, r0: 40, r1: 150, size: 9, col: C.stone, seed: 5 }); ctx.restore();
    ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.ember; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(rx + 44, top); ctx.lineTo(60, top); ctx.stroke(); ctx.restore(); }
  const tk = tickAt ?? (landed ? tl + 0.25 : null); if (tk != null && lt >= tk) { const te = K.spr(lt - tk, 16, 0.5); ctx.save(); ctx.translate(250, floor - ah - 60); ctx.scale(te, te); ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#22C55E'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-6, 20); ctx.lineTo(26, -18); ctx.lineWidth = 12; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore(); }
  if (label) txt(ctx, label, 0, floor + 90, 56, C.ink);
  ctx.restore();
}

// thinSide: the drive seen edge-on (silver slab `w` wide, `t` px thick, USB-C port on the right end) between two caliper
// jaws that slide in from above/below and clamp at clampAt (click + marigold flash on the gap); `label` under it
function thinSide(ctx, lt, t0, { w = 640, t = 46, clampAt = null, label = '', mm = null } = {}) {
  // v2 (sow045): `mm` = digital caliper readout on the beam (dark LCD, ember digits): reads the jaw gap, rolls down to `mm` as the jaws clamp, blinks once when locked
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6), tc = clampAt ?? t0 + 0.4, c = easeInOut(prog(lt, tc - 0.35, tc)), gap = lerp(170, 0, c);
  ctx.save(); ctx.globalAlpha *= clamp((lt - t0) / 0.15); ctx.translate(0, lerp(40, 0, e)); ctx.lineJoin = 'round';
  const sp = () => rr(ctx, -w / 2, -t / 2, w, t, t / 2); ctx.save(); ctx.translate(10, 14); sp(); ctx.fillStyle = 'rgba(21,19,18,0.16)'; ctx.fill(); ctx.restore();
  sp(); ctx.fillStyle = METAL; ctx.fill(); K.hilite(ctx, sp, -w / 2, -t / 2, w, t, { top: 0.45, a: 0.5, shade: 0.15 }); K.sheen(ctx, sp, -w / 2, -t / 2, w, t, lt, { every: 2.4, a: 0.6 }); sp(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, w / 2 - 6, -10, 20, 20, 6); ctx.fillStyle = METAL_D; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  // calipers: beam on the left, two jaws reaching over the slab, scale ticks on the beam
  const bx = -w / 2 - 90; rr(ctx, bx - 22, -330, 44, 660, 12); ctx.fillStyle = '#FFF4DC'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i <= 20; i++) { const y = -300 + i * 30; ctx.beginPath(); ctx.moveTo(bx + 22, y); ctx.lineTo(bx + 22 - (i % 5 ? 12 : 24), y); ctx.lineWidth = 3; ctx.stroke(); }
  for (const sg of [-1, 1]) { const y = sg * (t / 2 + gap) ; ctx.save(); ctx.translate(0, y); ctx.beginPath(); ctx.moveTo(bx - 30, 0); ctx.lineTo(w * 0.25, 0); ctx.lineTo(w * 0.25 - 40, sg * 46); ctx.lineTo(bx - 30, sg * 46); ctx.closePath(); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(bx - 20, sg * 8, w * 0.25 - bx - 10, sg * 6); ctx.restore(); }
  if (lt >= tc) { const f = clamp(1 - (lt - tc) / 0.6); ctx.save(); ctx.globalAlpha *= 0.7 * f + 0.3; ctx.strokeStyle = C.mari; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(w * 0.32, -t / 2 - 14); ctx.lineTo(w * 0.32, t / 2 + 14); ctx.stroke(); ctx.restore(); K.burst(ctx, lt, tc, { n: 8, r0: 40, r1: 130, size: 7, col: C.mari, seed: 9 }); }
  if (mm != null) { const v = lerp(mm * 4.5, mm, c), ly = -360; ctx.save(); rr(ctx, bx - 70, ly - 44, 140, 88, 14); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, bx - 56, ly - 30, 112, 60, 8); ctx.fillStyle = '#3B4A3F'; ctx.fill(); const blink = lt >= tc && lt < tc + 0.25 && Math.floor((lt - tc) * 16) % 2;
    if (!blink) { font(ctx, 44, 'head'); ctx.fillStyle = lt >= tc ? C.mari : '#C9E3C0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c <= 0 ? '--.-' : v.toFixed(lt >= tc ? 0 : 1), bx, ly + 2); } ctx.restore(); }
  if (label) txt(ctx, label, 0, 230, 56, C.ink);
  ctx.restore();
}

// magnetQ: marigold horseshoe magnet (ink-tipped poles) with field arcs and a red "?" (poster emotion `magnet`)
function magnetQ(ctx, lt, t0) {
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.5); ctx.save(); ctx.scale(e, e); ctx.rotate(-0.35 + 0.04 * Math.sin(lt * 2.2)); ctx.lineJoin = 'round';
  const shape = () => { ctx.beginPath(); ctx.moveTo(-110, 80); ctx.lineTo(-110, -10); ctx.arc(0, -10, 110, Math.PI, 0); ctx.lineTo(110, 80); ctx.lineTo(50, 80); ctx.lineTo(50, -10); ctx.arc(0, -10, 50, 0, Math.PI, true); ctx.lineTo(-50, 80); ctx.closePath(); };
  ctx.save(); ctx.translate(10, 14); shape(); ctx.fillStyle = 'rgba(21,19,18,0.22)'; ctx.fill(); ctx.restore();
  shape(); ctx.fillStyle = C.mari; ctx.fill(); K.hilite(ctx, shape, -110, -120, 220, 200, { top: 0.4, a: 0.3, shade: 0.1 });
  for (const sx of [-80, 80]) { rr(ctx, sx - 30, 80, 60, 50, 6); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
  shape(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.setLineDash([12, 11]); ctx.lineDashOffset = -lt * 60; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = C.ember; for (let k = 1; k <= 2; k++) { ctx.beginPath(); ctx.arc(0, 150, 60 + k * 32, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.translate(0, -40); ctx.rotate(0.35); font(ctx, 150, 'logo'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = '#FFFFFF'; ctx.strokeText('?', 0, -150); ctx.fillStyle = C.wreck; ctx.fillText('?', 0, -150); ctx.restore();
  ctx.restore();
}
Object.assign(K, { magSnap, magnetQ, dropTest, thinSide });
};
