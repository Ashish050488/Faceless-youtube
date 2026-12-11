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
Object.assign(K, { keyboardFull, mouseFold, speakerCube });
};
