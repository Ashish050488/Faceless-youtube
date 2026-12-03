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
Object.assign(K, { dacDongle, wiredHeadphones, jackPlug });
};
