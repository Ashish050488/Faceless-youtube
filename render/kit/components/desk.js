// kit component group 'desk': keyboards, mice, desk speakers. Our own flat drawings — no brand logos.
// keyboardFull: full-size keyboard, top view (~`w` × 0.37 w, (0,0) = centre): F-row, main block with long space bar,
//   nav cluster, arrow keys, number pad with tall + / Enter, 3 status LEDs. From `waveAt` a marigold light wave runs
//   left → right across the keys (repeats every 2.4 s). `mouse` adds a small mouse on the right; `receiver` draws a
//   USB nano receiver under the keyboard with 2.4 GHz arcs to keyboard + mouse from `linkAt`. `label` under it.
// mouseFold: folding travel mouse, side view (~`len` × 200, (0,0) = hinge on the desk line): two shell halves on a
//   centre hinge, arched (in use) ↔ flat (folded). `foldAt` flattens it, `unfoldAt` arches it again (spring), scroll
//   wheel + side button on the front half, a height bracket on the left shows the thickness change. `label` under it.
// speakerCube: small portable speaker, front view (~260 × 360 at s 1, (0,0) = centre): fabric grille with mesh dots,
//   woofer cone that pulses on the beat, RGB light ring around the cone (hue cycles) that powers down at `rgbOffAt`
//   (flicker → grey), top cap with buttons, strap loop, sound arcs while playing. `label` under it.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, spr, sheen, hilite, burst } = K;
const TAU = Math.PI * 2 - 1e-4;

// --- keyboardFull --------------------------------------------------------------------------------------------
const ROWS = [ // [width in key units, …]; 0 = gap. Main block = 15 u
  [1, 0.5, 1, 1, 1, 1, 0.5, 1, 1, 1, 1, 0.5, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];
function keyboardFull(ctx, lt, t0, { w = 900, waveAt = null, mouse = false, receiver = false, linkAt = null, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  const u = w / 23.4, h = u * 7.0, x0 = -w / 2, y0 = -h / 2, pad = u * 0.45, gap = u * 0.12;
  ctx.save(); ctx.scale(f, f);
  const bodyP = () => rr(ctx, x0, y0, w, h, u * 0.5);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 16; bodyP(); ctx.fillStyle = '#2A2624'; ctx.fill(); ctx.restore();
  hilite(ctx, bodyP, x0, y0, w, h, { a: 0.12, shade: 0.15 });
  const keys = [];
  const kx0 = x0 + pad, ky0 = y0 + pad + u * 0.25;
  ROWS.forEach((row, r) => { let x = kx0; const y = ky0 + r * u + (r > 0 ? u * 0.25 : 0);
    row.forEach((k, i) => { const blank = r === 0 && (i === 1 || i === 6 || i === 11); if (!blank) keys.push([x, y, k * u, u]); x += k * u; }); });
  const nx = kx0 + 15.4 * u; // nav cluster: 3×2 + arrows
  for (let c = 0; c < 3; c++) { keys.push([nx + c * u, ky0, u, u]); for (let r = 0; r < 2; r++) keys.push([nx + c * u, ky0 + (1 + r) * u + u * 0.25, u, u]); }
  keys.push([nx + u, ky0 + 4 * u + u * 0.25, u, u]); for (let c = 0; c < 3; c++) keys.push([nx + c * u, ky0 + 5 * u + u * 0.25, u, u]);
  const px = nx + 3.4 * u; // number pad 4 × 5, tall + and Enter, wide 0
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
    const y = ky0 + (1 + r) * u + u * 0.25;
    if (c === 3 && (r === 2 || r === 4)) continue;
    if (c === 3 && (r === 1 || r === 3)) { keys.push([px + c * u, y, u, 2 * u]); continue; }
    if (r === 4 && c === 1) continue;
    keys.push([px + c * u, y, r === 4 && c === 0 ? 2 * u : u, u]);
  }
  const span = w;
  for (const [x, y, kw, kh] of keys) {
    let lit = 0;
    if (waveAt !== null && lt > waveAt) { const q = ((lt - waveAt) % 2.4) / 0.9, pos = x0 + q * (span + 200) - 100; lit = clamp(1 - Math.abs(x + kw / 2 - pos) / (u * 2.2)); }
    rr(ctx, x + gap, y + gap, kw - 2 * gap, kh - 2 * gap, u * 0.16); ctx.fillStyle = '#151312'; ctx.fill();
    rr(ctx, x + gap * 1.6, y + gap * 1.2, kw - 3.2 * gap, kh - 3.4 * gap, u * 0.13); ctx.fillStyle = lit > 0.02 ? `rgba(255,178,36,${0.25 + 0.75 * lit})` : '#3A3532'; ctx.fill();
    if (lit < 0.5) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + gap * 2.6, y + gap * 2.4, Math.min(u * 0.22, kw * 0.2), u * 0.07); } // legend tick
  }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px + u * (1.2 + i * 0.8), ky0 + u * 0.45, u * 0.13, 0, TAU); ctx.fillStyle = (Math.floor(lt * 1.5) + i) % 3 === 0 ? C.mari : '#5E5750'; ctx.fill(); }
  bodyP(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  sheen(ctx, bodyP, x0, y0, w, h, lt, { every: 3.2, a: 0.22 });
  if (mouse) { ctx.save(); ctx.translate(w / 2 + u * 2.2, u * 0.4); miniMouse(ctx, u * 3.4); ctx.restore(); }
  if (receiver) {
    const rx = 0, ry = h / 2 + u * 2.2, la = linkAt !== null ? clamp((lt - linkAt) * 3) : 0;
    rr(ctx, rx - u * 0.9, ry - u * 0.45, u * 1.1, u * 0.9, u * 0.2); ctx.fillStyle = '#2A2624'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, rx + u * 0.2, ry - u * 0.32, u * 0.85, u * 0.64, u * 0.08); ctx.fillStyle = '#C9C2BA'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = C.ink; for (const d of [-0.12, 0.12]) ctx.fillRect(rx + u * 0.45, ry + d * u - u * 0.05, u * 0.3, u * 0.1);
    if (la > 0) for (const [tx, ty] of [[0, h / 2 - u * 0.2], ...(mouse ? [[w / 2 + u * 2.2, u * 1.4]] : [])]) {
      const ang = Math.atan2(ty - ry, tx - rx);
      for (let k = 0; k < 3; k++) { const ph = ((lt - linkAt) * 1.6 + k / 3) % 1;
        ctx.save(); ctx.globalAlpha = la * (1 - ph) * 0.9; ctx.beginPath(); ctx.arc(rx, ry, u * (0.9 + ph * 1.8), ang - 0.45, ang + 0.45); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
    }
  }
  ctx.restore();
  if (label) K.label(ctx, label, 0, h / 2 + 90 + (receiver ? u * 2.4 : 0), 60, C.ink, { a: clamp((lt - t0) * 4), align: 'center' });
}
function miniMouse(ctx, s) { // top view, s = length
  const p = () => { ctx.beginPath(); ctx.ellipse(0, 0, s * 0.31, s * 0.5, 0, 0, TAU); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; p(); ctx.fillStyle = '#2A2624'; ctx.fill(); ctx.restore();
  hilite(ctx, p, -s * 0.31, -s * 0.5, s * 0.62, s, { a: 0.18 });
  ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(0, -s * 0.08); ctx.moveTo(-s * 0.3, -s * 0.1); ctx.quadraticCurveTo(0, -s * 0.04, s * 0.3, -s * 0.1); ctx.lineWidth = 4; ctx.strokeStyle = '#151312'; ctx.stroke();
  rr(ctx, -s * 0.04, -s * 0.36, s * 0.08, s * 0.16, s * 0.04); ctx.fillStyle = '#8C847C'; ctx.fill();
  p(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
}

// --- mouseFold -----------------------------------------------------------------------------------------------
function mouseFold(ctx, lt, t0, { len = 620, foldAt = null, unfoldAt = null, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  let flat = 0; // 0 = arched, 1 = flat
  if (foldAt !== null && lt > foldAt) flat = clamp(spr(lt - foldAt, 12, 0.5), 0, 1.08);
  if (unfoldAt !== null && lt > unfoldAt) flat = flat * (1 - clamp(spr(lt - unfoldAt, 12, 0.5), 0, 1.08));
  const ang = lerp(0.30, 0.0, flat), half = len / 2, th = 34;
  ctx.save(); ctx.scale(f, f);
  ctx.beginPath(); ctx.moveTo(-half - 80, 4); ctx.lineTo(half + 80, 4); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(21,19,18,0.35)'; ctx.stroke(); // desk line
  ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(0, 6, half * 1.02, 12, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  const lift = Math.sin(ang) * half; // hinge height above the desk
  const halfShell = (s) => { // s = -1 back half, +1 front half; pivots at the hinge
    ctx.save(); ctx.translate(0, -lift); ctx.rotate(s * ang); ctx.scale(s, 1);
    const p = () => { ctx.beginPath(); ctx.moveTo(0, -th); ctx.lineTo(half - 40, -th); ctx.quadraticCurveTo(half + 6, -th, half + 6, -th / 2); ctx.quadraticCurveTo(half + 6, 0, half - 30, 0); ctx.lineTo(0, 0); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8; p(); ctx.fillStyle = '#2A2624'; ctx.fill(); ctx.restore();
    // chevron texture on the grip
    ctx.save(); p(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 4;
    for (let x = 20; x < half; x += 26) { ctx.beginPath(); ctx.moveTo(x, -th + 6); ctx.lineTo(x + 10, -th / 2); ctx.lineTo(x, -6); ctx.stroke(); }
    ctx.restore();
    hilite(ctx, p, 0, -th, half + 6, th, { a: 0.2, shade: 0.12 });
    p(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    if (s > 0) { // scroll wheel + side button on the front half
      rr(ctx, half * 0.55, -th - 16, 46, 20, 8); ctx.fillStyle = '#8C847C'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
      const sp = (lt * 4) % 1; ctx.fillStyle = '#151312'; for (let k = 0; k < 3; k++) ctx.fillRect(half * 0.55 + 8 + ((k / 3 + sp) % 1) * 30, -th - 13, 4, 14);
      rr(ctx, half * 0.25, -th / 2 - 6, 56, 12, 6); ctx.fillStyle = '#5E5750'; ctx.fill();
    }
    ctx.restore();
  };
  halfShell(-1); halfShell(1);
  ctx.beginPath(); ctx.arc(0, -lift - th / 2, 15, 0, TAU); ctx.fillStyle = '#5E5750'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // hinge
  ctx.beginPath(); ctx.arc(0, -lift - th / 2, 5, 0, TAU); ctx.fillStyle = C.mari; ctx.fill();
  // height bracket on the left: desk → top of the hinge
  const top = -lift - th - 6, bx = -half - 50;
  ctx.lineWidth = 6; ctx.strokeStyle = C.ember; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, top); ctx.moveTo(bx - 14, 0); ctx.lineTo(bx + 14, 0); ctx.moveTo(bx - 14, top); ctx.lineTo(bx + 14, top); ctx.stroke();
  if (foldAt !== null) burst(ctx, lt, foldAt + 0.15, { n: 8, r0: 60, r1: 150, size: 7, col: C.mari });
  ctx.restore();
  if (label) K.label(ctx, label, 0, 120, 60, C.ink, { a: clamp((lt - t0) * 4), align: 'center' });
}

// --- speakerCube ---------------------------------------------------------------------------------------------
function speakerCube(ctx, lt, t0, { pulseAt = null, rgbOffAt = null, waves = true, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  const bw = 260, bh = 330, x0 = -bw / 2, y0 = -bh / 2 + 20;
  const playing = pulseAt !== null ? lt > pulseAt : true;
  const beat = playing ? Math.pow(Math.max(0, Math.sin((lt - (pulseAt || 0)) * Math.PI * 2 * 1.9)), 6) : 0;
  const off = rgbOffAt !== null && lt > rgbOffAt, offQ = off ? clamp((lt - rgbOffAt) / 0.45) : 0;
  const flick = off && offQ < 1 ? (Math.sin((lt - rgbOffAt) * 70) > 0 ? 1 : 0.2) * (1 - offQ) : (off ? 0 : 1);
  ctx.save(); ctx.scale(f, f);
  // strap loop
  ctx.beginPath(); ctx.moveTo(-40, y0 + 6); ctx.bezierCurveTo(-40, y0 - 70, 40, y0 - 70, 40, y0 + 6); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = '#5E5750'; ctx.stroke();
  const bodyP = () => rr(ctx, x0, y0, bw, bh, 70);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.28)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18; bodyP(); ctx.fillStyle = '#3A3532'; ctx.fill(); ctx.restore();
  ctx.save(); bodyP(); ctx.clip(); // fabric mesh
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let y = y0 + 50; y < y0 + bh; y += 13) for (let x = x0 + ((y / 13) % 2 ? 6 : 0); x < x0 + bw; x += 13) ctx.fillRect(x, y, 4, 4);
  rr(ctx, x0, y0, bw, 46, 0); ctx.fillStyle = '#2A2624'; ctx.fill(); // top cap
  ctx.restore();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-50 + i * 50, y0 + 23, 9, 0, TAU); ctx.fillStyle = '#8C847C'; ctx.fill(); } // buttons
  hilite(ctx, bodyP, x0, y0, bw, bh, { a: 0.16, shade: 0.16 });
  // RGB ring + cone
  const cy = y0 + 46 + (bh - 46) / 2, R = 96, k = 1 + beat * 0.06;
  const hue = (lt * 90) % 360;
  if (flick > 0) { ctx.save(); ctx.globalAlpha = 0.45 * flick; ctx.beginPath(); ctx.arc(0, cy, R + 26, 0, TAU); ctx.fillStyle = `hsl(${hue},95%,60%)`; ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, cy, R + 10, 0, TAU); ctx.lineWidth = 14;
  if (flick > 0) { const g = ctx.createLinearGradient(-R, cy - R, R, cy + R); g.addColorStop(0, `hsl(${hue},95%,58%)`); g.addColorStop(0.5, `hsl(${(hue + 120) % 360},95%,58%)`); g.addColorStop(1, `hsl(${(hue + 240) % 360},95%,58%)`); ctx.strokeStyle = g; ctx.globalAlpha = 0.3 + 0.7 * flick; }
  else ctx.strokeStyle = '#5E5750';
  ctx.stroke(); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(0, cy); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = '#221F1D'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const r of [72, 50]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fillStyle = '#4A4440'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(-9, -10, 9, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  ctx.restore();
  bodyP(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  sheen(ctx, bodyP, x0, y0, bw, bh, lt, { every: 3.0, a: 0.22 });
  if (waves && playing) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const ph = ((lt - (pulseAt || 0)) * 0.9 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = (1 - ph) * 0.85; ctx.beginPath(); ctx.arc(s * (bw / 2 - 20), cy, 50 + ph * 90, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6);
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore();
  }
  if (rgbOffAt !== null) { ctx.save(); ctx.translate(0, cy); burst(ctx, lt, rgbOffAt, { n: 9, r0: R + 20, r1: R + 80, size: 7, col: C.stone }); ctx.restore(); }
  ctx.restore();
  if (label) K.label(ctx, label, 0, bh / 2 + 110, 60, C.ink, { a: clamp((lt - t0) * 4), align: 'center' });
}

// --- mmoMouse (sow047) -----------------------------------------------------------------------------------------
// Generic unbranded right-handed MMO mouse (no logo). (0,0) = centre of the shell, `len` = shell length.
//  view 'side': thumb side, front to the left; 3×4 thumb-button grid; `buttonsAt` lights the 12 buttons one by one
//    (counter bubble 0 → n); `weightsAt` opens a hatch in the base, two "10 G" pucks drop into slots and slide through
//    `configs` balance setups while a marigold balance dot slides along the shell (counter 1 → configs);
//    `dockAt` lowers the mouse onto a charging dock: magnetic snap ring, charge bolt, 2.4 GHz arcs from the dock.
//  view 'top': shell with two main buttons, wheel, RGB stripe; `hand` = flat palm outline resting on it;
//    `lenLabel` (e.g. "137 MM") = ember length bracket on its left (clear of the watermark).
const SHELL = '#2A2624', SHELL2 = '#3A3532';
function counterBubble(ctx, x, y, n, word, lt, t0) {
  const e = K.spr(lt - t0, 16, 0.55); if (e <= 0) return; const k = lerp(0.6, 1, e);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= clamp(e * 1.6);
  const p = () => rr(ctx, -95, -62, 190, 124, 40);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; p(); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
  hilite(ctx, p, -95, -62, 190, 124, { a: 0.3, shade: 0.1 }); p(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  font(ctx, 84, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 6);
  if (word) K.label(ctx, word, 0, 118, 44, C.ink, { align: 'center' });
  ctx.restore();
}
function mmoMouse(ctx, lt, t0, { view = 'side', len = 560, buttonsAt = null, weightsAt = null, configs = 5, dockAt = null, hand = false, handAt = null, lenLabel = '', counter = true, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  if (view === 'top') { mmoTop(ctx, lt, t0, len, { hand, handAt, lenLabel }); ctx.restore(); if (label) K.label(ctx, label, 0, len * 0.5 + 110, 60, C.ink, { a: clamp((lt - t0) * 4), align: 'center' }); return; }
  const h = len * 0.34, L2 = len / 2;
  // dock: mouse lowers onto it
  let dy = 0, dq = 0;
  if (dockAt !== null) { dq = clamp(K.spr(lt - dockAt, 11, 0.55), 0, 1.06); dy = lerp(-90, 0, dq); if (lt < dockAt) dy = -90;
    const by = h * 0.5 + 6; // dock plinth under the base
    const dp = () => rr(ctx, -L2 * 1.08, by, len * 1.08, 58, 26);
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 12; dp(); ctx.fillStyle = SHELL2; ctx.fill(); ctx.restore();
    hilite(ctx, dp, -L2 * 1.08, by, len * 1.08, 58, { a: 0.18, shade: 0.15 }); dp(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    const on = lt > dockAt + 0.25; // pogo pad + status LED
    rr(ctx, -60, by + 4, 120, 14, 7); ctx.fillStyle = on ? C.mari : '#8C847C'; ctx.fill();
    ctx.beginPath(); ctx.arc(L2 * 0.85, by + 30, 9, 0, TAU); ctx.fillStyle = on ? (Math.sin(lt * 6) > 0 ? C.mari : '#FFD27A') : '#5E5750'; ctx.fill();
    if (on) { const q = lt - dockAt - 0.25;
      for (let k = 0; k < 2; k++) { const ph = (q * 0.9 + k * 0.5) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.8; ctx.beginPath(); ctx.ellipse(0, by + 8, 80 + ph * 260, 14 + ph * 40, 0, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
      for (let k = 0; k < 3; k++) { const ph = (q * 1.3 + k / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * 0.9; ctx.beginPath(); ctx.arc(L2 * 1.08, by + 29, 30 + ph * 110, -0.7, 0.7); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.restore(); }
      burst(ctx, lt, dockAt + 0.22, { n: 9, r0: 70, r1: 170, size: 7, col: C.mari }); }
  }
  ctx.save(); ctx.translate(0, dy);
  // shell profile: low front (left), hump towards the rear, flat base
  const P = () => { ctx.beginPath(); ctx.moveTo(-L2 + 20, h * 0.5); ctx.lineTo(L2 - 40, h * 0.5); ctx.quadraticCurveTo(L2 + 8, h * 0.5, L2, h * 0.12);
    ctx.bezierCurveTo(L2 - 10, -h * 0.55, L2 * 0.25, -h * 0.62, -L2 * 0.25, -h * 0.32); ctx.quadraticCurveTo(-L2 * 0.8, -h * 0.12, -L2, h * 0.1); ctx.quadraticCurveTo(-L2 - 6, h * 0.5, -L2 + 20, h * 0.5); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.28)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14; P(); ctx.fillStyle = SHELL; ctx.fill(); ctx.restore();
  ctx.save(); P(); ctx.clip(); // skirt + RGB strip along the top edge
  ctx.fillStyle = '#151312'; ctx.fillRect(-L2 - 10, h * 0.36, len + 20, h * 0.2);
  const hue = (lt * 80) % 360, g = ctx.createLinearGradient(-L2, 0, L2, 0); g.addColorStop(0, `hsl(${hue},90%,58%)`); g.addColorStop(0.5, `hsl(${(hue + 120) % 360},90%,58%)`); g.addColorStop(1, `hsl(${(hue + 240) % 360},90%,58%)`);
  ctx.globalAlpha = 0.55; ctx.fillStyle = g; ctx.fillRect(-L2 - 10, h * 0.30, len + 20, 10); ctx.restore();
  hilite(ctx, P, -L2, -h * 0.62, len, h * 1.12, { a: 0.2, shade: 0.15 });
  // thumb panel: 3 rows × 4 buttons
  const gx = -L2 * 0.42, gy = -h * 0.2, bw = len * 0.095, bh = h * 0.14, gp = 10, panW = 4 * bw + 5 * gp, panH = 3 * bh + 4 * gp;
  const pp = () => rr(ctx, gx - gp, gy - gp, panW, panH, 18);
  pp(); ctx.fillStyle = '#1E1B19'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  let lit = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, on = buttonsAt !== null && lt >= buttonsAt + i * 0.085; if (on) lit++;
    const x = gx + c * (bw + gp), y = gy + r * (bh + gp), e = on ? clamp(K.spr(lt - buttonsAt - i * 0.085, 20, 0.5), 0, 1.1) : 0;
    ctx.save(); ctx.translate(x + bw / 2, y + bh / 2); const k = on ? lerp(0.8, 1, Math.min(e, 1)) : 1; ctx.scale(k, k);
    rr(ctx, -bw / 2, -bh / 2, bw, bh, 9); ctx.fillStyle = on ? C.mari : '#4A4440'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = on ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.12)'; ctx.fillRect(-bw / 2 + 7, -bh / 2 + 5, bw * 0.45, 4);
    if (on && e < 1) { ctx.save(); ctx.globalAlpha = (1 - e) * 0.8; ctx.beginPath(); ctx.arc(0, 0, bw * (0.6 + (1 - e)), 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
    ctx.restore(); }
  // main button seam + wheel (front top)
  ctx.beginPath(); ctx.moveTo(-L2 * 0.78, -h * 0.08); ctx.quadraticCurveTo(-L2 * 0.4, -h * 0.36, -L2 * 0.05, -h * 0.47); ctx.lineWidth = 4; ctx.strokeStyle = '#151312'; ctx.stroke();
  rr(ctx, -L2 * 0.55, -h * 0.46, 54, 22, 10); ctx.fillStyle = '#8C847C'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  P(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  sheen(ctx, P, -L2, -h * 0.62, len, h * 1.12, lt, { every: 3.0, a: 0.2 });
  let setupN = 0, setupT = null;
  // weight slots in the base + pucks
  const slots = [-0.32, 0, 0.3].map(u => u * len);
  if (weightsAt !== null) {
    const op = clamp((lt - weightsAt) / 0.25);
    for (const sx of slots) { rr(ctx, sx - 40, h * 0.5 - 12, 80, 16, 6); ctx.fillStyle = op > 0 ? '#151312' : SHELL; ctx.fill(); ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.strokeStyle = op > 0 ? C.mari : '#5E5750'; ctx.stroke(); ctx.setLineDash([]); }
    const CF = [[-0.32, -0.32], [-0.32, 0], [0, 0], [0, 0.3], [0.3, 0.3]].slice(0, configs);
    const t1 = weightsAt + 0.75, step = 0.42, ci = lt < t1 ? 0 : Math.min(configs - 1, Math.floor((lt - t1) / step)), ce = lt < t1 ? 1 : clamp(K.spr(lt - t1 - ci * step, 16, 0.6), 0, 1.05);
    const prev = CF[Math.max(0, ci - 1)], cur = CF[ci];
    const pos = [0, 1].map(j => lerp(ci ? prev[j] : cur[j], cur[j], ci ? ce : 1) * len);
    for (let j = 0; j < 2; j++) { const td = weightsAt + 0.15 + j * 0.18, fe = lt < td ? 0 : clamp(K.spr(lt - td, 14, 0.5), 0, 1.08);
      if (fe <= 0) continue; const stack = cur[0] === cur[1] && j === 1 ? -30 : 0;
      const py = lerp(-h - 160, h * 0.5 - 4 + stack, fe), px = pos[j];
      ctx.save(); ctx.translate(px, py); const pk = () => rr(ctx, -46, -16, 92, 32, 12);
      ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; pk(); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
      hilite(ctx, pk, -46, -16, 92, 32, { a: 0.35, shade: 0.12 }); pk(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      font(ctx, 24, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('10 G', 0, 2); ctx.restore();
      if (fe >= 1) burst(ctx, lt, td + 0.12, { n: 6, r0: 30, r1: 80, size: 5, col: C.mari }); }
    if (lt >= t1 - 0.1) { // balance dot riding the top of the shell + dashed plumb line
      const cg = (pos[0] + pos[1]) / 2 * 0.9, a = clamp((lt - t1 + 0.1) * 5), cy = -h * 0.62 - 40;
      ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(cg, cy + 20); ctx.lineTo(cg, h * 0.5); ctx.lineWidth = 4; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cg, cy, 20, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(cg, cy, 30 + 6 * Math.sin(lt * 7), 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.restore(); }
    if (counter && lt >= t1) { setupN = ci + 1; setupT = t1; }
  }
  ctx.restore(); ctx.restore();
  if (setupT !== null) counterBubble(ctx, L2 + 20, -h - 80, setupN, 'SETUP', lt, setupT);
  if (buttonsAt !== null && counter && lt >= buttonsAt) counterBubble(ctx, L2 + 20, -h - 80, lit, 'BUTTONS', lt, buttonsAt);
  if (label) K.label(ctx, label, 0, h * 0.5 + (dockAt !== null ? 160 : 110), 60, C.ink, { a: clamp((lt - t0) * 4), align: 'center' });
}
function mmoTop(ctx, lt, t0, len, { hand, handAt, lenLabel }) {
  const w = len * 0.62, L2 = len / 2;
  const P = () => { ctx.beginPath(); ctx.moveTo(-w * 0.36, -L2 * 0.92); ctx.quadraticCurveTo(0, -L2 * 1.06, w * 0.38, -L2 * 0.9);
    ctx.bezierCurveTo(w * 0.62, -L2 * 0.2, w * 0.55, L2 * 0.7, w * 0.2, L2); ctx.quadraticCurveTo(-w * 0.1, L2 * 1.06, -w * 0.38, L2 * 0.82);
    ctx.bezierCurveTo(-w * 0.62, L2 * 0.4, -w * 0.62, -L2 * 0.3, -w * 0.36, -L2 * 0.92); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.28)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14; P(); ctx.fillStyle = SHELL; ctx.fill(); ctx.restore();
  hilite(ctx, P, -w / 2, -L2, w, len, { a: 0.2, shade: 0.15 });
  ctx.beginPath(); ctx.moveTo(0, -L2 * 1.0); ctx.lineTo(0, -L2 * 0.25); ctx.moveTo(-w * 0.45, -L2 * 0.25); ctx.quadraticCurveTo(0, -L2 * 0.15, w * 0.48, -L2 * 0.25); ctx.lineWidth = 5; ctx.strokeStyle = '#151312'; ctx.stroke();
  rr(ctx, -16, -L2 * 0.78, 32, L2 * 0.32, 14); ctx.fillStyle = '#8C847C'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  const hue = (lt * 80) % 360; ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(0, L2 * 0.45, w * 0.16, L2 * 0.12, 0, 0, TAU); ctx.fillStyle = `hsl(${hue},90%,58%)`; ctx.fill(); ctx.restore();
  P(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); sheen(ctx, P, -w / 2, -L2, w, len, lt, { every: 3.0, a: 0.2 });
  if (hand) { const ha = handAt === null ? 1 : clamp(K.spr(lt - handAt, 12, 0.6), 0, 1.05); if (ha > 0) { ctx.save(); ctx.translate(0, lerp(L2 * 0.9, 0, ha)); ctx.globalAlpha *= clamp(ha * 1.5) * 0.82;
    ctx.beginPath(); ctx.ellipse(0, L2 * 0.55, w * 0.62, L2 * 0.62, 0, 0, TAU); // palm
    const fx = [-0.42, -0.14, 0.14, 0.4], fl = [0.62, 0.86, 0.9, 0.7];
    ctx.fillStyle = '#F2C9A8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    fx.forEach((x, i) => { rr(ctx, x * w - w * 0.12, L2 * 0.2 - fl[i] * L2, w * 0.24, fl[i] * L2 + 30, w * 0.12); ctx.fillStyle = '#F2C9A8'; ctx.fill(); ctx.stroke(); });
    ctx.save(); ctx.rotate(-0.7); rr(ctx, -w * 0.95, L2 * 0.1, w * 0.26, L2 * 0.6, w * 0.13); ctx.restore(); ctx.fillStyle = '#F2C9A8'; ctx.fill(); ctx.stroke(); // thumb
    ctx.restore(); } }
  if (lenLabel) { const bx = -(w * 0.62 + 60), a = clamp((lt - t0 - 0.3) * 4); ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 6; ctx.strokeStyle = C.ember; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, -L2); ctx.lineTo(bx, L2); ctx.moveTo(bx - 16, -L2); ctx.lineTo(bx + 16, -L2); ctx.moveTo(bx - 16, L2); ctx.lineTo(bx + 16, L2); ctx.stroke();
    ctx.save(); ctx.translate(bx - 50, 0); ctx.rotate(-Math.PI / 2); K.label(ctx, lenLabel, 0, 18, 52, C.ember, { align: 'center' }); ctx.restore(); ctx.restore(); }
}
Object.assign(K, { keyboardFull, mouseFold, speakerCube, mmoMouse });
};
