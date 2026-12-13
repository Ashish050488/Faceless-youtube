// kit component group 'latency': input lag, render pipeline, frame reprojection. Our own flat drawings — no brand logos.
// latencyPipeline: 5 stations in a row (~`w` × 300, (0,0) = centre): MOUSE · CPU · QUEUE · GPU · DISPLAY, each a white
//   card with its own drawn icon (gaming mouse, chip with pins, stacked job trays, 2-fan card, monitor) + name under it,
//   ink arrows between. `steps` [t…] = times a glowing marigold dot ("your move") arrives at station i (eased hop, the
//   station rings marigold + burst). `queue` = trays waiting; `queueTo` + `queueAt` piles them up or collapses them
//   (0 → dashed "EMPTY"). `oldAt`: the dot greys and an "older" clock ticks. `drawAt`: the GPU screen fills line by line.
//   `latestAt`: an ember dashed arc from CPU over to the display ("LATEST MOUSE"), `warpAt`: a marigold WARP diamond
//   drops between GPU and display. `jit` = label "JUST IN TIME" between CPU and GPU from `jitAt`. `hl` [t…] rings each
//   station in turn (for "Mouse. CPU. Queue. GPU. Display.").
// frameWarpShift: a monitor (`w` wide, 16:9 screen, stand) showing `img`; from `shiftAt` the finished frame slides
//   `dx` (fraction of the screen width, + = right) and tilts `tilt`°; a dashed ember outline keeps the old position.
//   `holes`: the revealed edge is a grey checkerboard (missing pixels) with a pulsing wreck outline; `fillAt` fills the
//   holes cell by cell from the frame's own edge colours. `cross`: crosshair at the screen centre; `ghost` = a
//   target ring that sits where the frame put it and a dashed "now" ring where it really is. `label` under the stand.
// inpaintFill: 3 earlier frames fanned on the left (CAMERA = frame + camera frustum, COLOUR = frame, DEPTH = grey depth
//   bands), arrows flow from them into a big frame with checkerboard holes on its left edge; from `fillAt` the hole
//   cells turn into real pixels in a random order (1.2 s) with a small sparkle each, then a check badge pops.
// vrHeadset: flat VR headset front view (visor, 2 lenses, foam, strap, sensors) on a head-turn arc; from `turnAt` it
//   turns (slides + squashes), a view card above shows the picture counter-shift so it stays steady (reprojection).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, spr, sheen, hilite, burst } = K;
const TAU = Math.PI * 2 - 1e-4;
const txt = (ctx, s, x, y, px, col = C.ink, kind = 'head', align = 'center') => { font(ctx, px, kind); ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; };
const shadowFill = (ctx, path, fill, blur = 24, oy = 10, a = 0.2) => { ctx.save(); ctx.shadowColor = `rgba(21,19,18,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; path(); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); };
const arrow = (ctx, x0, y0, x1, y1, col = C.ink, lw = 7, head = 22) => { const a = Math.atan2(y1 - y0, x1 - x0); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head); ctx.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head); ctx.closePath(); ctx.fill(); };
const checker = (ctx, x, y, w, h, c = 22, ox = 0) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#D9D4CE'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#B9B2AA';
  for (let i = Math.floor((x - ox) / c) - 1; i * c + ox < x + w; i++) for (let j = 0; j * c < h; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * c + ox, y + j * c, c, c); ctx.restore(); };

// --- station icons (drawn around 0,0, ~120 px) ------------------------------------------------------------------------
function iconMouse(ctx, lt) { const p = () => { ctx.beginPath(); ctx.ellipse(0, 6, 46, 66, 0, 0, TAU); };
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(0, -90, 30, -86, 26, -112); ctx.stroke(); // cable
  shadowFill(ctx, p, '#2A2624', 10, 5, 0.25); hilite(ctx, p, -46, -60, 92, 132, { a: 0.18, shade: 0.2 }); p(); ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(250,248,245,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -8); ctx.moveTo(-44, -8); ctx.quadraticCurveTo(0, 2, 44, -8); ctx.stroke();
  rr(ctx, -6, -46, 12, 26, 6); ctx.fillStyle = C.mari; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); // wheel
  ctx.fillStyle = C.mari; ctx.globalAlpha *= 0.6 + 0.4 * Math.sin(lt * 4); ctx.fillRect(-30, 46, 60, 5); }
function iconChip(ctx, lt, pulse = 0) { ctx.fillStyle = C.ink; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const o = -40 + i * 20; ctx.fillRect(o - 4, s * 62 - 8, 8, 16); ctx.fillRect(s * 62 - 8, o - 4, 16, 8); }
  const p = () => rr(ctx, -54, -54, 108, 108, 14); shadowFill(ctx, p, '#3B7A57', 10, 4, 0.25); p(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  const d = () => rr(ctx, -30, -30, 60, 60, 8); d(); ctx.fillStyle = pulse > 0 ? `rgb(${Math.round(lerp(200, 255, pulse))},${Math.round(lerp(200, 178, pulse))},${Math.round(lerp(196, 36, pulse))})` : '#C8C3BD'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(21,19,18,0.35)'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ctx.fillRect(-22 + i * 16, -22 + j * 16, 11, 11);
  sheen(ctx, d, -30, -30, 60, 60, lt, { every: 2.8, a: 0.4 }); ctx.beginPath(); ctx.arc(-42, -42, 4, 0, TAU); ctx.fillStyle = C.paper; ctx.fill(); }
function iconTray(ctx, y, col = '#fff', a = 1) { ctx.save(); ctx.globalAlpha *= a; const p = () => rr(ctx, -60, y - 14, 120, 28, 8); shadowFill(ctx, p, col, 8, 3, 0.18); p(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.stone; ctx.fillRect(-46, y - 3, 50, 6); ctx.beginPath(); ctx.arc(42, y, 5, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
function iconGpu(ctx, lt, spin = 0) { const p = () => rr(ctx, -66, -38, 132, 76, 12); shadowFill(ctx, p, '#2E2A27', 10, 4, 0.25); hilite(ctx, p, -66, -38, 132, 76, { a: 0.14, shade: 0.2 }); p(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const fx of [-32, 32]) { ctx.beginPath(); ctx.arc(fx, 0, 26, 0, TAU); ctx.fillStyle = '#4A4440'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#7A726B'; ctx.stroke();
    ctx.save(); ctx.translate(fx, 0); ctx.rotate(lt * (2 + spin * 14)); ctx.strokeStyle = '#A39A92'; ctx.lineWidth = 3; for (let b = 0; b < 7; b++) { ctx.rotate(TAU / 7); ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(12, -8, 22, -4); ctx.stroke(); } ctx.restore();
    ctx.beginPath(); ctx.arc(fx, 0, 6, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); }
  ctx.fillStyle = '#D4A93A'; for (let i = 0; i < 9; i++) ctx.fillRect(-50 + i * 10, 38, 6, 10); ctx.fillStyle = C.ink; ctx.fillRect(-70, -40, 8, 80); }
function iconMonitor(ctx, lt, fill = 0, frame = null) { const sw = 140, sh = 84; const p = () => rr(ctx, -sw / 2, -sh / 2 - 12, sw, sh, 10);
  ctx.fillStyle = C.ink; ctx.fillRect(-8, sh / 2 - 12, 16, 26); rr(ctx, -40, sh / 2 + 12, 80, 10, 5); ctx.fill();
  shadowFill(ctx, p, C.ink, 10, 4, 0.25); ctx.save(); rr(ctx, -sw / 2 + 7, -sh / 2 - 5, sw - 14, sh - 14, 6); ctx.clip();
  ctx.fillStyle = '#2C3440'; ctx.fillRect(-sw / 2, -sh / 2 - 12, sw, sh);
  if (fill > 0) { const fh = (sh - 14) * fill; if (frame) ctx.drawImage(frame, -sw / 2 + 7, -sh / 2 - 5, sw - 14, sh - 14); else { ctx.fillStyle = C.mari; ctx.fillRect(-sw / 2, -sh / 2 - 5, sw, sh); }
    ctx.fillStyle = '#2C3440'; ctx.fillRect(-sw / 2, -sh / 2 - 5 + fh, sw, sh); }
  ctx.restore(); ctx.save(); rr(ctx, -sw / 2 + 7, -sh / 2 - 5, sw - 14, sh - 14, 6); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-sw / 2, -sh / 2); ctx.lineTo(-sw / 2 + 50, -sh / 2); ctx.lineTo(-sw / 2 + 10, sh / 2); ctx.lineTo(-sw / 2 - 40, sh / 2); ctx.fill(); ctx.restore(); }

// --- latencyPipeline -------------------------------------------------------------------------------------------------
const NAMES = ['MOUSE', 'CPU', 'QUEUE', 'GPU', 'DISPLAY'];
function latencyPipeline(ctx, lt, t0, { w = 1500, steps = [], queue = 2, queueTo = null, queueAt = null, oldAt = null, drawAt = null, latestAt = null, warpAt = null, jitAt = null, jit = 'JUST IN TIME', hl = [], frame = null } = {}) {
  if (lt < t0) return;
  const n = 5, cw = 210, ch = 210, gap = (w - n * cw) / (n - 1), xs = [...Array(n)].map((_, i) => -w / 2 + cw / 2 + i * (cw + gap));
  // arrows
  for (let i = 0; i < n - 1; i++) { const a = easeOut(prog(lt, t0 + 0.15 + i * 0.07, t0 + 0.45 + i * 0.07)); if (a <= 0) continue; ctx.save(); ctx.globalAlpha *= a;
    arrow(ctx, xs[i] + cw / 2 + 14, 0, lerp(xs[i] + cw / 2 + 14, xs[i + 1] - cw / 2 - 14, a), 0, C.ink, 7, 24); ctx.restore(); }
  // queue count now
  let q = queue; const qa = queueAt === null ? 1e9 : queueAt;
  if (queueTo !== null && lt >= qa) q = Math.round(lerp(queue, queueTo, clamp((lt - qa) / Math.max(0.3, Math.abs(queueTo - queue) * 0.22))));
  const lit = (i) => { let m = 0; if (steps[i] !== undefined && lt >= steps[i]) m = Math.max(m, Math.exp(-(lt - steps[i]) * 2.2) * 0.9 + (i === arrivedAt() ? 0.35 : 0)); if (hl[i] !== undefined && lt >= hl[i]) m = Math.max(m, lt < (hl[i + 1] ?? hl[i] + 0.9) ? 1 : 0.25); return clamp(m); };
  const arrivedAt = () => { let k = -1; steps.forEach((s, i) => { if (lt >= s) k = i; }); return k; };
  xs.forEach((x, i) => { const e = spr(lt - t0 - i * 0.08, 14, 0.6); if (e <= 0) return; ctx.save(); ctx.translate(x, 0); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e)); ctx.translate(0, (1 - e) * 30);
    const card = () => rr(ctx, -cw / 2, -ch / 2, cw, ch, 26); shadowFill(ctx, card, '#fff', 26, 12, 0.16); hilite(ctx, card, -cw / 2, -ch / 2, cw, ch, { a: 0.1, shade: 0.06 });
    const L1 = lit(i); card(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (L1 > 0.02) { ctx.save(); ctx.globalAlpha *= L1; rr(ctx, -cw / 2 - 10, -ch / 2 - 10, cw + 20, ch + 20, 32); ctx.lineWidth = 9; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(0, -6);
    if (i === 0) iconMouse(ctx, lt);
    else if (i === 1) iconChip(ctx, lt, L1);
    else if (i === 2) { if (q <= 0) { ctx.save(); ctx.setLineDash([12, 10]); rr(ctx, -62, -40, 124, 80, 12); ctx.lineWidth = 4; ctx.strokeStyle = C.stone; ctx.stroke(); ctx.restore(); txt(ctx, 'EMPTY', 0, 0, 30, '#5E5852', 'bold'); }
      else { const qq = Math.min(q, 6), stepY = Math.min(30, 150 / qq); for (let k = 0; k < qq; k++) { const land = queueAt !== null && queueTo !== null && queueTo > queue && k >= queue ? easeOut(prog(lt, qa + (k - queue) * 0.22, qa + (k - queue) * 0.22 + 0.25)) : 1; iconTray(ctx, (qq - 1) * stepY / 2 - k * stepY - (1 - land) * 80, k === qq - 1 && q > 3 ? '#FBE7E2' : '#fff', land); }
        if (q > 3) txt(ctx, '×' + q, 78, -80, 34, C.ember); } }
    else if (i === 3) { iconGpu(ctx, lt, drawAt !== null && lt >= drawAt ? 1 : 0); }
    else iconMonitor(ctx, lt, drawAt !== null ? easeInOut(prog(lt, drawAt + 0.2, drawAt + 1.4)) * (steps[4] !== undefined && lt >= steps[4] ? 1 : 0.999) : (steps[4] !== undefined && lt >= steps[4] ? 1 : 0), frame);
    ctx.restore();
    if (i === 3 && drawAt !== null && lt >= drawAt) { const f = clamp((lt - drawAt) / 1.4); rr(ctx, -70, 66, 140, 14, 7); ctx.fillStyle = C.paperLine; ctx.fill(); rr(ctx, -70, 66, 140 * f, 14, 7); ctx.fillStyle = C.mari; ctx.fill(); }
    ctx.restore();
    txt(ctx, NAMES[i], x, ch / 2 + 44, 40, C.ink, 'head'); });
  // just in time label
  if (jitAt !== null && lt >= jitAt) { const e = spr(lt - jitAt, 16, 0.55); ctx.save(); ctx.translate((xs[1] + xs[3]) / 2, -ch / 2 - 56); ctx.scale(lerp(0.6, 1, e), lerp(0.6, 1, e)); ctx.globalAlpha *= clamp(e * 2);
    font(ctx, 36, 'head'); const tw = ctx.measureText(jit).width + 48; rr(ctx, -tw / 2, -30, tw, 60, 30); ctx.fillStyle = '#D8F3E3'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, jit, 0, 1, 36); ctx.restore(); }
  // latest mouse arc (Frame Warp)
  if (latestAt !== null && lt >= latestAt) { const p = easeInOut(prog(lt, latestAt, latestAt + 0.8)), x0 = xs[1], x1 = (xs[3] + xs[4]) / 2, y0 = -ch / 2 - 10, top = -ch / 2 - 170;
    ctx.save(); ctx.setLineDash([18, 12]); ctx.lineDashOffset = -lt * 60; ctx.strokeStyle = C.ember; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
    const N = 40; for (let k = 0; k <= N * p; k++) { const u = k / N, x = lerp(x0, x1, u), y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * top + u * u * (y0 + 40); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    if (p >= 1) { const ex = x1, ey = y0 + 40; arrow(ctx, ex - 14, ey - 30, ex, ey, C.ember, 7, 24); }
    ctx.restore();
    const e = spr(lt - latestAt - 0.3, 16, 0.55); if (e > 0) { ctx.save(); ctx.translate((x0 + x1) / 2, top + 10); ctx.scale(lerp(0.6, 1, e), lerp(0.6, 1, e)); ctx.globalAlpha *= clamp(e * 2); font(ctx, 34, 'head'); const s = 'LATEST MOUSE', tw = ctx.measureText(s).width + 44;
      rr(ctx, -tw / 2, -28, tw, 56, 28); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ember; ctx.stroke(); txt(ctx, s, 0, 1, 34, C.ember); ctx.restore(); } }
  // warp diamond between GPU and display
  if (warpAt !== null && lt >= warpAt) { const e = spr(lt - warpAt, 14, 0.5), x = (xs[3] + xs[4]) / 2; ctx.save(); ctx.translate(x, -(1 - clamp(e)) * 160); ctx.rotate(Math.PI / 4 + Math.sin(lt * 3) * 0.04);
    const d = () => rr(ctx, -46, -46, 92, 92, 14); shadowFill(ctx, d, C.mari, 16, 6, 0.25); hilite(ctx, d, -46, -46, 92, 92, { a: 0.25, shade: 0.12 }); d(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    txt(ctx, 'WARP', x, 2, 28, C.ink); burst(ctx, lt, warpAt + 0.25, { n: 8, r0: 70, r1: 130, size: 7, col: C.ink, seed: 3 }); }
  // travelling dot
  if (steps.length) { const k = arrivedAt(); let x, y = -ch / 2 - 26;
    const nx = steps.findIndex(s => s > lt); const tn = nx < 0 ? null : steps[nx];
    if (k < 0 && nx === 0) { if (lt < tn - 0.5) return; x = xs[0] - cw / 2 - 40; const u = easeInOut(prog(lt, tn - 0.5, tn)); x = lerp(x, xs[0], u); y = y - Math.sin(u * Math.PI) * 50; }
    else if (nx > 0 && lt > tn - 0.45) { const u = easeInOut(prog(lt, tn - 0.45, tn)); x = lerp(xs[k], xs[nx], u); y = y - Math.sin(u * Math.PI) * 70; }
    else x = xs[Math.max(0, k)];
    const old = oldAt !== null ? easeOut(prog(lt, oldAt, oldAt + 1.2)) : 0, col = old > 0 ? `rgb(${Math.round(lerp(255, 140, old))},${Math.round(lerp(178, 132, old))},${Math.round(lerp(36, 124, old))})` : C.mari;
    ctx.save(); ctx.globalAlpha *= 0.35 * (0.6 + 0.4 * Math.sin(lt * 8)); ctx.beginPath(); ctx.arc(x, y, 34, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(x - 7, y - 7, 6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
    if (old > 0) { ctx.save(); ctx.globalAlpha *= old; ctx.translate(x + 50, y - 20); ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.rotate(lt * 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -15); ctx.stroke(); ctx.restore(); } }
}

// --- frameWarpShift --------------------------------------------------------------------------------------------------
function frameWarpShift(ctx, lt, t0, { w = 900, img = null, shiftAt = null, dx = 0.12, tilt = 0, holes = false, fillAt = null, cross = false, ghost = false, label = '', old = true } = {}) {
  const f = pop(lt, t0); if (!f) return;
  const sw = w, sh = w * 9 / 16, bz = 22, by = -sh / 2;
  ctx.save(); ctx.scale(f, f);
  // stand
  ctx.fillStyle = '#2A2624'; rr(ctx, -34, sh / 2 + bz - 4, 68, 70, 8); ctx.fill(); rr(ctx, -150, sh / 2 + bz + 60, 300, 22, 11); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  const body = () => rr(ctx, -sw / 2 - bz, by - bz, sw + 2 * bz, sh + 2 * bz, 26); shadowFill(ctx, body, '#221F1D', 34, 16, 0.25); hilite(ctx, body, -sw / 2 - bz, by - bz, sw + 2 * bz, sh + 2 * bz, { a: 0.1, shade: 0.2 }); body(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  const u = shiftAt === null ? 0 : easeInOut(prog(lt, shiftAt, shiftAt + 0.6)), ox = u * dx * sw, rot = u * tilt * Math.PI / 180;
  ctx.save(); rr(ctx, -sw / 2, by, sw, sh, 8); ctx.clip();
  // revealed region = checkerboard (holes) or dark
  if (holes) checker(ctx, -sw / 2, by, sw, sh, 26); else { ctx.fillStyle = '#14171C'; ctx.fillRect(-sw / 2, by, sw, sh); }
  ctx.save(); ctx.translate(ox, 0); ctx.rotate(rot); if (img) ctx.drawImage(img, -sw / 2, by, sw, sh); else { ctx.fillStyle = '#4A6080'; ctx.fillRect(-sw / 2, by, sw, sh); } ctx.restore();
  // hole fill: cells along the revealed strip turn into real pixels
  if (holes && fillAt !== null && lt >= fillAt && img && u > 0) { const c = 26, stripW = Math.abs(ox) + 4, x0 = ox > 0 ? -sw / 2 : sw / 2 - stripW, cols = Math.ceil(stripW / c), rows = Math.ceil(sh / c);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const r = ((i * 73 + j * 151) % 97) / 97, tt = fillAt + r * 1.1; if (lt < tt) continue;
      const sx = ox > 0 ? 2 : img.width - 3, sy = (j + 0.5) / rows * img.height; const a = easeOut(prog(lt, tt, tt + 0.12)); ctx.save(); ctx.globalAlpha *= a;
      ctx.drawImage(img, sx, Math.min(img.height - 4, sy), 2, img.height / rows, x0 + i * c, by + j * c, c + 1, c + 1); ctx.restore(); } }
  // screen glare
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(-sw / 2, by); ctx.lineTo(-sw / 2 + sw * 0.3, by); ctx.lineTo(-sw / 2 + sw * 0.1, by + sh); ctx.lineTo(-sw / 2 - sw * 0.2, by + sh); ctx.fill();
  ctx.restore();
  // dashed old outline + hole outline
  if (u > 0 && old) { ctx.save(); ctx.globalAlpha *= clamp(u * 3); ctx.setLineDash([18, 12]); ctx.lineDashOffset = -lt * 40; ctx.strokeStyle = C.mari; ctx.lineWidth = 6; rr(ctx, -sw / 2 + 6, by + 6, sw - 12, sh - 12, 6); ctx.stroke(); ctx.restore(); }
  if (holes && u > 0.6) { const done = fillAt !== null && lt > fillAt + 1.3; if (!done) { const stripW = Math.abs(ox); ctx.save(); ctx.globalAlpha *= 0.6 + 0.4 * Math.sin(lt * 7); ctx.strokeStyle = C.wreck; ctx.lineWidth = 7; ctx.setLineDash([14, 10]);
    rr(ctx, ox > 0 ? -sw / 2 + 4 : sw / 2 - stripW - 4, by + 4, stripW, sh - 8, 6); ctx.stroke(); ctx.restore(); } }
  // shift arrow above the screen
  if (shiftAt !== null && lt >= shiftAt && Math.abs(dx) > 0) { ctx.save(); ctx.globalAlpha *= clamp((lt - shiftAt) * 4) * (1 - 0.6 * clamp((lt - shiftAt - 2.2))); const s = Math.sign(dx);
    arrow(ctx, -s * 90, by - bz - 46, -s * 90 + s * lerp(20, 180, u), by - bz - 46, C.ember, 9, 30); ctx.restore(); }
  // crosshair + ghost target
  if (cross) { const cx = 0, cy = by + sh / 2; ctx.save();
    if (ghost) { const gx = cx + ox + sw * 0.07, gy = cy - sh * 0.02; ctx.beginPath(); ctx.arc(gx, gy, 46, 0, TAU); ctx.fillStyle = 'rgba(229,72,77,0.35)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.wreck; ctx.stroke();
      ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(gx + sw * 0.11, gy, 46, 0, TAU); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); rr(ctx, gx + sw * 0.11 - 50, gy - 98, 100, 44, 22); ctx.fillStyle = C.ink; ctx.fill(); txt(ctx, 'NOW', gx + sw * 0.11, gy - 76, 30, C.paper); }
    ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(cx + a * 14, cy + b * 14); ctx.lineTo(cx + a * 40, cy + b * 40); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fillStyle = C.wreck; ctx.fill(); ctx.restore(); }
  // power LED
  ctx.beginPath(); ctx.arc(sw / 2 + bz / 2 - 2, sh / 2 + bz / 2 - 2, 4, 0, TAU); ctx.fillStyle = C.mari; ctx.fill();
  if (label) txt(ctx, label, 0, sh / 2 + bz + 130, 44, C.ink);
  ctx.restore();
}

// --- inpaintFill -----------------------------------------------------------------------------------------------------
function inpaintFill(ctx, lt, t0, { img = null, fillAt = null, labels = ['CAMERA', 'COLOUR', 'DEPTH'] } = {}) {
  if (lt < t0) return;
  const fw = 300, fh = 169, bw = 720, bh = 405, bx = 240, lx = -440;
  // three earlier frames
  labels.forEach((lab, i) => { const e = spr(lt - t0 - i * 0.12, 14, 0.6); if (e <= 0) return; const y = -230 + i * 230; ctx.save(); ctx.translate(lx, y + (1 - e) * 40); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e)); ctx.rotate((i - 1) * -0.03);
    const p = () => rr(ctx, -fw / 2, -fh / 2, fw, fh, 14); shadowFill(ctx, p, '#fff', 18, 8, 0.2);
    ctx.save(); p(); ctx.clip();
    if (i === 2) { for (let k = 0; k < 8; k++) { const g = Math.round(lerp(40, 230, k / 7)); ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(-fw / 2, -fh / 2 + k * fh / 8, fw, fh / 8 + 1); }
      ctx.fillStyle = 'rgba(21,19,18,0.55)'; ctx.fillRect(-fw / 2 + 30, -10, 60, fh); ctx.fillRect(fw / 2 - 100, -40, 70, fh); }
    else if (img) { ctx.drawImage(img, -fw / 2, -fh / 2, fw, fh); if (i === 1) { ctx.fillStyle = 'rgba(255,178,36,0.18)'; ctx.fillRect(-fw / 2, -fh / 2, fw, fh); } }
    if (i === 0) { ctx.strokeStyle = C.mari; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-fw / 2 + 40, fh / 2 - 30); ctx.lineTo(fw / 2 - 30, -fh / 2 + 20); ctx.moveTo(-fw / 2 + 40, fh / 2 - 30); ctx.lineTo(fw / 2 - 30, fh / 2 - 20); ctx.stroke();
      rr(ctx, -fw / 2 + 18, fh / 2 - 46, 44, 32, 6); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore(); p(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    font(ctx, 30, 'head'); const tw = ctx.measureText(lab).width + 32; rr(ctx, -tw / 2, fh / 2 - 20, tw, 44, 22); ctx.fillStyle = C.ink; ctx.fill(); txt(ctx, lab, 0, fh / 2 + 2, 30, C.paper);
    ctx.restore();
    // arrow into the big frame
    const a = easeOut(prog(lt, t0 + 0.4 + i * 0.12, t0 + 0.9 + i * 0.12)); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; const x0 = lx + fw / 2 + 20, y0 = y, x1 = bx - bw / 2 - 24, y1 = (i - 1) * 90;
      ctx.setLineDash([16, 10]); ctx.lineDashOffset = -lt * 50; ctx.strokeStyle = C.ember; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, a) - 10, lerp(y0, y1, a)); ctx.stroke(); ctx.setLineDash([]);
      if (a > 0.95) arrow(ctx, x1 - 30, lerp(y0, y1, 0.92), x1, y1, C.ember, 6, 22); ctx.restore(); } });
  // big frame with holes
  const e = spr(lt - t0 - 0.2, 13, 0.6); if (e <= 0) return; ctx.save(); ctx.translate(bx, 0); ctx.scale(lerp(0.88, 1, e), lerp(0.88, 1, e));
  const p = () => rr(ctx, -bw / 2 - 16, -bh / 2 - 16, bw + 32, bh + 32, 22); shadowFill(ctx, p, '#221F1D', 30, 14, 0.25); p(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(ctx, -bw / 2, -bh / 2, bw, bh, 8); ctx.clip(); if (img) ctx.drawImage(img, -bw / 2, -bh / 2, bw, bh);
  const c = 30, cols = Math.ceil(bw / c), rows = Math.ceil(bh / c); let open = 0, total = 0;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const hole = i < 3 || (i < 6 && ((i * 7 + j * 3) % 5 === 0)) || (i > cols - 3 && j % 4 === 1) || ((i * 13 + j * 29) % 41 === 0); if (!hole) continue; total++;
    const r = ((i * 73 + j * 151) % 97) / 97, tt = fillAt === null ? 1e9 : fillAt + r * 1.2; if (lt >= tt + 0.1) continue; open++;
    const a = lt >= tt ? 1 - (lt - tt) / 0.1 : 1; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = (i + j) % 2 ? '#D9D4CE' : '#B9B2AA'; ctx.fillRect(-bw / 2 + i * c, -bh / 2 + j * c, c, c); ctx.restore();
    if (lt >= tt && lt < tt + 0.25) { ctx.save(); ctx.globalAlpha *= 1 - (lt - tt) / 0.25; ctx.fillStyle = C.mari; ctx.beginPath(); ctx.arc(-bw / 2 + i * c + c / 2, -bh / 2 + j * c + c / 2, 6 + (lt - tt) * 40, 0, TAU); ctx.fill(); ctx.restore(); } }
  ctx.restore();
  if (open > 0) { ctx.save(); ctx.globalAlpha *= 0.55 + 0.45 * Math.sin(lt * 7); rr(ctx, -bw / 2 - 6, -bh / 2 - 6, bw + 12, bh + 12, 12); ctx.lineWidth = 6; ctx.strokeStyle = C.wreck; ctx.stroke(); ctx.restore(); }
  if (fillAt !== null && lt >= fillAt + 1.35) { const k = spr(lt - fillAt - 1.35, 16, 0.5); ctx.save(); ctx.translate(bw / 2 - 10, -bh / 2 + 10); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fillStyle = '#2E9E5B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-5, 16); ctx.lineTo(22, -16); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

// --- vrHeadset -------------------------------------------------------------------------------------------------------
function vrHeadset(ctx, lt, t0, { turnAt = null, img = null, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f);
  const turn = turnAt === null ? 0 : Math.sin(clamp((lt - turnAt) / 2.4) * Math.PI * 2) * clamp((lt - turnAt) * 3), hx = turn * 90, sq = 1 - Math.abs(turn) * 0.12;
  // view card above (counter-shifts so the picture stays put)
  const vw = 520, vh = 292, vy = -250; ctx.save(); const vp = () => rr(ctx, -vw / 2, vy - vh / 2, vw, vh, 18); shadowFill(ctx, vp, '#221F1D', 24, 10, 0.22); ctx.save(); vp(); ctx.clip();
  if (img) ctx.drawImage(img, -vw / 2 - 60 - hx * 0.1, vy - vh / 2 - 34, vw + 120, vh + 68); ctx.restore(); vp(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  txt(ctx, 'VIEW STAYS STEADY', 0, vy + vh / 2 + 36, 30, C.ink); ctx.restore();
  // turn arc + arrows
  ctx.save(); ctx.strokeStyle = C.stone; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.ellipse(0, 150, 300, 60, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  if (turnAt !== null && lt >= turnAt) { ctx.save(); ctx.globalAlpha *= clamp((lt - turnAt) * 3); const s = Math.sign(Math.cos(clamp((lt - turnAt) / 2.4) * Math.PI * 2)) || 1; arrow(ctx, -s * 200, 210, s * 200, 210, C.ember, 7, 26); ctx.restore(); }
  // headset
  ctx.save(); ctx.translate(hx, 120); ctx.scale(sq, 1);
  ctx.strokeStyle = '#3A3431'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-200, -10); ctx.quadraticCurveTo(-250, 40, -210, 90); ctx.moveTo(200, -10); ctx.quadraticCurveTo(250, 40, 210, 90); ctx.stroke(); // strap
  const b = () => rr(ctx, -200, -90, 400, 180, 70); shadowFill(ctx, b, '#F3F0EC', 30, 14, 0.25); hilite(ctx, b, -200, -90, 400, 180, { a: 0.2, shade: 0.18 }); b(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  const v = () => rr(ctx, -170, -64, 340, 128, 50); v(); ctx.fillStyle = '#26221F'; ctx.fill(); sheen(ctx, v, -170, -64, 340, 128, lt, { every: 2.4, a: 0.35 });
  for (const sx of [-80, 80]) { ctx.beginPath(); ctx.arc(sx, -6, 36, 0, TAU); ctx.fillStyle = '#3E4A5A'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#6E7B8C'; ctx.stroke(); ctx.beginPath(); ctx.arc(sx - 10, -16, 9, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); }
  for (const [sx, sy] of [[-150, -40], [150, -40], [-150, 40], [150, 40]]) { ctx.beginPath(); ctx.arc(sx, sy, 7, 0, TAU); ctx.fillStyle = C.mari; ctx.fill(); }
  rr(ctx, -40, 80, 80, 26, 10); ctx.fillStyle = '#D9D4CE'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); // nose foam
  ctx.restore();
  if (label) txt(ctx, label, 0, 330, 44, C.ink);
  ctx.restore();
}

Object.assign(K, { latencyPipeline, frameWarpShift, inpaintFill, vrHeadset });
};
