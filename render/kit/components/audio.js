// kit component group 'audio': dongles, DACs and headphones. Drawn around (0,0) at 1080 scale; render.js places them
// with x, y, s. dacDongle (USB-C plug + cable + DAC housing with a 3.5 mm socket; gold plug glint, socket glow, sound
// arcs, 'split' cut-away of the cable: music lane vs power lane drifting apart), wiredHeadphones (over-ear headphones,
// coiled cable ending in a 3.5 mm plug that slides into a socket; notes + heart when plugged). Own generic drawings.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const BODY = '#2A2624', BODY_HI = '#4A4440', METAL = '#C9CDD2', METAL_D = '#8E949B', GOLD = '#E2B04A', GOLD_D = '#A9781E', GOLD_HI = '#FFE6A3';
const txt = (ctx, t, x, y, px, col, a = 1, kind = 'head') => { ctx.save(); ctx.globalAlpha *= a; font(ctx, px, kind); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); ctx.restore(); };
const shape = (ctx, x, y, w, h, r) => () => { ctx.beginPath(); rr(ctx, x, y, w, h, r); };
function fillStroke(ctx, path, fill, lw = 7) { path(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); }
function shadow(ctx, cx, cy, rx, ry, a = 0.14) { ctx.save(); ctx.fillStyle = `rgba(21,19,18,${a})`; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 - 1e-4); ctx.fill(); ctx.restore(); }

// USB-C plug on the dongle, pointing −x; (0,0) = where the cable enters the boot. gold: gold shell + glint sweep at goldAt
function dongPlug(ctx, lt, gold, goldAt) {
  const boot = shape(ctx, -120, -34, 120, 68, 16); fillStroke(ctx, boot, BODY); K.hilite(ctx, boot, -120, -34, 120, 68, { a: 0.16, shade: 0.12 });
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 3; i++) { rr(ctx, -40 - i * 16, -18, 6, 36, 3); ctx.fill(); } // grip ribs
  const g = gold && (goldAt == null || lt >= goldAt), shell = shape(ctx, -184, -22, 68, 44, 20);
  fillStroke(ctx, shell, g ? GOLD : METAL, 6);
  ctx.fillStyle = g ? GOLD_D : METAL_D; rr(ctx, -176, -8, 50, 16, 7); ctx.fill(); // tongue slot
  ctx.fillStyle = g ? GOLD_HI : 'rgba(255,255,255,0.8)'; rr(ctx, -176, -17, 48, 5, 2); ctx.fill();
  if (g) { K.sheen(ctx, shell, -184, -22, 68, 44, lt, { every: 1.4, a: 0.85, phase: goldAt ? -goldAt : 0 });
    if (goldAt != null) { const q = prog(lt, goldAt, goldAt + 0.5); if (q > 0 && q < 1) { // star glint
      ctx.save(); ctx.translate(-150, -30); ctx.rotate(q * 1.4); ctx.globalAlpha *= Math.sin(q * Math.PI); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      const s = 34; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * 0.28 : s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } } }
}
// DAC housing (rounded block) from x 0 to w; 3.5 mm socket on its right face at (w, 0)
function housing(ctx, lt, w, glowAt) {
  const h = 128, body = shape(ctx, 0, -h / 2, w, h, 30);
  fillStroke(ctx, body, BODY); K.hilite(ctx, body, 0, -h / 2, w, h, { a: 0.14, shade: 0.16 }); K.sheen(ctx, body, 0, -h / 2, w, h, lt, { every: 3.2, a: 0.22 });
  ctx.fillStyle = BODY_HI; rr(ctx, 26, -h / 2 + 14, w - 70, 10, 5); ctx.fill(); // edge chamfer highlight
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; rr(ctx, 40, -14, w - 130, 28, 10); ctx.fill(); // plain top plate (no brand mark)
  // socket end cap
  const cap = shape(ctx, w - 18, -h / 2 + 6, 44, h - 12, 16); fillStroke(ctx, cap, BODY_HI, 6);
  if (glowAt != null && lt >= glowAt) { const q = (lt - glowAt), a = 0.35 + 0.25 * Math.sin(q * 6); for (let i = 0; i < 2; i++) {
    const rp = 30 + ((q * 60 + i * 28) % 56); ctx.save(); ctx.globalAlpha *= a * (1 - (rp - 30) / 56); ctx.strokeStyle = C.mari; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(w + 4, 0, rp, 0, Math.PI * 2 - 1e-4); ctx.stroke(); ctx.restore(); } }
  ctx.beginPath(); ctx.arc(w + 4, 0, 26, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(w + 4, 0, 13, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.ink; ctx.fill();
}
// sound arcs out of the socket (alpha ≤ 0.5 so they never count as overlap)
function soundArcs(ctx, lt, t0, x, dense = 1) {
  if (t0 == null || lt < t0) return; const q = lt - t0, n = 3, sp = 0.9 / dense;
  for (let i = 0; i < n; i++) { const ph = ((q / sp) + i / n) % 1, r = 50 + ph * 150; ctx.save(); ctx.globalAlpha *= 0.5 * (1 - ph) * clamp(q / 0.2);
    ctx.strokeStyle = C.mari; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, 0, r, -0.6, 0.6); ctx.stroke(); ctx.restore(); }
}
// dacDongle: total ~ 900 × 140 px at s 1 (plug tip x −450 … socket x +450). mode 'split': straight cable shown as a
// cut-away tube with two lanes (ember music wave on top, ink power bolts below) that drift apart from splitAt.
// flip: mirrored, socket on the left at x −384.
function dacDongle(ctx, lt, t0, { gold = false, goldAt = null, glowAt = null, wavesAt = null, dense = 1, mode = '', splitAt = null, label = '', flip = false } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(50, 0, e));
  ctx.save(); if (flip) ctx.scale(-1, 1); // flip: socket faces −x (a plug can come in from the left)
  const split = mode === 'split', HX = 90, HW = 290; // housing from x 90 to 380 (socket at ~384)
  shadow(ctx, 0, 92, 430, 18);
  if (!split) { // short cable: a soft S from the plug boot (x −266) to the housing (x 90)
    ctx.save(); ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(-266, 0); ctx.bezierCurveTo(-150, 0, -110, -70, -20, -46); ctx.bezierCurveTo(40, -30, 50, 0, HX + 10, 0); };
    path(); ctx.strokeStyle = C.ink; ctx.lineWidth = 40; ctx.stroke(); path(); ctx.strokeStyle = BODY; ctx.lineWidth = 26; ctx.stroke();
    path(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6; ctx.translate(0, -6); ctx.stroke(); ctx.restore();
    ctx.fillStyle = BODY; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; rr(ctx, HX - 26, -24, 34, 48, 10); ctx.fill(); ctx.stroke(); // strain relief
  } else { // cut-away tube
    const sq = splitAt == null ? 1 : easeInOut(prog(lt, splitAt, splitAt + 0.7)), x0 = -266, x1 = HX, th = lerp(56, 120, sq);
    const tube = shape(ctx, x0, -th / 2, x1 - x0, th, th / 2); fillStroke(ctx, tube, BODY);
    const win = shape(ctx, x0 + 40, -th / 2 + 10, x1 - x0 - 80, th - 20, (th - 20) / 2);
    win(); ctx.fillStyle = '#FFF4DC'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); win(); ctx.clip(); const gap = lerp(0, 26, sq), xa = x0 + 40, xb = x1 - 40, ph = lt * 6;
    // shield between the lanes
    ctx.strokeStyle = C.stone; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.globalAlpha *= sq; ctx.beginPath(); ctx.moveTo(xa, 0); ctx.lineTo(xb, 0); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    // music lane (marigold sine)
    ctx.strokeStyle = C.ember; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = xa; x <= xb; x += 4) { const y = -gap + Math.sin((x - xa) / 18 - ph) * 9 * (0.5 + 0.5 * sq) - (sq < 0.05 ? 6 : 0); x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    // power lane (ink bolts travelling right)
    const by = gap + (sq < 0.05 ? 6 : 0); for (let i = -1; i < 6; i++) { const bx = xa + ((i * 64 + lt * 90) % 384); if (bx < xa - 20 || bx > xb + 20) continue;
      ctx.save(); ctx.translate(bx, by); ctx.scale(0.55, 0.55); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(-12, 4); ctx.lineTo(0, 4); ctx.lineTo(-6, 24); ctx.lineTo(12, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  ctx.save(); ctx.translate(-266, 0); dongPlug(ctx, lt, gold, goldAt); ctx.restore();
  ctx.save(); ctx.translate(HX, 0); housing(ctx, lt, HW, glowAt); ctx.restore();
  soundArcs(ctx, lt, wavesAt, HX + HW + 4, dense); ctx.restore();
  if (label) txt(ctx, label, 0, 170, 54, C.ink, fadeIn(lt, t0 + 0.2));
  ctx.restore();
}

// 3.5 mm jack plug pointing +x; (0,0) = tip; body behind it
function jackPlug(ctx) {
  ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink;
  const pin = shape(ctx, -86, -13, 86, 26, 12); pin(); ctx.fillStyle = METAL; ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillRect(-34, -13, 6, 26); ctx.fillRect(-58, -13, 6, 26); // insulator rings
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; rr(ctx, -80, -9, 70, 5, 2); ctx.fill();
  const body = shape(ctx, -206, -26, 122, 52, 14); fillStroke(ctx, body, BODY, 6); K.hilite(ctx, body, -206, -26, 122, 52, { a: 0.18, shade: 0.12 });
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 3; i++) { rr(ctx, -180 + i * 18, -16, 6, 32, 3); ctx.fill(); }
  ctx.restore();
}
// coiled cable along a cubic path (alpha 1); coils in the middle 30–75 %
function coilCable(ctx, p0, c1, c2, p1, lt) {
  const pt = (t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]; };
  const pts = []; const N = 160; for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + 0.005)), [x1, y1] = pt(Math.max(0, t - 0.005));
    let nx = -(y2 - y1), ny = x2 - x1; const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
    const env = clamp((t - 0.3) / 0.06) * clamp((0.75 - t) / 0.06), a = Math.sin(t * 150 + lt * 2) * 15 * env; pts.push([x + nx * a, y + ny * a]); }
  const stroke = (w, col) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; stroke(20, C.ink); stroke(9, BODY_HI); ctx.restore();
}
function heart(ctx, s, fill) { ctx.save(); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -40, -60, 0, -32); ctx.bezierCurveTo(40, -60, 60, -10, 0, 30); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6 / s; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-20, -26, 9, 6, -0.6, 0, Math.PI * 2 - 1e-4); ctx.fill(); ctx.restore(); }
function note(ctx, x, y, a) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 16, 12, -0.4, 0, Math.PI * 2 - 1e-4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 4); ctx.lineTo(x + 14, y - 60); ctx.lineTo(x + 38, y - 48); ctx.stroke(); ctx.restore(); }
// wiredHeadphones: over-ear headphones (~470 × 430 at s 1, centre of the headband arc at (0,−60)); cable from the left
// cup coils down to a 3.5 mm plug whose TIP lands on `plug` [dx, dy] (pointing +x) at plugAt (slides in 110 px).
// heart springs in above the headband at heartAt and beats; notes float up from the cups once plugged.
function wiredHeadphones(ctx, lt, t0, { plug = [380, 420], plugAt = null, heartAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(50, 0, e));
  const pa = plugAt ?? t0 + 0.3, ins = easeOut(prog(lt, pa, pa + 0.28)), pdx = lerp(-110, 0, ins);
  const tip = [plug[0] + pdx, plug[1]], back = [tip[0] - 206, tip[1]];
  coilCable(ctx, [-205, 150], [-230, 330], [back[0] - 120, back[1]], back, lt);
  ctx.save(); ctx.translate(tip[0], tip[1]); jackPlug(ctx); ctx.restore();
  if (plugAt != null && lt >= plugAt + 0.28) K.burst(ctx, lt, plugAt + 0.28, { n: 8, r0: 20, r1: 80, size: 7, col: C.mari, seed: 3 });
  // headband
  ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 40, 210, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 46; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 30; ctx.strokeStyle = BODY; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 40, 214, Math.PI * 1.25, Math.PI * 1.75); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 40, 196, Math.PI * 1.22, Math.PI * 1.78); ctx.lineWidth = 16; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); // padding
  // sliders + cups
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 200, 30);
    ctx.fillStyle = METAL; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; rr(ctx, -11, -60, 22, 70, 8); ctx.fill(); ctx.stroke();
    const cup = shape(ctx, -62, 0, 124, 190, 56); fillStroke(ctx, cup, BODY); K.hilite(ctx, cup, -62, 0, 124, 190, { a: 0.14, shade: 0.14 }); K.sheen(ctx, cup, -62, 0, 124, 190, lt, { every: 3, a: 0.25, phase: sx * 0.4 });
    const pad = shape(ctx, sx < 0 ? 30 : -54, 14, 24, 162, 12); fillStroke(ctx, pad, C.mari, 5); // cushion edge facing in
    ctx.beginPath(); ctx.arc(0, 95, 26, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = BODY_HI; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); // plain cap (no logo)
    ctx.restore(); }
  if (plugAt != null && lt > plugAt + 0.3) { const q = lt - plugAt - 0.3; for (let i = 0; i < 2; i++) { const ph = (q * 0.6 + i * 0.5) % 1; note(ctx, (i ? 300 : -300) + Math.sin(ph * 6) * 10, 120 - ph * 170, Math.sin(ph * Math.PI) * clamp(q * 3)); } }
  if (heartAt != null && lt >= heartAt) { const h = K.spr(lt - heartAt, 16, 0.5), beat = 1 + 0.08 * Math.max(0, Math.sin((lt - heartAt) * 7.5)); ctx.save(); ctx.translate(0, -250); heart(ctx, Math.max(0.001, h * beat * 1.2), C.wreck); ctx.restore();
    K.burst(ctx, lt, heartAt, { n: 8, r0: 40, r1: 120, size: 8, col: C.wreck, seed: 5 }); }
  if (label) txt(ctx, label, 0, 280, 54, C.ink, fadeIn(lt, t0 + 0.2));
  ctx.restore();
}

// ---- sow036: earbudsCase + dbMeter ----
// one stem-style earbud (generic, no logo), drawn upright: head (ear tip + body) at top, stem down; (0,0) = head centre.
// mics: n mic holes on the stem that light marigold from micsAt (0.12 s apart), with a pulsing glow ring.
function bud(ctx, lt, { mirror = false, mics = 0, micsAt = null, micOff = 0, col = '#F4F1EC' } = {}) {
  ctx.save(); if (mirror) ctx.scale(-1, 1);
  const stem = () => { ctx.beginPath(); rr(ctx, -10, 20, 52, 190, 26); }, head = () => { ctx.beginPath(); ctx.ellipse(0, 0, 74, 66, -0.25, 0, Math.PI * 2 - 1e-4); };
  fillStroke(ctx, stem, col, 6); K.hilite(ctx, stem, -10, 20, 52, 190, { a: 0.3, shade: 0.12 });
  ctx.fillStyle = METAL; rr(ctx, -4, 176, 40, 26, 12); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); // charge contacts cap
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(8, 190, 5, 0, Math.PI * 2 - 1e-4); ctx.arc(24, 190, 5, 0, Math.PI * 2 - 1e-4); ctx.fill();
  // ear tip (silicone) peeking left
  ctx.save(); ctx.beginPath(); ctx.ellipse(-66, -14, 34, 42, -0.3, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#B9B2AA'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-78, -16, 10, 16, -0.3, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#6E6760'; ctx.fill(); ctx.restore();
  fillStroke(ctx, head, col, 6); K.hilite(ctx, head, -74, -66, 148, 132, { a: 0.35, shade: 0.14 });
  ctx.fillStyle = 'rgba(21,19,18,0.18)'; rr(ctx, 14, -30, 34, 12, 6); ctx.fill(); // touch pad slot
  for (let i = 0; i < mics; i++) { const my = 70 + i * 48, on = micsAt != null && lt >= micsAt + (micOff + i) * 0.12, q = on ? lt - micsAt - (micOff + i) * 0.12 : 0;
    if (on) { const rp = 14 + ((q * 40) % 26); ctx.save(); ctx.globalAlpha *= 0.45 * (1 - (rp - 14) / 26); ctx.strokeStyle = C.mari; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(16, my, rp, 0, Math.PI * 2 - 1e-4); ctx.stroke(); ctx.restore(); }
    const pp = on ? 1 + 0.5 * Math.max(0, 1 - q / 0.2) : 1; ctx.beginPath(); ctx.arc(16, my, 9 * pp, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = on ? C.mari : C.ink; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}
// earbudsCase: generic open TWS case, front view, no logo (~520 × 560 at s 1; (0,0) = case centre). Lid closed at `at`, swings
// open at `openAt` (inner lid + magnets show), buds lift out at `liftAt` and float; `mics` 2 per bud light up from `micsAt`
// (left bud first) with a count readout "n MICS"; status LED blinks; `label` under it. col: body colour (white default).
function earbudsCase(ctx, lt, t0, { openAt = null, liftAt = null, micsAt = null, mics = 0, label = '', col = '#FFFFFF', dark = false } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(50, 0, e)); ctx.lineJoin = 'round';
  const body = dark ? BODY : col, inner = dark ? '#1C1918' : '#E6E0D8', bcol = dark ? '#3A3633' : '#F4F1EC';
  const op = openAt == null ? 0 : easeInOut(prog(lt, openAt, openAt + 0.45)), lift = liftAt == null ? 0 : K.spr(lt - liftAt, 12, 0.55), fl = Math.sin(lt * 2.4) * 4 * clamp(lift);
  shadow(ctx, 0, 250, 270, 22, 0.16);
  const W2 = 250, base = () => { ctx.beginPath(); ctx.moveTo(-W2, -40); ctx.lineTo(W2, -40); ctx.lineTo(W2, 120); ctx.bezierCurveTo(W2, 230, 150, 240, 0, 240); ctx.bezierCurveTo(-150, 240, -W2, 230, -W2, 120); ctx.closePath(); };
  // lid: closed = dome on top of base (y −40 up to −170); open = flipped up behind (inner face visible, y −40 → −300)
  const lidH = lerp(-130, -260, op), lid = () => { ctx.beginPath(); ctx.moveTo(-W2, -40); ctx.lineTo(-W2, -40 + lidH * 0.55); ctx.bezierCurveTo(-W2, -40 + lidH, -150, -40 + lidH * 1.05, 0, -40 + lidH * 1.05); ctx.bezierCurveTo(150, -40 + lidH * 1.05, W2, -40 + lidH, W2, -40 + lidH * 0.55); ctx.lineTo(W2, -40); ctx.closePath(); };
  if (op > 0.02) { fillStroke(ctx, lid, op > 0.5 ? inner : body, 7); if (op > 0.5) { ctx.fillStyle = 'rgba(21,19,18,0.12)'; rr(ctx, -150, -40 + lidH * 0.62, 300, 26, 13); ctx.fill();
      ctx.fillStyle = METAL_D; for (const mx of [-90, 90]) { ctx.beginPath(); ctx.arc(mx, -40 + lidH * 0.35, 12, 0, Math.PI * 2 - 1e-4); ctx.fill(); } } }
  // cradles + buds (drawn before the front of the base so the stems sink in)
  if (op > 0.3) { for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 110, -60 - lerp(0, 150, clamp(lift)) + fl); ctx.rotate(sd * 0.12);
      bud(ctx, lt, { mirror: sd > 0, mics: mics ? 2 : 0, micsAt, micOff: sd < 0 ? 0 : 2, col: bcol }); ctx.restore(); } }
  fillStroke(ctx, base, body, 7); K.hilite(ctx, base, -W2, -40, 2 * W2, 280, { a: 0.22, shade: 0.12 }); K.sheen(ctx, base, -W2, -40, 2 * W2, 280, lt - t0, { every: 3.0, a: 0.3 });
  // front lip of the cradles (inner well) so the buds look seated
  if (op > 0.3) { ctx.fillStyle = inner; ctx.beginPath(); ctx.ellipse(0, -40, W2 - 18, 22, 0, 0, Math.PI); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-W2, -40); ctx.lineTo(W2, -40); ctx.stroke(); }
  if (op <= 0.02) { fillStroke(ctx, lid, body, 7); ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -150, -150, 300, 18, 9); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-W2, -40); ctx.lineTo(W2, -40); ctx.stroke(); }
  // hinge seam + status LED
  const blink = (Math.floor(lt * 2) % 2 === 0) ? 1 : 0.35; ctx.save(); ctx.globalAlpha *= blink; ctx.fillStyle = op > 0.5 ? C.mari : '#C9C1B8'; ctx.beginPath(); ctx.arc(0, 150, 10, 0, Math.PI * 2 - 1e-4); ctx.fill(); ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 150, 10, 0, Math.PI * 2 - 1e-4); ctx.stroke();
  if (mics && micsAt != null && lt >= micsAt) { const k = Math.min(4, 1 + Math.floor((lt - micsAt) / 0.12)), b = K.spr(lt - micsAt, 16, 0.5);
    ctx.save(); ctx.translate(0, 60); ctx.scale(b, b); ctx.fillStyle = C.ink; rr(ctx, -120, -40, 240, 80, 40); ctx.fill(); txt(ctx, `${k} MICS`, 0, 2, 46, '#FFFFFF'); ctx.restore(); }
  if (label) txt(ctx, label, 0, 330, 54, C.ink, fadeIn(lt, t0 + 0.2));
  ctx.restore();
}
// dbMeter: horizontal noise-cancelling meter 0..max dB (~880 × 300 at s 1; (0,0) = bar centre). Left: ear with noise waves
// that shrink + fade as the bar fills (quieter). Bar: ticks every 5 dB, numbers every 10, marigold fill with a rolling
// readout "n dB" that rides the fill edge. fillAt → value over 0.6 s; toAt → toValue (second step, e.g. 25 → 32).
// ghost: dashed marker at another value (comparison); cross: wreck-red strike over the meter at crossAt (no ANC); label under.
function dbMeter(ctx, lt, t0, { value = 0, max = 40, fillAt = null, toValue = null, toAt = null, ghost = null, ghostAt = null, cross = false, crossAt = null, label = '', unit = 'dB', ends = false } = {}) { // ends (sow039): number only the first + last tick
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(50, 0, e)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  let v = fillAt == null ? 0 : value * easeOut(prog(lt, fillAt, fillAt + 0.6));
  if (toValue != null && toAt != null && lt > toAt) v = lerp(value, toValue, easeOut(prog(lt, toAt, toAt + 0.5)));
  const x0 = -230, x1 = 430, bw = x1 - x0, bh = 84, fx = x0 + bw * clamp(v / max), quiet = clamp(v / max);
  // ear (simple side view) with noise waves on its left
  ctx.save(); ctx.translate(-360, 0); const ear = () => { ctx.beginPath(); ctx.moveTo(-20, 70); ctx.bezierCurveTo(-70, 60, -70, -10, -50, -40); ctx.bezierCurveTo(-30, -90, 40, -100, 60, -50); ctx.bezierCurveTo(80, -10, 50, 20, 30, 40); ctx.bezierCurveTo(15, 60, 20, 90, -20, 70); ctx.closePath(); };
  fillStroke(ctx, ear, '#F6D8C8', 6); ctx.beginPath(); ctx.moveTo(-20, -40); ctx.bezierCurveTo(0, -70, 40, -50, 30, -15); ctx.bezierCurveTo(20, 10, 0, 0, 0, 20); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 3; i++) { const ph = ((lt * 1.4) + i / 3) % 1, a = (1 - quiet * 0.85) * (1 - ph) * 0.9, amp = lerp(14, 3, quiet); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = C.wreck; ctx.lineWidth = 7; ctx.beginPath();
    const xx = -100 - ph * 70; for (let y = -60; y <= 60; y += 6) { const x = xx + Math.sin(y / 9 + lt * 10 + i) * amp; y === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
  if (quiet > 0.5) { ctx.save(); ctx.globalAlpha *= clamp((quiet - 0.5) * 3); txt(ctx, 'shh', 70, -96, 34, '#5E5750'); ctx.restore(); }
  ctx.restore();
  // bar
  const bar = shape(ctx, x0, -bh / 2, bw, bh, bh / 2);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.14)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; bar(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  ctx.save(); bar(); ctx.clip(); if (fx > x0 + 2) { ctx.fillStyle = C.mari; ctx.fillRect(x0, -bh / 2, fx - x0, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x0, -bh / 2 + 10, fx - x0, 12); // glass highlight
    ctx.strokeStyle = 'rgba(194,65,12,0.35)'; ctx.lineWidth = 6; for (let sx = x0 - 60 + (lt * 80) % 40; sx < fx; sx += 40) { ctx.beginPath(); ctx.moveTo(sx, bh / 2); ctx.lineTo(sx + 40, -bh / 2); ctx.stroke(); } } // moving stripes
  ctx.restore(); bar(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); K.sheen(ctx, bar, x0, -bh / 2, bw, bh, lt - t0, { every: 2.6, a: 0.3 });
  for (let d = 0; d <= max; d += 5) { const tx = x0 + bw * d / max, maj = d % 10 === 0; ctx.strokeStyle = C.ink; ctx.lineWidth = maj ? 6 : 4; ctx.beginPath(); ctx.moveTo(tx, bh / 2 + 10); ctx.lineTo(tx, bh / 2 + (maj ? 34 : 24)); ctx.stroke();
    if (maj && (!ends || d === 0 || d === max)) txt(ctx, String(d), tx, bh / 2 + 66, 38, '#5E5750'); }
  if (ghost != null && (ghostAt == null || lt >= ghostAt)) { const gx = x0 + bw * ghost / max; ctx.save(); ctx.globalAlpha *= clamp((lt - (ghostAt ?? t0)) / 0.2); ctx.setLineDash([10, 9]); ctx.lineWidth = 6; ctx.strokeStyle = C.ember; ctx.beginPath(); ctx.moveTo(gx, -bh / 2 - 26); ctx.lineTo(gx, bh / 2 + 4); ctx.stroke(); ctx.restore(); }
  // readout bubble riding the fill edge
  if (fillAt != null && lt >= fillAt) { const shown = Math.round(v), bx = clamp(fx, x0 + 80, x1 - 80), b = K.spr(lt - fillAt, 16, 0.5);
    ctx.save(); ctx.translate(bx, -bh / 2 - 62); ctx.scale(b, b); ctx.fillStyle = C.ink; rr(ctx, -92, -40, 184, 80, 26); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, 38); ctx.lineTo(0, 58); ctx.lineTo(14, 38); ctx.fill();
    txt(ctx, `${shown} ${unit}`, 0, 2, 46, '#FFFFFF'); ctx.restore(); }
  if (cross && crossAt != null && lt >= crossAt) { const q = easeOut(prog(lt, crossAt, crossAt + 0.25)); ctx.save(); ctx.strokeStyle = C.wreck; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x0 - 20, 40); ctx.lineTo(lerp(x0 - 20, x1 + 20, q), lerp(40, -40, q)); ctx.stroke(); ctx.restore();
    txt(ctx, `0 ${unit}`, x0 + 90, -bh / 2 - 60, 46, C.ink, clamp((lt - crossAt) / 0.2)); }
  if (label) txt(ctx, label, 100, bh / 2 + 140, 54, C.ink, fadeIn(lt, t0 + 0.2));
  ctx.restore();
}
Object.assign(K, { dacDongle, wiredHeadphones, jackPlug, earbudsCase, dbMeter });
// ---- sow048: homepodMini ----
// homepodMini: generic round smart speaker (own drawing, no logo), ~620 × 520 body at s 1, (0,0) = body centre; listen rings
// rise to y ≈ −430. Squat sphere with a diamond-mesh fabric (`col` green/pink/blue/midnight/white or hex), glassy top disc with
// − / + marks and a swirling multi-colour glow, short woven cable out of the back. `listenAt` = glow brightens + 3 sound rings
// rise; `limitAt` = a ring meter round the top drains marigold → red (0.9 s), the glow greys out, − / + fade and a small
// hourglass pops above; `resumeAt` = ring refills, glow returns with a burst; `label` under it.
const HP = { green: ['#5B8A70', '#2F5241'], pink: ['#F1CBC6', '#C4918B'], blue: ['#4D6FA3', '#2A4470'], midnight: ['#3A3B42', '#1E1F24'], white: ['#F4F3F0', '#C9C6C0'] };
function hpGlow(ctx, lt, g, rx, ry) { // swirling glow inside the top disc, level g 0..1
  if (g <= 0) return; const cols = ['#FF5FA8', '#4FB4FF', '#9A6BFF', '#5FE0C8', '#FFB15C'];
  ctx.save(); ctx.globalAlpha *= g; ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < cols.length; i++) { const a = lt * (1.3 + i * 0.17) + i * 1.26, bx = Math.cos(a) * rx * 0.45, by = Math.sin(a) * ry * 0.4, R = rx * 0.62;
    const gr = ctx.createRadialGradient(bx, by, 0, bx, by, R); gr.addColorStop(0, cols[i] + 'CC'); gr.addColorStop(1, cols[i] + '00'); ctx.fillStyle = gr; ctx.fillRect(-rx, -ry, rx * 2, ry * 2); }
  ctx.restore();
}
function homepodMini(ctx, lt, t0, { col = 'green', listenAt = null, limitAt = null, resumeAt = null, glow = 1, cable = true, label = '' } = {}) {
  const f = K.pop(lt, t0); if (!f) return; const TAU = Math.PI * 2 - 1e-4, [base, dark] = HP[col] || [col, C.ink];
  const TY = -228, RX = 182, RY = 38, IRX = 158, IRY = 29;
  const lim = limitAt != null && lt >= limitAt, res = resumeAt != null && lt >= resumeAt;
  const drain = lim ? easeInOut(prog(lt, limitAt, limitAt + 0.9)) : 0, back = res ? easeOut(prog(lt, resumeAt, resumeAt + 0.45)) : 0;
  const off = lim ? clamp(prog(lt, limitAt + 0.6, limitAt + 1.0)) * (1 - back) : 0; // 1 = glow off
  const listen = listenAt != null && lt >= listenAt && !(lim && !res);
  const gl = glow * (1 - off) * (listen ? 1 + 0.25 * Math.sin((lt - listenAt) * 7) : 0.85);
  ctx.save(); ctx.scale(f, f); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  shadow(ctx, 0, 250, 270, 30, 0.16);
  if (cable) { ctx.beginPath(); ctx.moveTo(120, 200); ctx.bezierCurveTo(220, 250, 300, 262, 352, 236); ctx.lineWidth = 24; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 15; ctx.strokeStyle = base; ctx.stroke(); ctx.setLineDash([6, 8]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(352, 236); ctx.rotate(-0.45); rr(ctx, -6, -16, 44, 32, 9); ctx.fillStyle = '#E8E5E0'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  const body = () => { ctx.beginPath(); ctx.moveTo(-RX, TY); ctx.bezierCurveTo(-330, -175, -350, 140, -150, 236); ctx.quadraticCurveTo(0, 262, 150, 236); ctx.bezierCurveTo(350, 140, 330, -175, RX, TY); ctx.ellipse(0, TY, RX, RY, 0, 0, Math.PI, true); ctx.closePath(); };
  body(); ctx.fillStyle = base; ctx.fill();
  ctx.save(); body(); ctx.clip(); // diamond mesh + volume
  for (const [k, c, w] of [[0, 'rgba(21,19,18,0.22)', 4], [3, 'rgba(255,255,255,0.22)', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    for (let d = -700; d < 700; d += 22) { ctx.moveTo(d + k - 400, -300); ctx.lineTo(d + k + 400, 500); ctx.moveTo(d + k + 400, -300); ctx.lineTo(d + k - 400, 500); } ctx.stroke(); }
  const sg = ctx.createRadialGradient(-110, -90, 30, -40, 0, 380); sg.addColorStop(0, 'rgba(255,255,255,0.30)'); sg.addColorStop(0.55, 'rgba(255,255,255,0)'); sg.addColorStop(1, dark + 'AA');
  ctx.fillStyle = sg; ctx.fillRect(-360, -260, 720, 520); ctx.restore();
  body(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, body, -340, -244, 680, 500, lt, { every: 3.2, a: 0.16 });
  // top: rim + glass disc + glow
  ctx.beginPath(); ctx.ellipse(0, TY, RX, RY, 0, 0, TAU); ctx.fillStyle = dark; ctx.fill();
  const disc = () => { ctx.beginPath(); ctx.ellipse(0, TY + 2, IRX, IRY, 0, 0, TAU); };
  disc(); const dg = ctx.createLinearGradient(0, TY - IRY, 0, TY + IRY); dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(1, off > 0.5 ? '#B9B4AE' : '#E7E4EE'); ctx.fillStyle = dg; ctx.fill();
  ctx.save(); disc(); ctx.clip(); ctx.translate(0, TY + 2); hpGlow(ctx, lt, clamp(gl), IRX, IRY);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-50, -IRY * 0.55, IRX * 0.55, 7, -0.02, 0, TAU); ctx.fill(); ctx.restore(); // glass glint
  disc(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.globalAlpha *= 0.75 * (1 - off * 0.85); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-108, TY + 2); ctx.lineTo(-80, TY + 2); ctx.moveTo(80, TY + 2); ctx.lineTo(108, TY + 2); ctx.moveTo(94, TY - 11); ctx.lineTo(94, TY + 15); ctx.stroke(); ctx.restore();
  // listen rings
  if (listen) for (let i = 0; i < 3; i++) { const ph = ((lt - listenAt) * 0.8 + i / 3) % 1, y = TY - 60 - ph * 170, rx = 120 + ph * 110, ry = 22 + ph * 16;
    ctx.save(); ctx.globalAlpha *= Math.sin(ph * Math.PI) * 0.9; ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 15; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
  // limit meter
  if (lim) { const appear = easeOut(prog(lt, limitAt - 0.15, limitAt + 0.1)), frac = res ? back : 1 - drain, cc = frac > 0.45 ? C.mari : C.wreck;
    ctx.save(); ctx.globalAlpha *= appear; ctx.beginPath(); ctx.ellipse(0, TY, RX + 34, RY + 20, 0, 0, TAU); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#D9D3CC'; ctx.stroke();
    if (frac > 0.002) { ctx.beginPath(); ctx.ellipse(0, TY, RX + 34, RY + 20, 0, -Math.PI / 2, -Math.PI / 2 + frac * (Math.PI * 2 - 1e-3)); ctx.strokeStyle = cc; ctx.lineWidth = 12; ctx.stroke(); }
    ctx.restore();
    const he = K.spr(lt - limitAt - 0.85, 15, 0.55) * (1 - back); if (he > 0.01) { ctx.save(); ctx.translate(0, TY - 165); ctx.rotate(0.12 * Math.sin((lt - limitAt) * 3)); ctx.scale(0.38 * he, 0.38 * he);
      ctx.beginPath(); ctx.arc(0, 0, 250, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
      K.hourglass(ctx, 0, 0, lt, limitAt + 0.85, limitAt + 0.85, false); ctx.restore(); }
    if (res) K.burst(ctx, lt, resumeAt, { n: 12, r0: 200, r1: 330, size: 10, col: C.mari, seed: 5 }); }
  if (label) txt(ctx, label, 0, 330, 50, C.ink);
  ctx.restore();
}
Object.assign(K, { homepodMini });

};
