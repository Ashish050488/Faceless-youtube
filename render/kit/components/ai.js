// kit component group 'ai': AI-hardware explainers (our own flat drawings), drawn around (0,0); render.js places
// them with x, y, s. ventGrid (square grid of rounded holes on a dark plate; rows light up bottom→top with a glow and
// a counter label rolls with them — vents, speaker grilles, perforated cases), paramCloud (cluster of nodes + links
// that grows outward with t — AI model size, neural nets, parameters).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop } = K;
function ventGrid(ctx, lt, t0, litAt, { cols = 10, rows = 10, size = 520, label = '', dur = 1.0 } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const S = size, pad = 34, g = (S - 2 * pad) / cols, gr = (S - 2 * pad) / rows;
  ctx.beginPath(); rr(ctx, -S / 2, -S / 2, S, S, 34); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); rr(ctx, -S / 2 + 12, -S / 2 + 12, S - 24, S - 24, 26); ctx.lineWidth = 3; ctx.strokeStyle = C.stone; ctx.stroke(); // bevel
  const lit = lt >= litAt ? clamp((lt - litAt) / dur) : 0; // fraction of rows lit (bottom → top)
  for (let j = 0; j < rows; j++) { const rowOn = clamp(lit * rows - (rows - 1 - j)); // 0..1 for this row
    for (let i = 0; i < cols; i++) { const x = -S / 2 + pad + i * g + 5, y = -S / 2 + pad + j * gr + 5, w = g - 10, h = gr - 10;
      if (rowOn > 0) { ctx.save(); ctx.shadowColor = 'rgba(255,178,36,0.6)'; ctx.shadowBlur = 18 * rowOn; ctx.beginPath(); rr(ctx, x, y, w, h, 8); ctx.fillStyle = `rgba(255,${Math.round(lerp(120, 214, rowOn))},${Math.round(lerp(40, 120, rowOn))},${0.25 + 0.75 * rowOn})`; ctx.fill(); ctx.restore(); }
      else { ctx.beginPath(); rr(ctx, x, y, w, h, 8); ctx.fillStyle = '#0B0A09'; ctx.fill(); }
      ctx.beginPath(); rr(ctx, x, y, w, h, 8); ctx.lineWidth = 2.5; ctx.strokeStyle = C.inkLine; ctx.stroke(); } }
  // light sweep across the plate once lit
  if (lit > 0) { const sx = lerp(-S, S, (lt - litAt) % 2.4 / 2.4); ctx.save(); ctx.beginPath(); rr(ctx, -S / 2, -S / 2, S, S, 34); ctx.clip();
    const gd = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0); gd.addColorStop(0, 'rgba(255,255,255,0)'); gd.addColorStop(0.5, 'rgba(255,255,255,0.10)'); gd.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gd; ctx.fillRect(-S / 2, -S / 2, S, S); ctx.restore(); }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, S / 2 + 86); }
  ctx.restore();
}
// deterministic pseudo-random
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function paramCloud(ctx, lt, t0, { n = 60, r = 300, label = '', dur = 1.2 } = {}) {
  if (lt < t0) return; const t = clamp((lt - t0) / dur);
  const pts = []; for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd(i) * 0.6, d = Math.sqrt((i + 0.5) / n) * r * (0.85 + 0.15 * rnd(i + 99));
    pts.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * 0.78, d: d / r, k: i }); }
  ctx.save();
  const vis = p => clamp((t * 1.25 - p.d) / 0.25); // grows outward from the centre
  ctx.lineCap = 'round';
  for (let i = 1; i < n; i++) { const p = pts[i]; // each node links to its 2 nearest inner nodes
    const near = pts.slice(0, i).map(q => [Math.hypot(p.x - q.x, p.y - q.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [, q] of near) { const v = Math.min(vis(p), vis(q)); if (v <= 0) continue;
      ctx.globalAlpha = 0.9 * v; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(lerp(q.x, p.x, v), lerp(q.y, p.y, v)); ctx.lineWidth = 5; ctx.strokeStyle = C.stone; ctx.stroke(); } }
  for (const p of pts) { const v = vis(p); if (v <= 0) continue; const e = easeOut(v), br = 1 + 0.06 * Math.sin(lt * 3 + p.k);
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(p.x, p.y, (p.k % 5 ? 9 : 15) * e * br, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = p.k % 5 ? C.mari : C.ember; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
  if (label) { ctx.globalAlpha = clamp(t * 3); font(ctx, 64, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, r * 0.78 + 100); }
  ctx.restore();
}
Object.assign(K, { ventGrid, paramCloud });

// ---- sow038: inference explainers (tokenStream, hbmPipe, chefFridge, prefillDecodeSplit) ----
const MINT = '#3FB37F', LAVD = '#7C6CF0';
function chip_(ctx, x, y, w, h, fill, lt, { lw = 7 } = {}) { // rounded token chip with hilite
  const path = () => { ctx.beginPath(); rr(ctx, x, y, w, h, h * 0.3); };
  path(); ctx.fillStyle = fill; ctx.fill(); K.hilite(ctx, path, x, y, w, h, { a: 0.3, shade: 0.08 }); path(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
}
function dshadow(ctx, x, y, w, h, r, a = 0.13) { ctx.save(); ctx.fillStyle = `rgba(21,19,18,${a})`; ctx.beginPath(); rr(ctx, x + 10, y + 14, w, h, r); ctx.fill(); ctx.restore(); }
// tokenStream: chat window; word chips land one at a time (every `every` s) after a blinking cursor; `label` under it
function tokenStream(ctx, lt, t0, { words = ['The', 'chip', 'is', 'fast'], every = 0.45, w = 860, h = 330, label = '', prompt = true, startAt = null } = {}) {
  const f = pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f);
  const x0 = -w / 2, y0 = -h / 2; dshadow(ctx, x0, y0, w, h, 34);
  const body = () => { ctx.beginPath(); rr(ctx, x0, y0, w, h, 34); };
  body(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = C.paperSoft; ctx.fillRect(x0, y0, w, 62); ctx.restore();
  [C.wreck, C.mari, MINT].forEach((c, i) => { ctx.beginPath(); ctx.arc(x0 + 40 + i * 34, y0 + 31, 10, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(x0, y0 + 62); ctx.lineTo(x0 + w, y0 + 62); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  if (prompt) { ctx.beginPath(); rr(ctx, x0 + w - 300, y0 + 84, 260, 46, 23); ctx.fillStyle = C.paperLine; ctx.fill(); ctx.fillStyle = C.stone; for (let i = 0; i < 3; i++) { ctx.beginPath(); rr(ctx, x0 + w - 280 + i * 76, y0 + 101, 60, 12, 6); ctx.fill(); } }
  body(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, body, x0, y0, w, h, lt, { a: 0.25, every: 3.2 });
  // chips
  const ts = startAt ?? t0 + 0.35; font(ctx, 46, 'head'); let cx = x0 + 40, cy = y0 + (prompt ? 158 : 96); const ch = 70;
  const n = lt < ts ? 0 : Math.min(words.length, 1 + Math.floor((lt - ts) / every));
  for (let i = 0; i < n; i++) { const tw = ctx.measureText(words[i]).width + 44; if (cx + tw > x0 + w - 40) { cx = x0 + 40; cy += ch + 16; }
    const age = lt - (ts + i * every), e = K.spr(age, 18, 0.5), k = lerp(0.6, 1, e);
    ctx.save(); ctx.translate(cx + tw / 2, cy + ch / 2 - (1 - e) * 30); ctx.scale(k, k); ctx.globalAlpha *= clamp(e * 2);
    chip_(ctx, -tw / 2, -ch / 2, tw, ch, i === n - 1 && age < 0.5 ? C.mari : '#FFE3A8', lt, { lw: 5 });
    font(ctx, 46, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(words[i], 0, 3); ctx.restore();
    cx += tw + 14; }
  if (n < words.length || Math.floor(lt * 2.4) % 2 === 0) { if (cx > x0 + w - 60) { cx = x0 + 40; cy += ch + 16; } ctx.fillStyle = C.ember; ctx.fillRect(cx + 4, cy + 6, 12, ch - 12); }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, h / 2 + 84); }
  ctx.restore(); ctx.textAlign = 'left';
}
// hbmPipe: AI die (left) fed by 4 HBM stacks (right) through a pipe; labelled packets crawl to the die.
// width = pipe height (px); widenAt → widenTo eases the pipe wider (packets speed up); narrowAt → narrowTo; hlAt rings the stacks
function hbmPipe(ctx, lt, t0, { labels = ['weights', 'keys', 'values'], width = 60, widenAt = null, widenTo = 200, narrowAt = null, narrowTo = 34, hlAt = null, label = '', stackLabel = 'HBM' } = {}) {
  const f = pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f);
  let pw = width; if (widenAt != null && lt > widenAt) pw = lerp(width, widenTo, easeInOut(prog(lt, widenAt, widenAt + 0.8)));
  if (narrowAt != null && lt > narrowAt) pw = lerp(pw, narrowTo, easeInOut(prog(lt, narrowAt, narrowAt + 0.7)));
  // die
  const dx = -470, dw = 300; dshadow(ctx, dx - dw / 2, -dw / 2, dw, dw, 26);
  const die = () => { ctx.beginPath(); rr(ctx, dx - dw / 2, -dw / 2, dw, dw, 26); };
  die(); ctx.fillStyle = '#3A3530'; ctx.fill(); ctx.fillStyle = '#5E5750';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { ctx.beginPath(); rr(ctx, dx - 120 + i * 40, -120 + j * 40, 32, 32, 6); ctx.fill(); }
  const busy = 0.5 + 0.5 * Math.sin(lt * 9); ctx.fillStyle = `rgba(255,178,36,${0.25 + 0.5 * busy})`;
  for (let i = 0; i < 6; i++) { const k = (i * 7 + Math.floor(lt * 6)) % 36; ctx.beginPath(); rr(ctx, dx - 120 + (k % 6) * 40, -120 + Math.floor(k / 6) * 40, 32, 32, 6); ctx.fill(); }
  K.hilite(ctx, die, dx - dw / 2, -dw / 2, dw, dw, { a: 0.12 }); die(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); K.sheen(ctx, die, dx - dw / 2, -dw / 2, dw, dw, lt, { a: 0.3 });
  font(ctx, 40, 'head'); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // pipe
  const px0 = dx + dw / 2, px1 = 250; ctx.beginPath(); rr(ctx, px0 - 6, -pw / 2, px1 - px0 + 12, pw, Math.min(pw / 2, 24)); ctx.fillStyle = '#DCD5CC'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); rr(ctx, px0, -pw / 2 + 4, px1 - px0, pw - 8, Math.min(pw / 2, 20)); ctx.clip();
  const speed = 60 + pw * 2.6, gap = 210, ph = Math.max(26, Math.min(pw - 14, 60)); font(ctx, Math.max(18, Math.min(30, ph * 0.6)), 'head');
  for (let i = -1; i < 6; i++) { const xx = px1 - (((lt - t0) * speed) % gap) - i * gap; if (xx < px0 - 200 || xx > px1 + 10) continue;
    const t = labels[(i + 60 + Math.floor((lt - t0) * speed / gap)) % labels.length], tw = Math.max(ctx.measureText(t).width + 26, 80);
    ctx.beginPath(); rr(ctx, xx - tw, -ph / 2, tw, ph, ph * 0.3); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (xx - tw >= px0 + 4 && xx <= px1 - 4 && ph >= 30) { ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, xx - tw / 2, 2); } }
  ctx.restore();
  // HBM stacks 2×2
  const hl = hlAt != null && lt > hlAt ? easeOut(prog(lt, hlAt, hlAt + 0.4)) : 0;
  for (let k = 0; k < 4; k++) { const sx = 300 + (k % 2) * 150, sy = -150 + Math.floor(k / 2) * 170; dshadow(ctx, sx, sy, 120, 130, 12, 0.1);
    for (let j = 0; j < 6; j++) { const yy = sy + 108 - j * 20; ctx.beginPath(); rr(ctx, sx, yy, 120, 22, 6); ctx.fillStyle = j % 2 ? '#B9B0A6' : '#D6CEC4'; if (hl) ctx.fillStyle = j % 2 ? '#FFC65A' : '#FFDB91'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); } }
  ctx.beginPath(); ctx.moveTo(250, 0); ctx.lineTo(300, 0); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  if (hl) { ctx.save(); ctx.globalAlpha *= hl; ctx.beginPath(); ctx.ellipse(375, 0, 215 * (0.8 + 0.2 * hl), 225 * (0.8 + 0.2 * hl), 0, 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 10; ctx.strokeStyle = C.ember; ctx.stroke(); ctx.restore(); }
  font(ctx, 52, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(stackLabel, 375, 290); ctx.fillText('CHIP', dx, 290);
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ember; ctx.fillText(label, (px0 + px1) / 2, 290); }
  ctx.restore(); ctx.textAlign = 'left';
}
// chefFridge: flat chef at a stove (left), fridge `dist` px to the right; from walkAt the chef walks there and back
// (`trip` s per round trip, step counter above); moveAt = the fridge slides next to the stove and the pot steams fast; waitAt = chef taps foot
function chefFridge(ctx, lt, t0, { dist = 760, walkAt = null, trip = 1.6, moveAt = null, waitAt = null, counter = true } = {}) {
  const f = pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f);
  const stoveX = -520, floor = 220, mv = moveAt != null ? easeInOut(prog(lt, moveAt, moveAt + 0.9)) : 0, fx = lerp(stoveX + dist, stoveX + 250, mv);
  ctx.beginPath(); ctx.moveTo(-720, floor); ctx.lineTo(720, floor); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  // dashed path
  if (mv < 1) { ctx.save(); ctx.globalAlpha *= 1 - mv; ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.moveTo(stoveX + 120, floor + 30); ctx.lineTo(fx - 90, floor + 30); ctx.lineWidth = 5; ctx.strokeStyle = C.stone; ctx.stroke(); ctx.restore(); }
  // stove + pot
  dshadow(ctx, stoveX - 110, floor - 200, 220, 200, 14); ctx.beginPath(); rr(ctx, stoveX - 110, floor - 200, 220, 200, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); rr(ctx, stoveX - 80, floor - 140, 160, 110, 10); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  [-50, 50].forEach(k => { ctx.beginPath(); ctx.arc(stoveX + k, floor - 170, 12, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); });
  ctx.beginPath(); rr(ctx, stoveX - 85, floor - 290, 170, 90, 16); ctx.fillStyle = C.ember; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(stoveX - 110, floor - 270); ctx.lineTo(stoveX + 110, floor - 270); ctx.lineWidth = 9; ctx.stroke();
  const steam = mv > 0.5 ? 1 : 0.35; ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = ((lt * (mv > 0.5 ? 1.6 : 0.6)) + i / 3) % 1; ctx.globalAlpha = 0.45 * (1 - ph) * steam / 0.6;
    ctx.beginPath(); const sx = stoveX - 45 + i * 45, sy = floor - 300 - ph * 120; ctx.moveTo(sx, sy + 40); ctx.quadraticCurveTo(sx + 18, sy + 20, sx, sy); ctx.quadraticCurveTo(sx - 18, sy - 20, sx, sy - 40); ctx.lineWidth = 7; ctx.strokeStyle = C.stone; ctx.stroke(); } ctx.restore();
  // fridge
  dshadow(ctx, fx - 95, floor - 400, 190, 400, 22); const fr = () => { ctx.beginPath(); rr(ctx, fx - 95, floor - 400, 190, 400, 22); };
  fr(); ctx.fillStyle = '#DDF3FF'; ctx.fill(); K.hilite(ctx, fr, fx - 95, floor - 400, 190, 400, { a: 0.35 }); fr(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx - 95, floor - 260); ctx.lineTo(fx + 95, floor - 260); ctx.lineWidth = 6; ctx.stroke();
  [[floor - 340, 50], [floor - 210, 100]].forEach(([y, l]) => { ctx.beginPath(); ctx.moveTo(fx - 65, y); ctx.lineTo(fx - 65, y + l); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); });
  K.sheen(ctx, fr, fx - 95, floor - 400, 190, 400, lt, { a: 0.35, every: 2.8 });
  font(ctx, 44, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('MEMORY', fx, floor + 70); ctx.fillText('CHIP', stoveX, floor + 70);
  // chef position
  let cx = stoveX + 150, trips = 0, dir = 1, walking = false, tap = 0;
  if (walkAt != null && lt > walkAt && mv === 0) { const u = (lt - walkAt) / trip; trips = Math.floor(u); const q = u - trips; const far = fx - 170; walking = true;
    cx = q < 0.5 ? lerp(stoveX + 150, far, easeInOut(q * 2)) : lerp(far, stoveX + 150, easeInOut((q - 0.5) * 2)); dir = q < 0.5 ? 1 : -1; }
  if (mv > 0) { cx = stoveX + 150; walking = false; }
  if (waitAt != null && lt > waitAt) { walking = false; cx = stoveX + 150; tap = Math.max(0, Math.sin(lt * 14)) * 10; }
  const bob = walking ? Math.abs(Math.sin(lt * 14)) * 10 : 0, leg = walking ? Math.sin(lt * 14) * 26 : 0;
  ctx.save(); ctx.translate(cx, floor - bob); ctx.scale(dir, 1); ctx.lineCap = 'round'; ctx.strokeStyle = C.ink;
  ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-10, -110); ctx.lineTo(-10 - leg, 0); ctx.moveTo(10, -110); ctx.lineTo(10 + leg, -tap); ctx.stroke();
  ctx.beginPath(); rr(ctx, -50, -260, 100, 160, 40); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = C.ink; [-200, -165, -130].forEach(y => { ctx.beginPath(); ctx.arc(0, y, 6, 0, Math.PI * 2 - 1e-4); ctx.fill(); });
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-40, -230); ctx.lineTo(-62 - leg * 0.6, -150); ctx.moveTo(40, -230); ctx.lineTo(70, -170 + (walking ? -leg * 0.6 : 0)); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -300, 44, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#F2C9A0'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(16, -306, 5, 0, Math.PI * 2 - 1e-4); ctx.fill();
  ctx.beginPath(); rr(ctx, -40, -380, 80, 44, 8); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  [-24, 0, 24].forEach(k => { ctx.beginPath(); ctx.arc(k, -384, 22, Math.PI, 0); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.stroke(); });
  ctx.restore();
  if (counter && walkAt != null && lt > walkAt && mv === 0) { const tc = Math.min(trips + 1, 99); font(ctx, 52, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(`TRIP ${tc}`, (stoveX + fx) / 2, floor - 450); }
  ctx.restore(); ctx.textAlign = 'left';
}
// prefillDecodeSplit: chip 1 PREFILL (lavender) + chip 2 DECODE (mint, SRAM) joined by a link with moving packets;
// promptAt: prompt card slides into chip 1 · handAt: hand-off arrow arcs 1 → 2 · tokensAt: token chips stream out of chip 2; sdk pill under the link
function prefillDecodeSplit(ctx, lt, t0, { linkAt = null, promptAt = null, handAt = null, tokensAt = null, sdk = '', names = ['TRAINIUM3', 'SRAM CHIP'], roles = ['PREFILL', 'DECODE'], every = 0.16 } = {}) {
  const f = pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f);
  const cs = 300, X = [-360, 360];
  const la = linkAt == null ? t0 + 0.4 : linkAt, lp = easeOut(prog(lt, la, la + 0.5));
  if (lp > 0) { const xa = X[0] + cs / 2, xb = lerp(xa, X[1] - cs / 2, lp); ctx.beginPath(); rr(ctx, xa, -22, xb - xa, 44, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    if (lp >= 1) { ctx.fillStyle = C.mari; for (let i = 0; i < 6; i++) { const u = ((lt - la) * 0.9 + i / 6) % 1; ctx.beginPath(); ctx.arc(lerp(xa + 20, xb - 20, u), 0, 11, 0, Math.PI * 2 - 1e-4); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); } }
    if (sdk) { font(ctx, 40, 'head'); const tw = ctx.measureText(sdk).width + 50; ctx.globalAlpha *= lp; ctx.beginPath(); rr(ctx, -tw / 2, 70, tw, 66, 33); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sdk, 0, 105); ctx.globalAlpha = 1; } }
  [0, 1].forEach(k => { const x = X[k], col = k ? '#BFEBD4' : '#D8D1FB', acc = k ? MINT : LAVD; const e = K.spr(lt - t0 - k * 0.15, 16, 0.55); if (e <= 0) return;
    ctx.save(); ctx.translate(x, (1 - e) * 40); ctx.scale(lerp(0.85, 1, e), lerp(0.85, 1, e));
    for (let i = 0; i < 7; i++) { ctx.fillStyle = '#B08A3A'; [[-cs / 2 - 18, -cs / 2 + 30 + i * 40, 22, 14], [cs / 2 - 4, -cs / 2 + 30 + i * 40, 22, 14], [-cs / 2 + 30 + i * 40, -cs / 2 - 18, 14, 22], [-cs / 2 + 30 + i * 40, cs / 2 - 4, 14, 22]].forEach(r => ctx.fillRect(...r)); }
    dshadow(ctx, -cs / 2, -cs / 2, cs, cs, 30); const body = () => { ctx.beginPath(); rr(ctx, -cs / 2, -cs / 2, cs, cs, 30); };
    body(); ctx.fillStyle = col; ctx.fill(); K.hilite(ctx, body, -cs / 2, -cs / 2, cs, cs, { a: 0.3 });
    ctx.fillStyle = acc; ctx.globalAlpha = 0.35; if (k) { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); rr(ctx, -110 + i * 28, 10 + j * 26, 20, 18, 4); ctx.fill(); } } else { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); rr(ctx, -110 + i * 56, 10 + j * 52, 48, 44, 8); ctx.fill(); } }
    ctx.globalAlpha = 1; body(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); K.sheen(ctx, body, -cs / 2, -cs / 2, cs, cs, lt, { a: 0.3, phase: k });
    font(ctx, 52, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(roles[k], 0, -40);
    font(ctx, 40, 'head'); ctx.fillText(names[k], 0, cs / 2 + 70); ctx.restore(); });
  // prompt card into chip 1
  if (promptAt != null && lt > promptAt) { const u = easeInOut(prog(lt, promptAt, promptAt + 0.7)); const x = lerp(X[0] - 330, X[0] - 40, u), y = lerp(-250, -30, u), sc = lerp(1, 0.35, u);
    if (u < 1) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.beginPath(); rr(ctx, -90, -110, 180, 220, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.stone; for (let i = 0; i < 5; i++) { ctx.beginPath(); rr(ctx, -60, -76 + i * 34, i === 4 ? 70 : 120, 12, 6); ctx.fill(); } ctx.restore(); } }
  // hand-off arc
  if (handAt != null && lt > handAt) { const u = prog(lt, handAt, handAt + 0.5); K.stroked(ctx, () => { ctx.moveTo(X[0] + 60, -cs / 2 - 30); ctx.quadraticCurveTo(0, -cs / 2 - 200, X[1] - 60, -cs / 2 - 40); }, 900, u, { lw: 12, col: C.ember });
    if (u >= 1) { ctx.save(); ctx.translate(X[1] - 60, -cs / 2 - 40); ctx.rotate(0.85); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-38, -24); ctx.lineTo(-30, 18); ctx.closePath(); ctx.fillStyle = C.ember; ctx.fill(); ctx.restore(); } }
  // token chips out of chip 2
  if (tokensAt != null && lt > tokensAt) { font(ctx, 30, 'head'); const n = Math.floor((lt - tokensAt) / every); for (let i = Math.max(0, n - 6); i <= n; i++) { const age = lt - tokensAt - i * every, u = clamp(age / (every * 6));
      const x = X[1] + cs / 2 + 30 + u * 260, a = 1 - clamp((u - 0.75) / 0.25); if (age < 0) continue; ctx.save(); ctx.globalAlpha *= a; chip_(ctx, x, -24 + ((i % 3) - 1) * 66, 78, 48, i === n ? C.mari : '#FFE3A8', lt, { lw: 4 }); ctx.restore(); } }
  ctx.restore(); ctx.textAlign = 'left';
}
Object.assign(K, { tokenStream, hbmPipe, chefFridge, prefillDecodeSplit });
};
