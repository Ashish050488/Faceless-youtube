// kit component group 'display': refresh rate + resolution explainers. Drawn around (0,0) at 1080 scale;
// render.js places them with x, y, s. frameStrip (film strip of frames scrolling at a speed set by `hz`, each cell
// stamped with `label`), pixelGrid (high-res grid vs low-res grid of the same area: 1 big pixel = 4 small, RGB
// subpixels, "¼" badge), monitorOutline (generic unbranded flat monitor on a stand, `label` under it),
// phoneOutline (generic unbranded slab phone: punch-hole, side buttons, `size` text on screen, `label` under it),
// laptopOutline (generic unbranded open laptop: lid, deck with keys, USB-C port, cable + charge / grading screen).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const txt = (ctx, t, x, y, px, col, a = 1) => { ctx.save(); ctx.globalAlpha *= a; font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(t, x, y); ctx.restore(); }; // local (K.label's side-margin fit assumes page coords)
const SUB = ['#E5484D', '#30A46C', '#3E63DD'];

function frameStrip(ctx, lt, t0, { w = 900, hz = 1100, label = '', n = 4, k = 0.32, hzTo = null, slowAt = null, labelTo = null, mark = '', markAt = null, uneven = null, unevenAt = null } = {}) {
  // v4 (sow050): `uneven` cadence (e.g. [3,2,3,2,2] = 25 fps on a 60 Hz signal) + `unevenAt`: cells morph from even widths to
  // widths ∝ the cadence over 0.4 s, the strip steps (judder), odd cells turn pale wreck and a wreck frame rings the strip.
  // v3 (sow046): `mark` + `markAt`: an ember dimension bracket over one frame cell (end ticks, arrow heads) with a pill ("14 ms" = time per frame)
  if (mark && markAt !== null && lt >= markAt) { const cw = (w - 40) / n, p = easeOut(prog(lt, markAt, markAt + 0.4)), y = -125 - 46, hw = cw / 2 * p; ctx.save(); ctx.strokeStyle = C.ember; ctx.fillStyle = C.ember; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.moveTo(-cw / 2, y - 18); ctx.lineTo(-cw / 2, y + 18); ctx.moveTo(cw / 2, y - 18); ctx.lineTo(cw / 2, y + 18); ctx.stroke();
    if (p > 0.9) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * cw / 2, y); ctx.lineTo(s * (cw / 2 - 22), y - 12); ctx.lineTo(s * (cw / 2 - 22), y + 12); ctx.closePath(); ctx.fill(); }
    const e = K.spr(lt - markAt - 0.3, 16, 0.5); if (e > 0) { ctx.translate(0, y - 56); ctx.scale(lerp(0.5, 1, e), lerp(0.5, 1, e)); font(ctx, 52, 'head'); const tw = ctx.measureText(mark).width + 40; rr(ctx, -tw / 2, -36, tw, 72, 36); ctx.fillStyle = C.ember; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mark, 0, 3); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); } // strip centred at (0,0), 250 px tall
  // v2 (sow034): `k` px/s per Hz (0.32 suits 1,000+ Hz; ~3 for 60–120 Hz); `slowAt` + `hzTo`: the strip brakes to the new
  // rate over 0.5 s (position integrates the speed, no jump), cells stutter (2 steps per cell), the frame turns wreck red
  // and `labelTo` replaces the label with a squash-bounce; motion streaks behind cells while fast.
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.62), h = 250, cw = (w - 40) / n, s1 = hz * k, s2 = (hzTo ?? hz) * k, D = 0.5;
  const tau = lt - t0, ts = slowAt === null ? 1e9 : slowAt - t0, u = tau - ts;
  const pos = u <= 0 ? s1 * tau : u < D ? s1 * ts + s1 * u - (s1 - s2) * u * u / (2 * D) : s1 * ts + s1 * D - (s1 - s2) * D / 2 + s2 * (u - D);
  const slow = slowAt !== null && lt >= slowAt, sp = u <= 0 ? s1 : u < D ? lerp(s1, s2, u / D) : s2;
  if (slow && labelTo !== null) label = labelTo;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.scale(lerp(0.9, 1, clamp(e)), lerp(0.9, 1, clamp(e)));
  ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip();
  const un = uneven && unevenAt !== null && lt >= unevenAt, um = un ? easeOut(prog(lt, unevenAt, unevenAt + 0.4)) : 0;
  const step = (slow && u >= D) || un ? Math.floor(pos / (cw / 2)) * (cw / 2) : pos; // stutter: low rate = visible steps
  const cells = []; if (un) { const mean = uneven.reduce((x, y) => x + y, 0) / uneven.length, per = cw * uneven.length; let x = -w / 2 + 20 - (step % per) - per;
    for (let i = 0; x < w / 2 + cw; i++) { const ci = lerp(cw, cw * uneven[i % uneven.length] / mean, um); cells.push([x, ci, i]); x += ci; } }
  else { const off = step % cw; for (let kk = -1; kk <= n + 1; kk++) cells.push([-w / 2 + 20 + kk * cw - off, cw, kk]); }
  for (const [x, cw, kk] of cells) { // sprocket holes, then the frame cell
    for (const yy of [-h / 2 + 14, h / 2 - 34]) for (let j = 0; j < 3; j++) { rr(ctx, x + 14 + j * (cw / 3), yy, cw / 3 - 26, 20, 5); ctx.fillStyle = C.paper; ctx.fill(); }
    if (!slow && sp > 150) { ctx.save(); ctx.globalAlpha *= Math.min(0.35, sp / 1500); rr(ctx, x + 8 + 26, -h / 2 + 58, cw - 16, h - 116, 10); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); } // motion streak
    rr(ctx, x + 8, -h / 2 + 50, cw - 16, h - 100, 10); ctx.fillStyle = kk % 2 ? (un ? '#F6C2BF' : '#FFE2A8') : C.mari; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    if (label) { font(ctx, 44, 'head'); const tw = ctx.measureText(label).width / 2 + 4, lx = x + cw / 2; if (lx - tw < -w / 2 || lx + tw > w / 2) continue; // only labels fully inside the strip (clip would hide the rest)
      const lb = slow && labelTo !== null ? 1 + 0.25 * Math.exp(-(lt - slowAt) * 7) * Math.cos((lt - slowAt) * 16) : 1; ctx.save(); ctx.translate(x + cw / 2, 2); ctx.scale(lb, 2 - lb); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 0); ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
  }
  ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  if (slow || un) { ctx.save(); ctx.globalAlpha *= easeOut(prog(lt, un ? unevenAt : slowAt, (un ? unevenAt : slowAt) + 0.3)); rr(ctx, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 28); ctx.lineWidth = 8; ctx.strokeStyle = C.wreck; ctx.stroke(); ctx.restore(); }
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

function phoneOutline(ctx, lt, t0, { h = 560, label = '', size = '', screen = '', mark = '', markAt = null, alertAt = null, alert = '', buzzAt = null, cam = 'punch', chargeAt = null, rec = '', fillAt = null, chat = '', hlAt = null } = {}) {
  // v5 (sow048): screen 'chat' = messages app (contact header, grey/blue bubbles with wavy lines pop up one by one and scroll);
  // the `chat` bubble (e.g. 'FLIGHT #') lands 3rd, at hlAt a marigold highlighter sweeps across it + pulsing ring.
  // v4 (sow043): screen 'rec' = camera viewfinder (thirds grid, focus brackets, blinking red REC dot + running timer, `rec` badge e.g. '4K 120', shutter ring);
  // screen 'storage' = 'STORAGE' bar on a light screen that fills red to 100 % from fillAt, warning triangle pulses when full.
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
  ctx.save(); rr(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, r * 0.72); ctx.clip(); ctx.fillStyle = screen === 'map' ? '#E8EEE4' : screen === 'charge' ? '#2B3140' : screen === 'rec' ? '#2F3A46' : screen === 'storage' || screen === 'chat' ? '#F4F2EE' : '#4A4F5A'; ctx.fillRect(-w / 2, -h / 2, w, h); // screen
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
  if (screen === 'rec') { // viewfinder: soft scene shapes, thirds grid, focus brackets, REC dot + timer, badge, shutter ring
    ctx.fillStyle = '#4B5B6B'; ctx.beginPath(); ctx.moveTo(-w / 2, h * 0.12); ctx.lineTo(-w * 0.1, -h * 0.05); ctx.lineTo(w * 0.15, h * 0.06); ctx.lineTo(w / 2, -h * 0.08); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.22, -h * 0.2, w * 0.1, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFC95C'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * w / 6, -h / 2); ctx.lineTo(k * w / 6, h / 2); ctx.moveTo(-w / 2, k * h / 6); ctx.lineTo(w / 2, k * h / 6); ctx.stroke(); }
    const fb = w * 0.16, fp = 1 + 0.06 * Math.max(0, Math.sin((lt - t0) * 5)); ctx.save(); ctx.scale(fp, fp); ctx.strokeStyle = C.mari; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * fb, sy * fb * 0.5); ctx.lineTo(sx * fb, sy * fb); ctx.lineTo(sx * fb * 0.5, sy * fb); ctx.stroke(); } ctx.restore();
    const on = Math.floor((lt - t0) * 2.2) % 2 === 0, secs = Math.max(0, Math.floor(lt - t0)); ctx.beginPath(); ctx.arc(-w / 2 + 44, -h / 2 + 78, 13, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = on ? C.wreck : 'rgba(229,72,77,0.35)'; ctx.fill();
    ctx.save(); font(ctx, Math.round(w * 0.085), 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('REC', -w / 2 + 66, -h / 2 + 79); ctx.restore();
    if (rec) { ctx.save(); font(ctx, Math.round(w * 0.1), 'head'); const tw = ctx.measureText(rec).width + 24; rr(ctx, w / 2 - 22 - tw, -h / 2 + 58, tw, w * 0.14, 10); ctx.fillStyle = 'rgba(21,19,18,0.6)'; ctx.fill(); ctx.fillStyle = C.mari; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(rec, w / 2 - 22 - tw / 2, -h / 2 + 58 + w * 0.07); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, h / 2 - 90, 34, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 7; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); rr(ctx, -15, h / 2 - 105, 30, 30, 7); ctx.fillStyle = C.wreck; ctx.fill();
  }
  if (screen === 'chat') { ctx.save(); const sx = -w / 2 + 14, sw = w - 28, hy = -h / 2 + 14;
    ctx.fillStyle = '#E6E1DA'; ctx.fillRect(sx, hy, sw, h * 0.14); ctx.beginPath(); ctx.arc(0, hy + h * 0.065, w * 0.07, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#B9B2AA'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, hy + h * 0.05, w * 0.025, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#F4F2EE'; ctx.fill();
    const msgs = [[0, 0.55, ''], [1, 0.5, ''], [0, 0.62, chat || ''], [1, 0.42, '']], bh = h * 0.1, gap = h * 0.045, n = msgs.length;
    const shown = (i) => K.spr(lt - t0 - 0.15 - i * 0.22, 16, 0.55), scroll = msgs.reduce((a, _, i) => a + shown(i), 0);
    for (let i = 0; i < n; i++) { const e = shown(i); if (e <= 0) continue; const [right, ww, tx] = msgs[i], bw = sw * (tx ? 0.78 : ww), y = h / 2 - 40 - (scroll - i) * (bh + gap) - bh;
      const bx = right ? w / 2 - 30 - bw : -w / 2 + 30; ctx.save(); ctx.translate(bx + (right ? bw : 0), y + bh); ctx.scale(e, e); ctx.translate(-(bx + (right ? bw : 0)), -(y + bh));
      rr(ctx, bx, y, bw, bh, bh / 2); ctx.fillStyle = right ? '#4F8DF5' : '#DCD7D0'; ctx.fill();
      if (tx) { const hp = hlAt != null ? easeOut(prog(lt, hlAt, hlAt + 0.35)) : 0; if (hp > 0) { rr(ctx, bx + 8, y + 8, (bw - 16) * hp, bh - 16, (bh - 16) / 2); ctx.fillStyle = C.mari; ctx.fill(); }
        txt(ctx, tx, bx + bw / 2, y + bh / 2 + 2, Math.round(bh * 0.5), C.ink, 1);
        if (hlAt != null && lt > hlAt + 0.3) { const ph = ((lt - hlAt - 0.3) * 1.2) % 1; ctx.save(); ctx.globalAlpha *= 0.8 * (1 - ph); rr(ctx, bx - 8 - ph * 14, y - 8 - ph * 14, bw + 16 + ph * 28, bh + 16 + ph * 28, bh / 2 + 10); ctx.lineWidth = 5; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.restore(); } }
      else { ctx.strokeStyle = right ? 'rgba(255,255,255,0.8)' : 'rgba(21,19,18,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = bx + 22; x < bx + bw - 22; x += 4) ctx.lineTo(x, y + bh / 2 + Math.sin(x * 0.12) * 5); ctx.stroke(); }
      ctx.restore(); }
  ctx.restore(); }
  if (screen === 'storage') { ctx.save(); ctx.textBaseline = 'middle'; const v = fillAt != null ? easeInOut(prog(lt, fillAt, fillAt + 1.0)) : 1, full = v >= 1, bw = w - 70, by = -h * 0.02;
    txt(ctx, 'STORAGE', 0, by - h * 0.12, Math.round(w * 0.12), C.ink, 1);
    rr(ctx, -bw / 2, by, bw, 46, 23); ctx.fillStyle = '#E2DED8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    const segs = [[0.38, '#7C9CBF'], [0.27, C.mari], [0.35, C.wreck]]; let x = -bw / 2 + 6, acc = 0; for (const [k, c] of segs) { const seg = clamp((v - acc) / k) * k; if (seg > 0) { rr(ctx, x, by + 6, (bw - 12) * seg, 34, 17); ctx.fillStyle = c; ctx.fill(); } x += (bw - 12) * k; acc += k; }
    txt(ctx, Math.round(v * 100) + '%', 0, by + h * 0.12, Math.round(w * 0.14), full ? '#A61B1F' : C.ink, 1);
    if (full) { const pu = 1 + 0.1 * Math.max(0, Math.sin((lt - fillAt - 1) * 8)); ctx.save(); ctx.translate(0, by - h * 0.27); ctx.scale(pu, pu); ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(48, 38); ctx.lineTo(-48, 38); ctx.closePath(); ctx.fillStyle = C.wreck; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); txt(ctx, '!', 0, 8, 52, C.ink, 1); ctx.restore(); }
  ctx.restore(); }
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

function laptopOutline(ctx, lt, t0, { w = 560, label = '', screen = '', chargeAt = null, cable = null, mark = '', markAt = null } = {}) {
  // (sow034) generic unbranded open laptop, front view: lid (bezel, notch-free camera dot, screen) centred at (0,0),
  // hinge, deck in perspective (3 key rows, trackpad, USB-C port on the left edge), `label` under it.
  // screen '' (grey + light sweep) | 'charge' (battery glyph; at chargeAt the level fills marigold, bolt pulses) |
  // 'grade' (colour-grading app: footage frame, RGB curves drawing on, 3 colour wheels with rotating pucks).
  // cable [dx, dy]: a cable arrives from that point (relative to the centre) into the left port; marigold current dots
  // flow along it from chargeAt. mark 'tick' | 'x' badge slams in at markAt (top-right of the lid).
  const f = K.pop(lt, t0); if (!f) return; const h = w * 0.62, dk = w * 0.13, bw = w * 1.16, lw = Math.max(6, w / 70);
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.scale(f, f); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const px = -bw / 2 + 8, py = h / 2 + dk * 0.55; // USB-C port on the deck's left edge
  if (cable) { const [cx, cy] = cable, path = () => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.bezierCurveTo(cx, cy + 260, px - 200, py, px - 34, py); };
    ctx.save(); path(); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); path(); ctx.lineWidth = 12; ctx.strokeStyle = '#E9E4DE'; ctx.stroke(); ctx.restore();
    if (chargeAt !== null && lt >= chargeAt) { for (let k = 0; k < 7; k++) { const u = ((lt - chargeAt) * 0.9 + k / 7) % 1, a = 1 - u, b = u; // point on the bezier
        const P = (p0, p1, p2, p3) => a * a * a * p0 + 3 * a * a * b * p1 + 3 * a * b * b * p2 + b * b * b * p3;
        const qx = P(cx, cx, px - 200, px - 34), qy = P(cy, cy + 260, py, py);
        ctx.save(); ctx.globalAlpha *= clamp((lt - chargeAt) / 0.2) * (0.4 + 0.6 * Math.sin(u * Math.PI)); ctx.beginPath(); ctx.arc(qx, qy, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } }
    rr(ctx, px - 70, py - 17, 46, 34, 8); ctx.fillStyle = '#E9E4DE'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); // plug boot
    rr(ctx, px - 28, py - 9, 26, 18, 6); ctx.fillStyle = '#B9B2AA'; ctx.fill(); ctx.stroke(); }
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; // deck (perspective trapezoid)
  const deck = () => { ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(bw / 2, h / 2 + dk); ctx.lineTo(-bw / 2, h / 2 + dk); ctx.closePath(); };
  deck(); ctx.fillStyle = '#DAD5CF'; ctx.fill(); ctx.restore(); K.hilite(ctx, deck, -bw / 2, h / 2, bw, dk, { top: 0.35, a: 0.25, shade: 0.12 });
  for (let r = 0; r < 3; r++) { const yy = h / 2 + 8 + r * dk * 0.2, ww = lerp(w, bw, (r * 0.2 + 0.1)) * 0.86, nk = 12; // key rows
    for (let k = 0; k < nk; k++) { const kx = -ww / 2 + k * ww / nk; rr(ctx, kx + 2, yy, ww / nk - 4, dk * 0.15, 3); ctx.fillStyle = '#6E6862'; ctx.fill(); } }
  rr(ctx, -w * 0.17, h / 2 + dk * 0.7, w * 0.34, dk * 0.24, 5); ctx.fillStyle = '#C9C3BC'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(21,19,18,0.35)'; ctx.stroke(); // trackpad
  deck(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, px - 2, py - 7, 12, 14, 5); ctx.fillStyle = C.ink; ctx.fill(); // port slot
  rr(ctx, -w * 0.12, h / 2 - 6, w * 0.24, 12, 6); ctx.fillStyle = '#8C847C'; ctx.fill(); // hinge
  const lid = () => rr(ctx, -w / 2, -h / 2, w, h, w * 0.035);
  lid(); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -h / 2 + w * 0.02, 4, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#6E6862'; ctx.fill(); // camera dot
  const sx = -w / 2 + w * 0.035, sy = -h / 2 + w * 0.045, sw = w - w * 0.07, sh = h - w * 0.08;
  ctx.save(); rr(ctx, sx, sy, sw, sh, w * 0.012); ctx.clip();
  ctx.fillStyle = screen === 'charge' ? '#2B3140' : screen === 'grade' ? '#1F2228' : '#4A4F5A'; ctx.fillRect(sx, sy, sw, sh);
  if (screen === 'charge') { const on = chargeAt !== null && lt >= chargeAt, lv = on ? lerp(0.1, 0.95, easeOut(prog(lt, chargeAt + 0.15, chargeAt + 1.5))) : 0.1;
    const gw = sh * 0.9, gh = sh * 0.5, gx = -gw / 2, gy = -gh / 2 + sy + sh / 2 + h / 2 - h / 2 - (sy + sh / 2) + (sy + sh / 2) - 0; // battery glyph centred on the screen
    const cyy = sy + sh / 2; rr(ctx, gw / 2, cyy - gh * 0.18, 16, gh * 0.36, 6); ctx.fillStyle = C.paper; ctx.fill();
    rr(ctx, gx, cyy - gh / 2, gw, gh, 16); ctx.lineWidth = 8; ctx.strokeStyle = C.paper; ctx.stroke();
    const iw = (gw - 24) * lv; rr(ctx, gx + 12, cyy - gh / 2 + 12, iw, gh - 24, 10); ctx.fillStyle = on && lv > 0.25 ? C.mari : C.wreck; ctx.fill();
    if (on) { const pu = 1 + 0.08 * Math.sin((lt - chargeAt) * 9); ctx.save(); ctx.translate(0, cyy); ctx.scale(pu * gh / 150, pu * gh / 150); ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(-32, 8); ctx.lineTo(-2, 8); ctx.lineTo(-12, 60); ctx.lineTo(32, -8); ctx.lineTo(2, -8); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } }
  if (screen === 'grade') { const fx = sx + sw * 0.05, fy = sy + sh * 0.07, fw = sw * 0.56, fh = sh * 0.5; // footage frame: sky, sun, hills
    ctx.fillStyle = '#F4B183'; ctx.fillRect(fx, fy, fw, fh * 0.6); ctx.fillStyle = '#FFE2A8'; ctx.beginPath(); ctx.arc(fx + fw * 0.7, fy + fh * 0.45, fh * 0.16, 0, 2 * Math.PI - 1e-4); ctx.fill();
    ctx.fillStyle = '#5B7F6B'; ctx.beginPath(); ctx.moveTo(fx, fy + fh); ctx.lineTo(fx, fy + fh * 0.62); ctx.quadraticCurveTo(fx + fw * 0.3, fy + fh * 0.4, fx + fw * 0.55, fy + fh * 0.62); ctx.quadraticCurveTo(fx + fw * 0.8, fy + fh * 0.5, fx + fw, fy + fh * 0.6); ctx.lineTo(fx + fw, fy + fh); ctx.closePath(); ctx.fill();
    const cxp = sx + sw * 0.66, cyp = fy, cw2 = sw * 0.29, ch2 = fh, dr = easeOut(prog(lt, t0 + 0.2, t0 + 1.0)); // RGB curves panel
    ctx.strokeStyle = 'rgba(250,248,245,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(cxp, cyp, cw2, ch2);
    SUB.forEach((c, i) => { ctx.save(); ctx.beginPath(); ctx.rect(cxp, cyp - 4, cw2 * dr, ch2 + 8); ctx.clip(); ctx.beginPath(); ctx.moveTo(cxp, cyp + ch2); const b = 0.18 * Math.sin(lt * 1.3 + i * 2); ctx.bezierCurveTo(cxp + cw2 * 0.3, cyp + ch2 * (0.75 - b - i * 0.05), cxp + cw2 * 0.6, cyp + ch2 * (0.3 - b * 0.5 + i * 0.05), cxp + cw2, cyp); ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.stroke(); ctx.restore(); });
    const wy = sy + sh * 0.78, wr = sh * 0.14; SUB.forEach((c, i) => { const wx = sx + sw * (0.2 + i * 0.3), a = lt * 0.8 + i * 2.1, pe = clamp((lt - t0 - 0.3 - i * 0.12) / 0.25); if (pe <= 0) return; // colour wheels
      ctx.save(); ctx.globalAlpha *= pe; ctx.beginPath(); ctx.arc(wx, wy, wr, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#3A3E47'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.stroke();
      ctx.beginPath(); ctx.arc(wx + Math.cos(a) * wr * 0.45, wy + Math.sin(a) * wr * 0.45, wr * 0.18, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore(); }); }
  const sw2 = ((lt - t0) * 0.45) % 1.8 - 0.4; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(sx + sw2 * sw, sy); ctx.lineTo(sx + sw2 * sw + 80, sy); ctx.lineTo(sx + sw2 * sw - 60, sy + sh); ctx.lineTo(sx + sw2 * sw - 140, sy + sh); ctx.closePath(); ctx.fill(); // light sweep
  ctx.restore();
  if (mark && markAt !== null && lt >= markAt) { const me = K.spr(lt - markAt, 16, 0.5), mr = w * 0.09; ctx.save(); ctx.translate(w / 2 - mr * 0.4, -h / 2 + mr * 0.4); ctx.scale(lerp(1.6, 1, clamp(me)), lerp(1.6, 1, clamp(me)));
    ctx.beginPath(); ctx.arc(0, 0, mr, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = mark === 'x' ? C.wreck : '#30A46C'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = mr * 0.22; ctx.strokeStyle = C.paper; ctx.beginPath(); if (mark === 'x') { ctx.moveTo(-mr * 0.4, -mr * 0.4); ctx.lineTo(mr * 0.4, mr * 0.4); ctx.moveTo(mr * 0.4, -mr * 0.4); ctx.lineTo(-mr * 0.4, mr * 0.4); } else { ctx.moveTo(-mr * 0.45, 0); ctx.lineTo(-mr * 0.1, mr * 0.35); ctx.lineTo(mr * 0.45, -mr * 0.35); } ctx.stroke(); ctx.restore();
    K.burst(ctx, lt, markAt, { n: 9, r0: mr * 1.2, r1: mr * 2.4, size: 8, col: C.ink, seed: 3 }); }
  ctx.restore();
  if (label) txt(ctx, label, 0, h / 2 + dk + 80, 52, C.ink, fadeIn(lt, t0 + 0.1, 0.25));
}


function tabletOutline(ctx, lt, t0, { w = 620, view = 'front', screen = '', label = '', folioAt = null, standFail = false, failAt = null, ramAt = null, ram = 64, ssdAt = null, flat = false } = {}) {
  // (sow045) generic unbranded 13" 3:2 slate (thin bezel, camera dot, no logo), centre (0,0); `w` = long edge.
  // view 'front': screen '' = own abstract wallpaper (soft colour blobs + light sweep) · 'specs' = three spec rows.
  // view 'back': plain slab, camera bump top-left, 2 speaker slots; `ramAt` = centre turns into an X-ray panel
  //   (green board, SoC die, 4 memory packages light marigold one by one, counter rolls 0 → `ram` GB);
  //   `ssdAt` = a hatch (lower right) opens, the M.2 SSD slides out, a new one (marigold label) slides in, hatch
  //   closes, green tick (≈ 1.9 s).
  // view 'side': edge-on slab (two USB-C notches) on a desk line; pivot = back-bottom edge. `standFail` + `failAt`: a dashed
  //   ghost kickstand + red ✕ appear at failAt, the slate wobbles, tips backwards flat with a thud (+0.95 s).
  //   `folioAt`: starts lying flat (`flat` or after standFail), the keyboard folio slides in under it, the slate lifts
  //   onto it and the stand flap props it at 62° (flap line draws on), click + green tick (+1.0 s).
  const f = K.pop(lt, t0); if (!f) return; const h = w / 1.5, lw = Math.max(6, w / 80);
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.scale(f, f); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const tick = (x, y, r, at) => { if (at == null || lt < at) return; const me = K.spr(lt - at, 16, 0.5); ctx.save(); ctx.translate(x, y); ctx.scale(lerp(1.6, 1, clamp(me)), lerp(1.6, 1, clamp(me)));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#30A46C'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.45, -r * 0.35); ctx.stroke(); ctx.restore();
    K.burst(ctx, lt, at, { n: 9, r0: r * 1.2, r1: r * 2.3, size: 7, col: C.ink, seed: 5 }); };
  const cross = (x, y, r, at) => { if (at == null || lt < at) return; const me = K.spr(lt - at, 17, 0.5); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08 + 0.03 * Math.sin(lt * 3)); ctx.scale(lerp(1.8, 1, clamp(me)), lerp(1.8, 1, clamp(me)));
    for (const s of [1, -1]) { ctx.save(); ctx.rotate(s * Math.PI / 4); rr(ctx, -r, -r * 0.2, 2 * r, r * 0.4, r * 0.12); ctx.fillStyle = C.wreck; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-r * 0.85, -r * 0.13, r * 1.7, r * 0.08); ctx.restore(); }
    ctx.restore(); K.burst(ctx, lt, at, { n: 10, r0: r, r1: r * 2.2, size: 8, col: C.wreck, seed: 2 }); };
  if (view === 'front' || view === 'back') {
    const body = () => rr(ctx, -w / 2, -h / 2, w, h, w * 0.04);
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 14; body(); ctx.fillStyle = view === 'back' ? '#55524F' : '#2B2826'; ctx.fill(); ctx.restore();
    if (view === 'front') {
      const sx = -w / 2 + w * 0.03, sy = -h / 2 + w * 0.03, sw = w - w * 0.06, sh = h - w * 0.06; ctx.save(); rr(ctx, sx, sy, sw, sh, w * 0.018); ctx.clip();
      ctx.fillStyle = screen === 'specs' ? '#F4F2EE' : '#2F3550'; ctx.fillRect(sx, sy, sw, sh);
      if (screen !== 'specs') { const blobs = [['#7C5CFF', -0.18, 0.05, 0.42], ['#FF6FA3', 0.12, -0.12, 0.36], ['#FFB224', 0.26, 0.2, 0.3], ['#3EC6E0', -0.3, -0.22, 0.28]];
        blobs.forEach(([c, bx, by, br], i) => { const ox = 0.03 * Math.sin(lt * 0.7 + i * 1.7), oy = 0.03 * Math.cos(lt * 0.6 + i); const g = ctx.createRadialGradient((bx + ox) * w, (by + oy) * h, 0, (bx + ox) * w, (by + oy) * h, br * w);
          g.addColorStop(0, c); g.addColorStop(1, 'rgba(47,53,80,0)'); ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh); });
        ctx.fillStyle = 'rgba(21,19,18,0.35)'; ctx.fillRect(sx, sy + sh - h * 0.07, sw, h * 0.07); for (let k = 0; k < 6; k++) { rr(ctx, -h * 0.17 + k * h * 0.06, sy + sh - h * 0.055, h * 0.04, h * 0.04, 4); ctx.fillStyle = k === 2 ? C.mari : 'rgba(250,248,245,0.7)'; ctx.fill(); } }
      else { ['13" OLED', '120 HZ', 'MATTE'].forEach((s, i) => { const a = clamp((lt - t0 - 0.2 - i * 0.12) / 0.2); txt(ctx, s, 0, sy + sh * (0.3 + i * 0.25), Math.round(h * 0.13), C.ink, a); }); }
      const swp = ((lt - t0) * 0.45) % 1.8 - 0.4; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(sx + swp * sw, sy); ctx.lineTo(sx + swp * sw + 80, sy); ctx.lineTo(sx + swp * sw - 60, sy + sh); ctx.lineTo(sx + swp * sw - 140, sy + sh); ctx.closePath(); ctx.fill();
      ctx.restore(); ctx.beginPath(); ctx.arc(0, -h / 2 + w * 0.016, Math.max(3, w * 0.007), 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#6E6862'; ctx.fill(); // camera dot
    } else {
      K.hilite(ctx, body, -w / 2, -h / 2, w, h, { top: 0.3, a: 0.12, shade: 0.12 }); K.sheen(ctx, body, -w / 2, -h / 2, w, h, lt, { every: 3, a: 0.25 });
      rr(ctx, -w / 2 + w * 0.05, -h / 2 + w * 0.05, w * 0.11, w * 0.11, w * 0.03); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); // camera bump
      ctx.beginPath(); ctx.arc(-w / 2 + w * 0.105, -h / 2 + w * 0.105, w * 0.03, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#151312'; ctx.fill(); ctx.strokeStyle = '#8C847C'; ctx.lineWidth = 3; ctx.stroke();
      for (const sxx of [-1, 1]) { for (let k = 0; k < 5; k++) { rr(ctx, sxx * (w / 2 - w * 0.035) - 3, -h * 0.12 + k * h * 0.06, 6, h * 0.035, 3); ctx.fillStyle = '#2B2826'; ctx.fill(); } } // speaker slots
      if (ramAt != null && lt >= ramAt) { const pw = w * 0.56, ph = h * 0.52, op = easeOut(prog(lt, ramAt, ramAt + 0.3)); // X-ray panel
        ctx.save(); ctx.globalAlpha *= op; rr(ctx, -pw / 2, -ph / 2 - h * 0.04, pw, ph, 16); ctx.fillStyle = '#2F6E55'; ctx.fill(); ctx.save(); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -lt * 40; ctx.lineWidth = 5; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore();
        ctx.strokeStyle = 'rgba(255,196,90,0.35)'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-pw / 2 + 14, -ph / 2 - h * 0.04 + 18 + k * ph / 7); ctx.lineTo(pw / 2 - 14, -ph / 2 - h * 0.04 + 30 + k * ph / 7); ctx.stroke(); } // traces
        const cy = -h * 0.04; rr(ctx, -pw * 0.11, cy - ph * 0.17, pw * 0.22, ph * 0.34, 8); ctx.fillStyle = '#3A3633'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); // SoC
        rr(ctx, -pw * 0.07, cy - ph * 0.11, pw * 0.14, ph * 0.22, 5); ctx.fillStyle = '#8C847C'; ctx.fill();
        for (let k = 0; k < 4; k++) { const cx = (k < 2 ? -1 : 1) * pw * 0.3, cyy = cy + (k % 2 ? 1 : -1) * ph * 0.2, on = lt >= ramAt + 0.3 + k * 0.18, ce = on ? K.spr(lt - ramAt - 0.3 - k * 0.18, 18, 0.5) : 0;
          ctx.save(); ctx.translate(cx, cyy); ctx.scale(1 + 0.12 * (1 - Math.min(1, ce)) * (on ? 1 : 0), 1 + 0.12 * (1 - Math.min(1, ce)) * (on ? 1 : 0)); const cw = pw * 0.2, ch = ph * 0.26;
          if (on) { ctx.save(); ctx.shadowColor = 'rgba(255,178,36,0.9)'; ctx.shadowBlur = 24; rr(ctx, -cw / 2, -ch / 2, cw, ch, 6); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
          rr(ctx, -cw / 2, -ch / 2, cw, ch, 6); ctx.fillStyle = on ? C.mari : '#26231F'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = on ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.12)'; ctx.fillRect(-cw / 2 + 6, -ch / 2 + 5, cw - 12, ch * 0.18); ctx.restore(); }
        const v = Math.round(ram * clamp((lt - ramAt - 0.3) / 0.62)); ctx.save(); font(ctx, Math.round(h * 0.11), 'head'); const s = v + ' GB', tw = ctx.measureText(s).width + 30; rr(ctx, -tw / 2, cy + ph / 2 + 10, tw, h * 0.15, 12); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.mari; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, cy + ph / 2 + 10 + h * 0.075); ctx.restore();
        ctx.restore(); }
      if (ssdAt != null) { const hx = w * 0.06, hy = h * 0.12, hw = w * 0.34, hh = h * 0.24, op = easeInOut(prog(lt, ssdAt, ssdAt + 0.3)) * (1 - easeInOut(prog(lt, ssdAt + 1.6, ssdAt + 1.8)));
        const out1 = easeInOut(prog(lt, ssdAt + 0.3, ssdAt + 0.75)), swap = lt >= ssdAt + 0.95, in2 = easeInOut(prog(lt, ssdAt + 1.0, ssdAt + 1.5)), dx = swap ? lerp(w * 0.25, 0, in2) : lerp(0, w * 0.25, out1);
        rr(ctx, hx, hy, hw, hh, 8); ctx.fillStyle = '#1E1C1A'; ctx.globalAlpha *= 1; ctx.save(); ctx.globalAlpha *= op; ctx.fill(); ctx.restore();
        const sw = hw * 0.86, sh = hh * 0.44, sx0 = hx + hw * 0.07 + dx, sy0 = hy + hh / 2 - sh / 2, a = op > 0 || dx > 0 ? clamp(swap ? (lt - ssdAt - 0.95) / 0.08 : 1) : 0;
        if (op > 0.02 || (dx > 1)) { ctx.save(); ctx.globalAlpha *= a; rr(ctx, sx0, sy0, sw, sh, 6); ctx.fillStyle = '#3F8F6B'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
          for (let k = 0; k < 8; k++) { ctx.fillStyle = '#E8B84A'; ctx.fillRect(sx0 + 4, sy0 + 5 + k * (sh - 10) / 8, sw * 0.06, (sh - 10) / 8 - 2); } // gold pins
          rr(ctx, sx0 + sw * 0.18, sy0 + sh * 0.18, sw * 0.28, sh * 0.64, 4); ctx.fillStyle = '#26231F'; ctx.fill(); rr(ctx, sx0 + sw * 0.52, sy0 + sh * 0.18, sw * 0.36, sh * 0.64, 4); ctx.fillStyle = swap ? C.mari : '#26231F'; ctx.fill(); ctx.restore(); }
        // hatch door: slides down out of the way while open, outline always visible
        const door = 1 - op; ctx.save(); rr(ctx, hx, hy, hw, hh, 8); ctx.clip(); ctx.fillStyle = '#5E5A56'; ctx.fillRect(hx, hy + hh * (1 - door), hw, hh * door + 1); ctx.restore();
        rr(ctx, hx, hy, hw, hh, 8); ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = op > 0 ? C.mari : 'rgba(21,19,18,0.5)'; ctx.stroke(); ctx.restore();
        for (const [px, py] of [[hx + 12, hy + 12], [hx + hw - 12, hy + hh - 12]]) { ctx.beginPath(); ctx.arc(px, py, 5, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#B9B2AA'; ctx.fill(); }
        tick(hx + hw + w * 0.02, hy - hh * 0.35, w * 0.065, ssdAt + 1.85); }
    }
    body(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore(); if (label) txt(ctx, label, 0, h / 2 + 80, 52, C.ink, fadeIn(lt, t0 + 0.1, 0.25)); return;
  }
  // ---- side view ----
  const Ls = w * 0.667, t = Math.max(14, Ls * 0.04), deskY = Ls * 0.55, P0x = -Ls * 0.3;
  ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(Ls * 0.15, deskY + 10, w * 0.5, 10, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w * 0.55, deskY); ctx.lineTo(w * 0.62, deskY); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(21,19,18,0.55)'; ctx.stroke(); // desk line
  let th = 84, px = P0x, py = deskY, wob = 0;
  if (standFail) { const fa = failAt ?? t0 + 0.4; if (lt > fa) { const u = lt - fa; wob = u < 0.5 ? 4 * Math.sin(u * 28) * (u / 0.5) : 0; }
    const tip = K.easeIn(prog(lt, fa + 0.5, fa + 0.95)), bnc = lt > fa + 0.95 ? 3 * Math.exp(-(lt - fa - 0.95) * 9) * Math.abs(Math.sin((lt - fa - 0.95) * 20)) : 0; th = lerp(84, 0, tip) + bnc + wob; }
  let fe = 0, Bx = -w * 0.62; const Lb = Ls * 1.05, bt = Math.max(12, t * 0.8);
  if (folioAt != null) { const sl = easeOut(prog(lt, folioAt, folioAt + 0.45)); Bx = lerp(-w * 0.62 - Lb, -Ls * 0.42, sl); fe = K.spr(lt - folioAt - 0.45, 12, 0.6); if (lt < folioAt + 0.45) fe = 0;
    const tgx = Bx + Lb * 0.2 + t, tgy = deskY - bt; px = lerp(P0x, tgx, clamp(fe * 1.4)); py = lerp(deskY, tgy, clamp(fe * 1.4)); th = lerp(0, 62, fe); }
  else if (flat) th = 0;
  if (folioAt != null && lt >= folioAt) { ctx.save(); ctx.globalAlpha *= clamp((lt - folioAt) / 0.1); const base = () => rr(ctx, Bx, deskY - bt, Lb, bt, bt / 2);
    base(); ctx.fillStyle = '#3A3633'; ctx.fill(); K.hilite(ctx, base, Bx, deskY - bt, Lb, bt, { top: 0.4, a: 0.25, shade: 0 }); base(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let k = 0; k < 9; k++) { rr(ctx, Bx + Lb * 0.12 + k * Lb * 0.07, deskY - bt - 5, Lb * 0.05, 6, 2); ctx.fillStyle = '#6E6862'; ctx.fill(); } ctx.restore(); }
  const R = th * Math.PI / 180, dx = Math.cos(R), dy = -Math.sin(R), nx = -Math.sin(R), ny = -Math.cos(R); // slab along d, thickness toward the front (n)
  if (folioAt != null && fe > 0.05) { const a = Ls * 0.52, sxp = px + dx * a, syp = py + dy * a, ex = Bx + Lb * 0.92, ey = deskY - bt, d = clamp((fe - 0.05) / 0.5);
    ctx.beginPath(); ctx.moveTo(sxp, syp); ctx.lineTo(lerp(sxp, ex, d), lerp(syp, ey, d)); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#6E6862'; ctx.stroke(); // stand flap
    ctx.beginPath(); ctx.arc(sxp, syp, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); }
  if (standFail) { const fa = failAt ?? t0 + 0.4; if (lt >= fa) { const ga = clamp((lt - fa) / 0.2) * (1 - 0.6 * clamp((lt - fa - 0.5) / 0.3)); const a = Ls * 0.5, gx = P0x + Math.cos(84 * Math.PI / 180) * a, gy = deskY - Math.sin(84 * Math.PI / 180) * a, ex = P0x + Ls * 0.42;
      ctx.save(); ctx.globalAlpha *= ga; ctx.setLineDash([16, 12]); ctx.lineWidth = 8; ctx.strokeStyle = C.stone; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(ex, deskY); ctx.stroke(); ctx.restore();
      cross((gx + ex) / 2 + 30, (gy + deskY) / 2, Math.max(40, w * 0.075), fa); }
    K.burst(ctx, lt, fa + 0.95, { n: 12, r0: 30, r1: Ls * 0.5, size: 8, col: C.ink, seed: 4 }); }
  const slab = () => { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx * Ls, py + dy * Ls); ctx.lineTo(px + dx * Ls + nx * t, py + dy * Ls + ny * t); ctx.lineTo(px + nx * t, py + ny * t); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; slab(); ctx.fillStyle = '#55524F'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(px + nx * t * 0.8, py + ny * t * 0.8); ctx.lineTo(px + dx * Ls + nx * t * 0.8, py + dy * Ls + ny * t * 0.8); ctx.lineWidth = Math.max(3, t * 0.25); ctx.strokeStyle = '#151312'; ctx.stroke(); // glass edge
  for (const u of [0.22, 0.34]) { const cx = px + dx * Ls * u + nx * t * 0.45, cy = py + dy * Ls * u + ny * t * 0.45; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-R); rr(ctx, -Ls * 0.035, -t * 0.22, Ls * 0.07, t * 0.44, t * 0.2); ctx.fillStyle = '#151312'; ctx.fill(); ctx.restore(); } // USB-C notches
  slab(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  if (folioAt != null) tick(Bx + Lb + w * 0.04, deskY - Ls * 0.62, w * 0.065, folioAt + 1.0);
  ctx.restore(); if (label) txt(ctx, label, 0, deskY + 80, 52, C.ink, fadeIn(lt, t0 + 0.1, 0.25));
}
Object.assign(K, { frameStrip, pixelGrid, monitorOutline, phoneOutline, laptopOutline, tabletOutline });
};
