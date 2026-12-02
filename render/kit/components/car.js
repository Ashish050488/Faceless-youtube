// kit component group 'car': tyres, inflators, car sockets. Drawn around (0,0) at 1080 scale; render.js places them
// with x, y, s. tyreGauge (round tyre-pressure dial on a hose: 270° scale, red LOW zone, needle sweeps/drops, optional
// digital readout that rolls with the needle) · carSocket (12 V accessory socket on a dash panel, side cut-away; plug
// with cable slides in at plugAt, LED ring lights, current dots run up the cable) · tyreNail (tyre tread section; nail
// hammers in at nailAt, air puffs leak out from leakAt; optional marigold "air in" arrow at inAt that can't keep up).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const TAU = Math.PI * 2 - 1e-4;

// tyreGauge: r = dial radius (default 220). Scale 0..max over 270° (from 135° to 405°). `low` = end of the red zone.
// Needle: starts at `from`, moves to `value` at `moveAt` over `dur` (spring if rising, ease if dropping).
// readout: true = digital value under the hub rolls with the needle (+ `unit`). label under the hose.
function tyreGauge(ctx, lt, t0, { r = 220, max = 150, low = 25, from = 0, value = 0, moveAt = null, dur = 0.9, readout = false, unit = 'PSI', label = '', ticks = [0, 150] } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.55);
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(40, 0, clamp(e))); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const a0 = Math.PI * 0.75, span = Math.PI * 1.5, A = v => a0 + span * clamp(v / max);
  // hose + chuck under the dial (drawn first, the dial sits on top)
  ctx.beginPath(); ctx.moveTo(0, r + 10); ctx.bezierCurveTo(0, r + 110, 120, r + 90, 140, r + 170); ctx.lineWidth = 34; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 20; ctx.strokeStyle = '#3A3633'; ctx.stroke();
  ctx.save(); ctx.translate(140, r + 170); ctx.rotate(0.35); rr(ctx, -26, 0, 52, 80, 10); ctx.fillStyle = '#C9C1B8'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const yy of [20, 38, 56]) { ctx.beginPath(); ctx.moveTo(-26, yy); ctx.lineTo(26, yy); ctx.lineWidth = 4; ctx.stroke(); } ctx.restore();
  // body: shadow, bezel, face
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, TAU); ctx.fillStyle = '#5C5650'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r + 12, Math.PI * 1.05, Math.PI * 1.6); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); // bezel highlight
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  // red LOW zone + green-free scale band (palette: wreck for low, marigold rim for the normal range)
  ctx.beginPath(); ctx.arc(0, 0, r - 30, A(0), A(low)); ctx.lineWidth = 26; ctx.lineCap = 'butt'; ctx.strokeStyle = C.wreck; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 30, A(low), A(max)); ctx.strokeStyle = '#EFE6D6'; ctx.stroke(); ctx.lineCap = 'round';
  const nT = 30; for (let i = 0; i <= nT; i++) { const a = A(max * i / nT), big = i % 10 === 0, l = big ? 34 : i % 5 ? 14 : 22;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 12), Math.sin(a) * (r - 12)); ctx.lineTo(Math.cos(a) * (r - 12 - l), Math.sin(a) * (r - 12 - l)); ctx.lineWidth = big ? 7 : 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
  font(ctx, Math.round(r * 0.15), 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const v of ticks) { const a = A(v); ctx.fillText(String(v), Math.cos(a) * (r - 76), Math.sin(a) * (r - 76)); }
  font(ctx, Math.round(r * 0.11), 'bold'); ctx.fillStyle = C.wreck; { const a = A(low * 0.5); ctx.save(); ctx.translate(Math.cos(a) * (r - 30), Math.sin(a) * (r - 30)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = C.ink; ctx.fillText('LOW', 0, 1); ctx.restore(); }
  font(ctx, Math.round(r * 0.1), 'bold'); ctx.fillStyle = C.ink; ctx.fillText(unit, 0, -r * 0.34);
  // needle value
  let v = from; if (moveAt != null && lt > moveAt) { const q = (lt - moveAt) / dur; v = value >= from ? lerp(from, value, q >= 1.4 ? 1 : K.spr(q * dur, 9, 0.5)) : lerp(from, value, easeInOut(q)); }
  if (moveAt != null && lt > moveAt + dur && value < from) v = value + Math.sin((lt - moveAt) * 16) * Math.exp(-(lt - moveAt - dur) * 5) * max * 0.006; // drop: small wobble at the bottom
  v = clamp(v, 0, max * 1.03); const na = A(v), nx = Math.cos(na), ny = Math.sin(na);
  ctx.beginPath(); ctx.moveTo(-nx * 40 + 7, -ny * 40 + 9); ctx.lineTo(nx * (r - 44) + 7, ny * (r - 44) + 9); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(21,19,18,0.18)'; ctx.stroke(); // needle shadow
  ctx.beginPath(); ctx.moveTo(-nx * 40, -ny * 40); ctx.lineTo(nx * (r - 44), ny * (r - 44)); ctx.lineWidth = 11; ctx.strokeStyle = v <= low ? C.wreck : C.ember; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fillStyle = C.mari; ctx.fill();
  if (readout) { const rw = r * 0.78, rh = r * 0.3, ry = r * 0.42; rr(ctx, -rw / 2, ry - rh / 2, rw, rh, 12); ctx.fillStyle = '#22262E'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    font(ctx, Math.round(rh * 0.7), 'head'); ctx.fillStyle = '#9FD8FF'; ctx.textAlign = 'center'; ctx.fillText(String(Math.round(clamp(v, 0, max))), 0, ry + 2); }
  ctx.beginPath(); ctx.arc(0, 0, r - 6, Math.PI * 1.1, Math.PI * 1.38); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(); // glass glint
  K.sheen(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); }, -r, -r, 2 * r, 2 * r, lt - t0, { every: 3.2, a: 0.3 });
  ctx.restore();
  if (label) { font(ctx, 52, 'head'); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0 + 0.1, 0.25); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, r + 300); ctx.restore(); }
}

// carSocket: (0,0) = socket mouth. Panel on the left (x −300…−160), socket barrel into it; plug waits 230 px out, slides in from the right.
function carSocket(ctx, lt, t0, { plugAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.55);
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(40, 0, clamp(e))); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // dash panel (cut-away)
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rr(ctx, -330, -170, 150, 340, 26); ctx.fillStyle = '#3A3633'; ctx.fill(); ctx.restore();
  rr(ctx, -330, -170, 150, 340, 26); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, -318, -158, 40, 316, 16); ctx.fill();
  // socket barrel: outer sleeve + inner bore + centre contact
  rr(ctx, -250, -78, 250, 156, 14); ctx.fillStyle = '#5C5650'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, -236, -54, 236, 108, 8); ctx.fillStyle = '#2B2826'; ctx.fill();
  rr(ctx, -250, -20, 26, 40, 6); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); // + centre contact
  rr(ctx, -8, -92, 22, 184, 8); ctx.fillStyle = '#8C847C'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke(); // mouth ring
  // plug: travels from x +420 to fully seated
  const q = plugAt == null ? 0 : clamp(easeOut(prog(lt, plugAt, plugAt + 0.32))), px = lerp(230, 0, q), seated = plugAt != null && lt >= plugAt + 0.32;
  const kick = seated ? Math.exp(-(lt - plugAt - 0.32) * 14) * Math.sin((lt - plugAt - 0.32) * 40) * 6 : 0;
  ctx.save(); ctx.translate(px + kick, 0);
  ctx.beginPath(); ctx.moveTo(250, 0); ctx.bezierCurveTo(360, 0, 380, 120, 470, 140); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#3A3633'; ctx.stroke(); // cable
  if (seated) for (let k = 0; k < 4; k++) { const u = ((lt - plugAt) * 1.6 + k / 4) % 1, bx = lerp(470, 250, u), by = u < 0.5 ? lerp(140, 70, u * 2) : lerp(70, 0, u * 2 - 1); ctx.beginPath(); ctx.arc(bx, by, 7, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); }
  rr(ctx, -222, -46, 230, 92, 16); ctx.fillStyle = '#4A4643'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); // plug barrel (goes inside)
  ctx.beginPath(); ctx.moveTo(-222, -20); ctx.lineTo(-250, -12); ctx.lineTo(-250, 12); ctx.lineTo(-222, 20); ctx.closePath(); ctx.fillStyle = '#C9C1B8'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); // tip contact
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-150, s * 46); ctx.quadraticCurveTo(-110, s * 64, -70, s * 46); ctx.lineWidth = 6; ctx.strokeStyle = '#C9C1B8'; ctx.stroke(); } // side springs
  rr(ctx, 8, -70, 250, 140, 30); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); // grip
  K.hilite(ctx, () => rr(ctx, 8, -70, 250, 140, 30), 8, -70, 250, 140, { a: 0.14, shade: 0.12 });
  for (const gx of [150, 180, 210]) { ctx.beginPath(); ctx.moveTo(gx, -50); ctx.lineTo(gx, 50); ctx.lineWidth = 5; ctx.strokeStyle = '#5C5650'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(70, 0, 22, 0, TAU); ctx.fillStyle = seated ? C.mari : '#5C5650'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); // LED
  if (seated) { ctx.save(); ctx.globalAlpha *= 0.35 + 0.15 * Math.sin((lt - plugAt) * 8); ctx.beginPath(); ctx.arc(70, 0, 46, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
  ctx.restore();
  if (plugAt != null) K.burst(ctx, lt, plugAt + 0.32, { n: 8, r0: 40, r1: 120, size: 7, col: C.mari });
  ctx.restore();
  if (label) { font(ctx, 56, 'head'); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0 + 0.1, 0.25); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 250); ctx.restore(); }
}

// tyreNail: tread section ~ w wide, (0,0) = top of the tread at the middle. Nail drops in at nailAt (hammered, burst);
// air puffs leak from leakAt (alpha ≤ 0.45); inAt = marigold "air in" arrow from the left that pulses while air leaks.
function tyreNail(ctx, lt, t0, { w = 820, nailAt = null, leakAt = null, inAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.55), hw = w / 2, sag = 70;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(40, 0, clamp(e))); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const arcY = x => sag * (x / hw) * (x / hw); // tread top curves down at the ends (part of a big wheel)
  const band = (top, bot) => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = -hw + w * i / 40; i ? ctx.lineTo(x, top + arcY(x)) : ctx.moveTo(x, top + arcY(x)); } for (let i = 40; i >= 0; i--) { const x = -hw + w * i / 40; ctx.lineTo(x, bot + arcY(x)); } ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; band(0, 300); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.restore();
  band(110, 300); ctx.fillStyle = '#3A3633'; ctx.fill(); // sidewall
  band(230, 300); ctx.fillStyle = '#8C847C'; ctx.fill(); // rim edge
  ctx.save(); band(0, 110); ctx.clip(); // tread blocks with grooves
  for (let x = -hw - 40; x < hw + 40; x += 92) { ctx.beginPath(); ctx.moveTo(x, -10 + arcY(x)); ctx.lineTo(x + 30, 50 + arcY(x)); ctx.lineTo(x, 120 + arcY(x)); ctx.lineWidth = 14; ctx.strokeStyle = '#151312'; ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-hw, -20, w, 34); ctx.restore();
  band(0, 300); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const x of [-hw * 0.55, 0, hw * 0.55]) for (const d of [-34, 0, 34]) { ctx.beginPath(); ctx.moveTo(x + d - 12, 165 + arcY(x + d)); ctx.lineTo(x + d + 12, 165 + arcY(x + d)); ctx.lineWidth = 6; ctx.strokeStyle = '#5C5650'; ctx.stroke(); } // sidewall moulding
  // air in (marigold arrow from the left into the valve side)
  if (inAt != null && lt >= inAt) { const ie = K.spr(lt - inAt, 14, 0.55), pulse = 1 + 0.05 * Math.sin((lt - inAt) * 9); ctx.save(); ctx.translate(-hw - 10 + lerp(-60, 0, ie), 170); ctx.scale(pulse, pulse); ctx.globalAlpha *= clamp((lt - inAt) / 0.12);
    ctx.beginPath(); ctx.moveTo(-150, -26); ctx.lineTo(-40, -26); ctx.lineTo(-40, -56); ctx.lineTo(20, 0); ctx.lineTo(-40, 56); ctx.lineTo(-40, 26); ctx.lineTo(-150, 26); ctx.closePath(); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  // nail: hammered from above
  const nx = hw * 0.18, ny = arcY(nx);
  if (nailAt != null && lt >= nailAt - 0.25) { const q = clamp(easeOut(prog(lt, nailAt - 0.25, nailAt))), depth = lerp(-220, 0, q);
    ctx.save(); ctx.translate(nx, ny + depth); ctx.rotate(0.22);
    rr(ctx, -9, -150, 18, 210, 4); ctx.fillStyle = '#C9C1B8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // shank (part of it buried)
    rr(ctx, -42, -168, 84, 22, 8); ctx.fillStyle = '#D9D4CC'; ctx.fill(); ctx.stroke(); // head
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-4, -140, 5, 150); ctx.restore();
    if (q >= 1) { K.burst(ctx, lt, nailAt, { n: 9, r0: 30, r1: 130, size: 8, col: C.ink }); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(nx - 30, ny - 4); ctx.lineTo(nx - 6, ny + 22); ctx.lineTo(nx + 22, ny - 2); ctx.lineWidth = 5; ctx.strokeStyle = C.wreck; ctx.globalAlpha *= clamp((lt - nailAt) / 0.1); ctx.stroke(); ctx.restore(); } // crack mark
  // leak puffs: rise and drift out of the nail hole
  if (leakAt != null && lt >= leakAt) for (let k = 0; k < 6; k++) { const u = ((lt - leakAt) * 0.9 + k / 6) % 1; if (lt - leakAt < k * 0.12) continue;
    const px = nx + 40 + u * 230 + Math.sin(u * 7 + k) * 16, py = ny - 30 - u * 230, rad = 18 + u * 44;
    ctx.save(); ctx.globalAlpha *= 0.42 * (1 - u); ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.stone; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  if (label) { font(ctx, 52, 'head'); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0 + 0.1, 0.25); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 400); ctx.restore(); }
}

Object.assign(K, { tyreGauge, carSocket, tyreNail });
};
