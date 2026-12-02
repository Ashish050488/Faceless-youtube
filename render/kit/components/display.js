// kit component group 'display': refresh rate + resolution explainers. Drawn around (0,0) at 1080 scale;
// render.js places them with x, y, s. frameStrip (film strip of frames scrolling at a speed set by `hz`, each cell
// stamped with `label`), pixelGrid (high-res grid vs low-res grid of the same area: 1 big pixel = 4 small, RGB
// subpixels, "¼" badge), monitorOutline (generic unbranded flat monitor on a stand, `label` under it),
// phoneOutline (generic unbranded slab phone: punch-hole, side buttons, `size` text on screen, `label` under it).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const txt = (ctx, t, x, y, px, col, a = 1) => { ctx.save(); ctx.globalAlpha *= a; font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(t, x, y); ctx.restore(); }; // local (K.label's side-margin fit assumes page coords)
const SUB = ['#E5484D', '#30A46C', '#3E63DD'];

function frameStrip(ctx, lt, t0, { w = 900, hz = 1100, label = '', n = 4 } = {}) { // strip centred at (0,0), 250 px tall
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.62), h = 250, cw = (w - 40) / n, speed = hz * 0.32; // px/s grows with hz
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.scale(lerp(0.9, 1, clamp(e)), lerp(0.9, 1, clamp(e)));
  ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip();
  const off = ((lt - t0) * speed) % cw;
  for (let k = -1; k <= n + 1; k++) { const x = -w / 2 + 20 + k * cw - off; // sprocket holes, then the frame cell
    for (const yy of [-h / 2 + 14, h / 2 - 34]) for (let j = 0; j < 3; j++) { rr(ctx, x + 14 + j * (cw / 3), yy, cw / 3 - 26, 20, 5); ctx.fillStyle = C.paper; ctx.fill(); }
    rr(ctx, x + 8, -h / 2 + 50, cw - 16, h - 100, 10); ctx.fillStyle = k % 2 ? '#FFE2A8' : C.mari; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    if (label) { font(ctx, 44, 'head'); const tw = ctx.measureText(label).width / 2 + 4, lx = x + cw / 2; if (lx - tw < -w / 2 || lx + tw > w / 2) continue; // only labels fully inside the strip (clip would hide the rest)
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + cw / 2, 2); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
  }
  ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

function pixelGrid(ctx, lt, t0, { size = 340, gap = 120, quarterAt = null, labels = ['2560×1440', '1280×720'] } = {}) { // two grids, centres at x ±(size+gap)/2
  if (lt < t0) return;
  const grid = (cx, nn, t1, sub) => { const c = size / nn; ctx.save(); ctx.translate(cx - size / 2, -size / 2);
    rr(ctx, -14, -14, size + 28, size + 28, 18); ctx.fillStyle = C.ink; ctx.fill();
    for (let i = 0; i < nn; i++) for (let j = 0; j < nn; j++) { const a = easeOut(prog(lt, t1 + (i + j) * 0.05, t1 + (i + j) * 0.05 + 0.18)); if (a <= 0) continue;
      ctx.save(); ctx.globalAlpha = a; const x = i * c + 3, y = j * c + 3, s = c - 6; // RGB subpixel stripes per pixel
      for (let q = 0; q < 3; q++) { rr(ctx, x + q * s / 3 + 2, y + 2, s / 3 - 4, s - 4, Math.min(8, s / 12)); ctx.fillStyle = SUB[q]; ctx.fill(); }
      ctx.restore(); }
    if (sub) { ctx.strokeStyle = 'rgba(250,248,245,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * size / 4, 0); ctx.lineTo(k * size / 4, size); ctx.moveTo(0, k * size / 4); ctx.lineTo(size, k * size / 4); ctx.stroke(); } ctx.setLineDash([]); }
    ctx.restore(); };
  const xl = -(size + gap) / 2, xr = (size + gap) / 2, q = quarterAt !== null && lt >= quarterAt;
  grid(xl, 4, t0, false); grid(xr, 2, t0 + 0.3, q);
  if (q) { const a = easeOut(prog(lt, quarterAt, quarterAt + 0.3)); ctx.save(); ctx.globalAlpha = a; // ring the one big pixel = 4 small
    ctx.lineWidth = 10; ctx.strokeStyle = C.mari; rr(ctx, xr - size / 2 - 6, -size / 2 - 6, size / 2 + 12, size / 2 + 12, 12); ctx.stroke(); ctx.restore(); }
  for (const [x, t] of [[xl, labels[0]], [xr, labels[1]]]) if (t) txt(ctx, t, x, size / 2 + 90, 50, C.ink, fadeIn(lt, t0 + 0.2, 0.25));
}

function monitorOutline(ctx, lt, t0, { w = 420, label = '' } = {}) { // screen centre at (0,0); stand + base below, label under base
  const f = K.pop(lt, t0); if (!f) return; const h = w * 0.58;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.scale(f, f); ctx.lineJoin = 'round';
  ctx.lineWidth = 9; ctx.strokeStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(-w * 0.07, h / 2 + 10); ctx.lineTo(-w * 0.05, h / 2 + 120); ctx.lineTo(w * 0.05, h / 2 + 120); ctx.lineTo(w * 0.07, h / 2 + 10); ctx.closePath(); ctx.fillStyle = '#D9D3CC'; ctx.fill(); ctx.stroke(); // neck
  rr(ctx, -w * 0.26, h / 2 + 112, w * 0.52, 26, 13); ctx.fill(); ctx.stroke(); // base
  rr(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.stroke(); // bezel
  ctx.save(); rr(ctx, -w / 2 + 16, -h / 2 + 16, w - 32, h - 46, 8); ctx.clip(); ctx.fillStyle = '#4A4F5A'; ctx.fillRect(-w / 2, -h / 2, w, h);
  const sw = ((lt - t0) * 0.5) % 1.6 - 0.3; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(-w / 2 + sw * w, -h / 2); ctx.lineTo(-w / 2 + sw * w + 90, -h / 2); ctx.lineTo(-w / 2 + sw * w - 60, h / 2); ctx.lineTo(-w / 2 + sw * w - 150, h / 2); ctx.closePath(); ctx.fill(); // light sweep
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, h / 2 - 15, 4, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); // power LED
  ctx.restore();
  if (label) txt(ctx, label, 0, h / 2 + 210, 52, C.ink, fadeIn(lt, t0 + 0.1, 0.25));
}

function phoneOutline(ctx, lt, t0, { h = 560, label = '', size = '', screen = '', mark = '', markAt = null, alertAt = null, alert = '', buzzAt = null, cam = 'punch', chargeAt = null } = {}) {
  // generic unbranded slab phone, centre (0,0); `size` text in the screen, `label` under it.
  // v2 (sow030): screen 'map' = drawn street map + pin with radar rings; alertAt = notification card drops in (`alert` text)
  // + phone buzzes; v3 (sow032): screen 'charge' = big battery glyph, low red sliver; at chargeAt a USB-C plug rises into
  // the bottom port, the level fills marigold (1.4 s) with a pulsing bolt + rising sparks; mark 'x' (red cross) / 'tick' (green tick) badge at markAt; cam 'punch' | 'island' (pill cut-out).
  const f = K.pop(lt, t0); if (!f) return; const w = h * 0.46, r = w * 0.16;
  const bz = buzzAt != null && lt > buzzAt && lt < buzzAt + 0.6 ? 7 * Math.sin((lt - buzzAt) * 70) * (1 - (lt - buzzAt) / 0.6) : 0;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.translate(bz, 0); ctx.scale(f, f); ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(21,19,18,0.16)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, -h / 2, w, h, r); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); // body
  for (const [yy, hh] of [[-h * 0.28, h * 0.09], [-h * 0.14, h * 0.13]]) { rr(ctx, w / 2 - 2, yy, 9, hh, 4); ctx.fillStyle = '#8C847C'; ctx.fill(); } // side buttons
  ctx.save(); rr(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, r * 0.72); ctx.clip(); ctx.fillStyle = screen === 'map' ? '#E8EEE4' : screen === 'charge' ? '#2B3140' : '#4A4F5A'; ctx.fillRect(-w / 2, -h / 2, w, h); // screen
  if (screen === 'map') { // our own drawn map: blocks, roads, park, river; pin + rings at the centre
    ctx.fillStyle = '#CFE3C4'; ctx.fillRect(-w * 0.45, h * 0.12, w * 0.4, h * 0.2); ctx.fillStyle = '#BFD9F2'; ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.3); ctx.bezierCurveTo(-w * 0.1, -h * 0.22, w * 0.1, -h * 0.4, w / 2, -h * 0.33); ctx.lineTo(w / 2, -h * 0.26); ctx.bezierCurveTo(w * 0.1, -h * 0.33, -w * 0.1, -h * 0.15, -w / 2, -h * 0.23); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; for (const [x0, y0, x1, y1, lw] of [[-w / 2, -h * 0.05, w / 2, h * 0.02, 16], [-w * 0.12, -h / 2, -w * 0.02, h / 2, 14], [w * 0.25, -h / 2, w * 0.3, h / 2, 9], [-w / 2, h * 0.36, w / 2, h * 0.3, 9]]) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    const cx = w * 0.08, cy = h * 0.06; for (let k = 0; k < 2; k++) { const ph = ((lt - t0) * 0.9 + k / 2) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.8; ctx.strokeStyle = C.ember; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 12 + ph * w * 0.3, 0, 2 * Math.PI - 1e-4); ctx.stroke(); ctx.restore(); }
    const pe = K.spr(lt - t0 - 0.25, 15, 0.55); ctx.save(); ctx.translate(cx, cy + lerp(-80, 0, pe)); ctx.globalAlpha *= clamp((lt - t0 - 0.25) / 0.1); ctx.lineWidth = 5; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-10, -20, -34, -38, -34, -62); ctx.arc(0, -62, 34, Math.PI, 0); ctx.bezierCurveTo(34, -38, 10, -20, 0, 0); ctx.closePath(); ctx.fillStyle = C.mari; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -63, 13, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (screen === 'charge') { const bw = w * 0.42, bh = h * 0.36, by = -bh / 2 + 10, on = chargeAt != null && lt >= chargeAt, lv = on ? lerp(0.08, 0.92, easeOut(prog(lt, chargeAt + 0.2, chargeAt + 1.6))) : 0.08;
    rr(ctx, -bw * 0.18, by - 22, bw * 0.36, 26, 8); ctx.fillStyle = C.paper; ctx.fill(); rr(ctx, -bw / 2, by, bw, bh, 22); ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke();
    const ih = (bh - 24) * lv; rr(ctx, -bw / 2 + 12, by + bh - 12 - ih, bw - 24, ih, 12); ctx.fillStyle = on && lv > 0.2 ? C.mari : C.wreck; ctx.fill();
    if (on) { const pu = 1 + 0.08 * Math.sin((lt - chargeAt) * 9); ctx.save(); ctx.translate(0, by + bh / 2); ctx.scale(pu, pu); ctx.beginPath(); ctx.moveTo(10, -70); ctx.lineTo(-36, 8); ctx.lineTo(-2, 8); ctx.lineTo(-12, 70); ctx.lineTo(36, -8); ctx.lineTo(2, -8); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      for (let k = 0; k < 5; k++) { const u = ((lt - chargeAt) * 0.8 + k / 5) % 1; ctx.save(); ctx.globalAlpha *= 0.7 * (1 - u); ctx.beginPath(); ctx.arc(-bw * 0.6 + (k % 2) * bw * 1.2, by + bh - u * bh * 1.1, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); } } }
  const sw = ((lt - t0) * 0.45) % 1.8 - 0.4; ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.moveTo(-w / 2 + sw * w, -h / 2); ctx.lineTo(-w / 2 + sw * w + 70, -h / 2); ctx.lineTo(-w / 2 + sw * w - 50, h / 2); ctx.lineTo(-w / 2 + sw * w - 120, h / 2); ctx.closePath(); ctx.fill(); // light sweep
  if (alertAt != null && lt >= alertAt) { const ae = K.spr(lt - alertAt, 16, 0.55), ay = lerp(-h / 2 - 140, -h / 2 + 60, ae), aw = w - 44, ah = h * 0.17; // notification card drops in
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; rr(ctx, -aw / 2, ay, aw, ah, 18); ctx.fillStyle = 'rgba(250,248,245,0.97)'; ctx.fill(); ctx.restore();
    rr(ctx, -aw / 2 + 14, ay + ah / 2 - 22, 44, 44, 11); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-aw / 2 + 36, ay + ah / 2 - 2, 7, 0, 2 * Math.PI - 1e-4); ctx.fill(); rr(ctx, -aw / 2 + 33, ay + ah / 2 + 6, 6, 10, 2); ctx.fill(); // tiny "!" glyph
    ctx.save(); font(ctx, Math.round(ah * 0.27), 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(alert, -aw / 2 + 70, ay + ah * 0.36); ctx.restore();
    ctx.fillStyle = C.stone; rr(ctx, -aw / 2 + 70, ay + ah * 0.6, aw * 0.6, 9, 4); ctx.fill(); rr(ctx, -aw / 2 + 70, ay + ah * 0.76, aw * 0.4, 9, 4); ctx.fill(); }
  ctx.restore();
  if (cam === 'island') { rr(ctx, -w * 0.15, -h / 2 + 26, w * 0.3, 26, 13); ctx.fillStyle = C.ink; ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, -h / 2 + 36, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#8C847C'; ctx.stroke(); } // camera
  rr(ctx, -w * 0.18, h / 2 - 34, w * 0.36, 8, 4); ctx.fillStyle = screen === 'map' ? 'rgba(21,19,18,0.5)' : 'rgba(255,255,255,0.55)'; ctx.fill(); // home bar
  if (size) txt(ctx, size, 0, 22, Math.round(w * 0.3), C.paper, fadeIn(lt, t0 + 0.15, 0.25));
  if (screen === 'charge' && chargeAt != null && lt >= chargeAt - 0.3) { const pe = easeOut(prog(lt, chargeAt - 0.3, chargeAt)), py = lerp(h / 2 + 260, h / 2 + 4, pe); // USB-C plug rises into the port
    ctx.beginPath(); ctx.moveTo(0, py + 70); ctx.lineTo(0, py + 330); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#3A3633'; ctx.stroke();
    rr(ctx, -34, py + 20, 68, 70, 14); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); rr(ctx, -20, py, 40, 24, 8); ctx.fillStyle = '#C9C1B8'; ctx.fill(); ctx.stroke(); }
  if (mark && markAt != null && lt >= markAt) { const me = K.spr(lt - markAt, 17, 0.5); ctx.save(); ctx.translate(w * 0.36, h * 0.36); ctx.scale(lerp(1.8, 1, me), lerp(1.8, 1, me)); ctx.globalAlpha *= clamp((lt - markAt) / 0.08);
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = mark === 'x' ? C.wreck : '#2E9E5B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.strokeStyle = C.paper; ctx.beginPath(); if (mark === 'x') { ctx.moveTo(-24, -24); ctx.lineTo(24, 24); ctx.moveTo(24, -24); ctx.lineTo(-24, 24); } else { ctx.moveTo(-26, 2); ctx.lineTo(-6, 22); ctx.lineTo(28, -20); } ctx.stroke(); ctx.restore();
    K.burst(ctx, lt, markAt + 0.05, { n: 8, r0: 70, r1: 150, size: 7, col: mark === 'x' ? C.wreck : C.ink }); }
  ctx.restore();
  if (label) txt(ctx, label, 0, h / 2 * f + 80, 52, C.ink, fadeIn(lt, t0 + 0.1, 0.25));
}

Object.assign(K, { frameStrip, pixelGrid, monitorOutline, phoneOutline });
};
