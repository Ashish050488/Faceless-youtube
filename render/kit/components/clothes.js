// kit component group 'clothes': fabric care (sow042). render.js places them with x, y, s.
// sweater (knit crew-neck with grey pills that wobble; `shaveAt` = a shaver sweep clears them + sparkles; `split` = pilled
// left half / clean right half for posters) · bladeWheel (n-blade steel rotor: blades count up 1…n, then spin up with
// motion blur). Own flat drawings, no brand marks.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const rnd = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const txt = (ctx, t, x, y, px, col) => { font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); };
// 4-point sparkle star, size r, at (x, y)
function sparkle(ctx, x, y, r, col = '#FFFFFF') {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.28, Math.sin(a + Math.PI / 4) * r * 0.28); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
// one fuzz pill: cluster of 5 grey blobs + ink outline, radius r
function pill(ctx, x, y, r, seed, wob) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1 + wob, 1 - wob * 0.6);
  const blobs = [[0, 0, 1]]; for (let k = 0; k < 5; k++) { const a = k * 1.26 + seed; blobs.push([Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.5, 0.55 + 0.2 * rnd(k, seed)]); }
  ctx.beginPath(); for (const [bx, by, br] of blobs) { ctx.moveTo(bx + r * br * 0.62, by); ctx.arc(bx, by, r * br * 0.62, 0, Math.PI * 2 - 1e-4); }
  ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = '#A8A29C'; ctx.fill();
  ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.22, r * 0.26, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); // fluff highlight
  ctx.strokeStyle = 'rgba(21,19,18,0.45)'; ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { const a = k * 1.6 + seed; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); ctx.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); ctx.stroke(); } // stray fibres
  ctx.restore();
}
// sweater: height `size` (≈ 0.95 × width incl. sleeves), centre (0,0). col = knit colour. Pills placed by seed inside the body/sleeves.
function sweater(ctx, lt, t0, { size = 520, col = '#E9A27C', n = 16, shaveAt = null, sweep = 0.9, split = false, clean = false, label = '' } = {}) {
  if (lt < t0) return; const h = size, w = size * 0.78, sl = size * 0.3; // body half-width w/2, sleeve length
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const path = () => { ctx.beginPath();
    ctx.moveTo(-w * 0.18, -h * 0.47); ctx.quadraticCurveTo(0, -h * 0.36, w * 0.18, -h * 0.47); // neck
    ctx.lineTo(w * 0.42, -h * 0.42); ctx.lineTo(w * 0.5 + sl * 0.95, h * 0.18); ctx.lineTo(w * 0.5 + sl * 0.62, h * 0.27); // right sleeve
    ctx.lineTo(w * 0.47, -h * 0.08); ctx.lineTo(w * 0.47, h * 0.47); ctx.lineTo(-w * 0.47, h * 0.47); ctx.lineTo(-w * 0.47, -h * 0.08);
    ctx.lineTo(-w * 0.5 - sl * 0.62, h * 0.27); ctx.lineTo(-w * 0.5 - sl * 0.95, h * 0.18); ctx.lineTo(-w * 0.42, -h * 0.42); ctx.closePath(); };
  // drop shadow + knit body
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; path(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  ctx.save(); path(); ctx.clip();
  ctx.strokeStyle = 'rgba(21,19,18,0.16)'; ctx.lineWidth = 3; // knit stitches: rows of little Vs
  for (let y = -h * 0.42; y < h * 0.47; y += 26) for (let x = -w * 0.5 - sl; x < w * 0.5 + sl; x += 22) { ctx.beginPath(); ctx.moveTo(x - 7, y - 6); ctx.lineTo(x, y + 6); ctx.lineTo(x + 7, y - 6); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(21,19,18,0.22)'; ctx.lineWidth = 4; for (const cx of [-w * 0.16, w * 0.16]) { ctx.beginPath(); for (let y = -h * 0.36; y < h * 0.4; y += 8) ctx.lineTo(cx + 9 * Math.sin(y / 18), y); ctx.stroke(); } // two cable ribs
  ctx.restore();
  K.hilite(ctx, path, -w / 2 - sl, -h / 2, w + 2 * sl, h, { a: 0.18, shade: 0.06 });
  // ribbed hem + cuffs + collar
  const rib = (x0, y0, x1, y1, x2, y2, x3, y3) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(21,19,18,0.12)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(21,19,18,0.3)'; for (let k = 1; k < 12; k++) { const u = k / 12; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, u), lerp(y0, y1, u)); ctx.lineTo(lerp(x3, x2, u), lerp(y3, y2, u)); ctx.stroke(); } ctx.restore(); };
  rib(-w * 0.47, h * 0.39, w * 0.47, h * 0.39, w * 0.47, h * 0.47, -w * 0.47, h * 0.47);
  for (const s of [-1, 1]) rib(s * (w * 0.5 + sl * 0.86), h * 0.1, s * (w * 0.5 + sl * 0.95), h * 0.18, s * (w * 0.5 + sl * 0.62), h * 0.27, s * (w * 0.5 + sl * 0.56), h * 0.2);
  path(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.18, -h * 0.47); ctx.quadraticCurveTo(0, -h * 0.36, w * 0.18, -h * 0.47); ctx.quadraticCurveTo(0, -h * 0.3, -w * 0.18, -h * 0.47); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(21,19,18,0.14)'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); // collar
  K.sheen(ctx, path, -w / 2 - sl, -h / 2, w + 2 * sl, h, lt, { every: 3.4, a: 0.25, phase: 0.4 });
  // pills: body grid + a few on the sleeves; shave sweep goes top → bottom
  const sy = shaveAt === null ? null : lerp(-h * 0.55, h * 0.55, easeInOut(clamp((lt - shaveAt) / sweep)));
  for (let i = 0; i < n; i++) {
    let px, py; if (i < n - 4) { const cols = 4, r_ = Math.floor(i / cols), c_ = i % cols; px = lerp(-w * 0.36, w * 0.36, (c_ + 0.5 * (r_ % 2) + 0.15 * rnd(i, 3)) / cols); py = lerp(-h * 0.26, h * 0.32, (r_ + 0.3 * rnd(i, 7)) / Math.ceil((n - 4) / cols)); }
    else { const s = i % 2 ? 1 : -1, u = 0.35 + 0.35 * Math.floor((i - (n - 4)) / 2); px = s * lerp(w * 0.46, w * 0.5 + sl * 0.7, u); py = lerp(-h * 0.36, h * 0.12, u); }
    if (clean || (split && px > 0)) continue;
    const r = 16 + 9 * rnd(i, 11), appear = K.spr(lt - t0 - 0.15 - i * 0.03, 14, 0.55); if (appear <= 0) continue;
    let k = 1; if (sy !== null && py < sy) { const passT = shaveAt + sweep * clamp((py + h * 0.55) / (h * 1.1)); k = 1 - clamp((lt - passT) / 0.12); if (k <= 0) { ctx.save(); ctx.translate(px, py); K.burst(ctx, lt, passT, { n: 6, r0: 6, r1: 46, size: 5, col: '#A8A29C', seed: i }); ctx.restore(); continue; } }
    pill(ctx, px, py, r * appear * k, i, 0.06 * Math.sin(lt * 7 + i * 1.7));
  }
  if (split) { ctx.save(); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(21,19,18,0.55)'; ctx.beginPath(); ctx.moveTo(0, -h * 0.38); ctx.lineTo(0, h * 0.46); ctx.stroke(); ctx.restore(); }
  // shaver band (marigold, with mesh dots) riding the sweep line, then sparkles on the clean knit
  if (sy !== null && lt < shaveAt + sweep + 0.12) { const a = clamp((lt - shaveAt) / 0.08) * clamp((shaveAt + sweep + 0.12 - lt) / 0.12);
    ctx.save(); ctx.globalAlpha *= a; path(); ctx.clip(); ctx.fillStyle = 'rgba(255,178,36,0.35)'; ctx.fillRect(-w, sy - 70, 2 * w, 70); ctx.restore();
    ctx.save(); ctx.globalAlpha *= a; rr(ctx, -w * 0.62, sy - 22, w * 1.24, 44, 22); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = 'rgba(21,19,18,0.5)'; for (let x = -w * 0.55; x < w * 0.56; x += 26) { ctx.beginPath(); ctx.arc(x, sy, 5, 0, Math.PI * 2 - 1e-4); ctx.fill(); } ctx.restore(); }
  const sparkT = shaveAt !== null ? shaveAt + sweep : (clean || split ? t0 + 0.3 : null);
  if (sparkT !== null && lt > sparkT) for (let k = 0; k < 4; k++) { const tw = Math.sin((lt - sparkT) * 5 + k * 1.9), e = K.spr(lt - sparkT - k * 0.08, 16, 0.5); if (e <= 0) continue;
    const sx = split ? lerp(w * 0.08, w * 0.4, rnd(k, 5)) : lerp(-w * 0.38, w * 0.38, rnd(k, 5)); sparkle(ctx, sx, lerp(-h * 0.25, h * 0.3, rnd(k, 9)), (20 + 8 * rnd(k, 2)) * e * (0.8 + 0.2 * tw)); }
  if (label) { ctx.save(); font(ctx, 64, 'head'); const tw = ctx.measureText(label).width + 56; rr(ctx, -tw / 2, h * 0.53, tw, 92, 46); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, label, 0, h * 0.53 + 48, 64, C.ink); ctx.restore(); }
  ctx.restore();
}
// bladeWheel: diameter `size`, centre (0,0). Blades get number badges 1…n from `countAt` (0.12 s apart), spin up from `spinAt`.
function bladeWheel(ctx, lt, t0, { size = 420, n = 6, countAt = null, spinAt = null, label = '' } = {}) {
  if (lt < t0) return; const R = size / 2, ramp = 0.6, wMax = 26;
  const ang = spinAt === null || lt < spinAt ? 0.04 * Math.sin(lt * 1.3) : (() => { const t = lt - spinAt; return t < ramp ? wMax * t * t / (2 * ramp) : wMax * (ramp / 2 + t - ramp); })();
  const speed = spinAt === null || lt < spinAt ? 0 : clamp((lt - spinAt) / ramp);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // drop shadow + mesh guard ring (honeycomb dots) + steel base disc
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#E4E1DD'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = 'rgba(21,19,18,0.18)'; for (let rr_ = R * 0.84; rr_ < R * 0.95; rr_ += 14) for (let a = 0; a < Math.PI * 2; a += 15 / rr_) { ctx.beginPath(); ctx.arc(Math.cos(a) * rr_, Math.sin(a) * rr_, 3.2, 0, Math.PI * 2 - 1e-4); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#F4F2EF'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  // blades (motion-blur ghosts while fast)
  const blade = (a, alpha) => { ctx.save(); ctx.rotate(a); ctx.globalAlpha *= alpha; ctx.beginPath();
    ctx.moveTo(R * 0.2, -R * 0.07); ctx.quadraticCurveTo(R * 0.5, -R * 0.2, R * 0.76, -R * 0.13); ctx.lineTo(R * 0.74, R * 0.04); ctx.quadraticCurveTo(R * 0.48, -R * 0.02, R * 0.2, R * 0.08); ctx.closePath();
    ctx.fillStyle = '#C9CED4'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(R * 0.24, -R * 0.06); ctx.quadraticCurveTo(R * 0.5, -R * 0.17, R * 0.72, -R * 0.11); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke(); // sharpened edge glint
    ctx.restore(); };
  const ghosts = Math.round(speed * 4);
  for (let i = 0; i < n; i++) { const a0 = ang + i * Math.PI * 2 / n; for (let g = ghosts; g >= 1; g--) blade(a0 - g * 0.09, 0.16); blade(a0, 1 - 0.35 * speed); }
  if (speed > 0.3) { ctx.save(); ctx.globalAlpha *= (speed - 0.3) * 0.9; ctx.strokeStyle = 'rgba(21,19,18,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { const rr_ = R * (0.42 + k * 0.13), a = ang * 0.97 + k * 2.1; ctx.beginPath(); ctx.arc(0, 0, rr_, a, a + 1.4); ctx.stroke(); } ctx.restore(); } // swirl streaks
  // hub: marigold cap + screw
  ctx.beginPath(); ctx.arc(0, 0, R * 0.2, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  K.hilite(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, R * 0.2 - 3, 0, Math.PI * 2 - 1e-4); }, -R * 0.2, -R * 0.2, R * 0.4, R * 0.4, { a: 0.35, shade: 0.1 });
  ctx.save(); ctx.rotate(ang); ctx.beginPath(); ctx.arc(0, 0, R * 0.07, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#E4E1DD'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-R * 0.05, 0); ctx.lineTo(R * 0.05, 0); ctx.stroke(); ctx.restore();
  // count badges at the blade tips (before the spin), fade as it spins up
  if (countAt !== null) for (let i = 0; i < n; i++) { const e = K.spr(lt - countAt - i * 0.12, 16, 0.55); if (e <= 0) continue; const fade = 1 - speed;
    if (fade <= 0) break; const a = i * Math.PI * 2 / n - 0.04, bx = Math.cos(a) * R * 1.0, by = Math.sin(a) * R * 1.0;
    ctx.save(); ctx.globalAlpha *= fade; ctx.translate(bx, by); ctx.scale(e, e); ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, String(i + 1), 0, 3, 44, C.ink); ctx.restore();
    ctx.save(); ctx.translate(bx, by); K.burst(ctx, lt, countAt + i * 0.12, { n: 6, r0: 30, r1: 70, size: 5, col: C.mari, seed: i }); ctx.restore(); }
  if (label) { ctx.save(); font(ctx, 64, 'head'); const tw = ctx.measureText(label).width + 56; rr(ctx, -tw / 2, R + 40, tw, 92, 46); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, label, 0, R + 88, 64, C.ink); ctx.restore(); }
  ctx.restore();
}
Object.assign(K, { sweater, bladeWheel, sparkle });
};
