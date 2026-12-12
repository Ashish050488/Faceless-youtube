// kit component group 'money': price multiples and fine print. Our own flat drawings (no real banknote designs).
// billStack: `n` generic cash bundles (paper notes, ember band with `label`) drop one by one and stack upward from
//   (0,0) = bottom centre; `plus` adds a smaller wreck-red "+" bundle on top ("more than n×"). ~560 w, (n+1)·104 tall.
// finePrint: a claim card (`claim` big, two grey fine-print lines under it); at `zoomAt` a magnifier springs in over
//   the fine print and shows `note` large inside the lens (use "\n" for two lines). Card ~780×520, lens r 180 (hangs ~150 px below the card).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, spr, stroked } = K;

function bundle(ctx, w, h, label, band, ink) {
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  rr(ctx, -w / 2, -h, w, h, 14); ctx.fillStyle = '#F3EEDF'; ctx.fill(); ctx.restore();
  for (let i = 1; i < 5; i++) { const y = -h + i * h / 5; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, y); ctx.lineTo(w / 2 - 10, y); ctx.strokeStyle = 'rgba(140,132,124,0.45)'; ctx.lineWidth = 2; ctx.stroke(); } // note edges
  rr(ctx, -w / 2, -h, w, h, 14); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * (w / 2 - 54), -h / 2, 22, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(140,132,124,0.8)'; ctx.lineWidth = 4; ctx.stroke(); }); // corner rosettes
  const bw = Math.min(w * 0.5, 290); rr(ctx, -bw / 2, -h - 4, bw, h + 8, 8); ctx.fillStyle = band; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  if (label) { let px = Math.round(h * 0.56); font(ctx, px, 'head'); while (ctx.measureText(label).width > bw - 24 && px > 20) { px -= 2; font(ctx, px, 'head'); }
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, -h / 2 + 2); }
}
function billStack(ctx, lt, t0, { n = 3, label = '', plus = false, plusAt = null, w = 560, h = 90, gap = 14, every = 0.22, arrow = false } = {}) {
  // v2 (sow045): `arrow` = with the "+" bundle a wreck-red up-arrow (ink outline, highlight) springs up beside the stack and bobs (price rise)
  const items = []; for (let i = 0; i < n; i++) items.push({ t: t0 + i * every, w, h, label, band: C.mari, ink: C.ink });
  if (plus) items.push({ t: plusAt ?? t0 + n * every + 0.15, w: w * 0.7, h: h * 0.8, label: '+', band: C.wreck, ink: C.ink });
  let y = 0;
  items.forEach((b, i) => { const d = spr(lt - b.t, 14, 0.55); if (d > 0) {
    ctx.save(); ctx.translate(0, y - (1 - clamp(d)) * 260); ctx.rotate((i % 2 ? 1 : -1) * 0.025); ctx.globalAlpha = clamp(d * 3);
    bundle(ctx, b.w, b.h, b.label, b.band, b.ink); ctx.restore(); }
    y -= b.h + gap; });
  const ta = plusAt ?? t0 + n * every + 0.15; if (plus && arrow && lt >= ta) { const e = spr(lt - ta - 0.08, 15, 0.5), bob = 6 * Math.sin((lt - ta) * 5), ax = w / 2 + 70, ah = (h + gap) * (n + 0.8);
    ctx.save(); ctx.translate(ax, lerp(60, 0, clamp(e)) + bob); ctx.globalAlpha *= clamp(e * 3); ctx.lineJoin = 'round';
    const ar = () => { ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -ah + 70); ctx.lineTo(-44, -ah + 70); ctx.lineTo(0, -ah); ctx.lineTo(44, -ah + 70); ctx.lineTo(18, -ah + 70); ctx.lineTo(18, 0); ctx.closePath(); };
    ar(); ctx.fillStyle = C.wreck; ctx.fill(); K.hilite(ctx, ar, -44, -ah, 88, ah, { top: 0.25, a: 0.3, shade: 0 }); ar(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(ax, -ah); K.burst(ctx, lt, ta + 0.2, { n: 8, r0: 30, r1: 90, size: 6, col: C.wreck, seed: 7 }); ctx.restore(); }
}
function finePrint(ctx, lt, t0, { claim = 'UP TO 2×*', note = '*WITH\nDLSS 4', zoomAt = null, w = 780, h = 520 } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  rr(ctx, -w / 2, -h / 2, w, h, 36); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  rr(ctx, -w / 2, -h / 2, w, h, 36); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  let px = 150; font(ctx, px, 'head'); while (ctx.measureText(claim).width > w - 90 && px > 40) { px -= 4; font(ctx, px, 'head'); }
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(claim, 0, -h / 2 + 150);
  const fy = h / 2 - 120, fx0 = -w / 2 + 70; // fine print: two thin grey lines + a tiny asterisk
  [0, 1].forEach(i => { const p = easeOut(prog(lt, t0 + 0.15 + i * 0.1, t0 + 0.45 + i * 0.1)), x1 = w / 2 - (i ? 260 : 70);
    stroked(ctx, () => { ctx.moveTo(fx0 + (i ? 0 : 34), fy + i * 34); ctx.lineTo(x1, fy + i * 34); }, x1 - fx0, p, { lw: 9, col: 'rgba(140,132,124,0.75)' }); });
  font(ctx, 40, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText('*', fx0, fy + 6);
  if (zoomAt !== null && lt >= zoomAt) { // magnifier springs in over the fine print
    const e = spr(lt - zoomAt, 12, 0.6), lx = lerp(60, -40, e), ly = fy + 80, r = 180;
    ctx.save(); ctx.translate(lx, ly); ctx.scale(clamp(e * 1.2, 0.001, 1.04), clamp(e * 1.2, 0.001, 1.04));
    ctx.save(); ctx.rotate(0.75); rr(ctx, r - 6, -26, 230, 52, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); // handle
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.fill();
    ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r - 16, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(207,232,255,0.9)'; ctx.stroke(); // rim + glint
    const lines = note.split('\n'), a = easeOut(prog(lt, zoomAt + 0.2, zoomAt + 0.4)); ctx.globalAlpha = a;
    let q = 78; font(ctx, q, 'head'); while (Math.max(...lines.map(s => ctx.measureText(s).width)) > 2 * r - 70 && q > 24) { q -= 2; font(ctx, q, 'head'); }
    ctx.fillStyle = C.wreck; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((s, i) => ctx.fillText(s, 0, (i - (lines.length - 1) / 2) * q * 1.05));
    ctx.restore();
  }
  ctx.textAlign = 'left'; ctx.restore();
}
Object.assign(K, { billStack, finePrint });
};
