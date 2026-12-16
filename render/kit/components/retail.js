// kit component group 'retail': colourways and bundles. Our own flat drawings (no brand logos).
// colorSwatchRow: row of colour dots (ink rim, highlight, sheen) that pop in one by one from `at`; optional "=" between
//   dots (`eq`); at `ringAt` a marigold ring draws on round dot `ring` and it lifts; at `priceAt` a shared price pill
//   (`price`) springs in under the row. (0,0) = row centre; width ≈ n·(2r + gap); pill hangs r + 80 below.
// bundleBox: retail box with a clear front window showing `items` (asset names, drawn whole inside the window), a front
//   band with `label`; at `closeAt` the lid swings shut, at `lockAt` a padlock drops onto the band and clicks.
//   (0,0) = box centre; `w` × `h` (default 620 × 560); lid adds ~40 px on top, padlock sits on the band.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, spr, stroked, sheen, hilite, burst } = K;

function colorSwatchRow(ctx, lt, t0, { colors = ['#151312', '#F3F1EC', '#2F5E9E', '#E8C9A9', '#E5484D'], ring = -1, ringAt = null,
  r = 46, gap = 44, eq = false, price = '', priceAt = null } = {}) {
  const n = colors.length, step = 2 * r + gap, x0 = -(n - 1) * step / 2;
  for (let i = 0; i < n; i++) {
    const ti = t0 + i * 0.08, f = pop(lt, ti); if (!f) continue;
    const lift = (i === ring && ringAt !== null) ? -14 * easeOut(prog(lt, ringAt, ringAt + 0.3)) : 0;
    const x = x0 + i * step, y = lift + (1 - clamp(spr(lt - ti, 14, 0.55))) * 40;
    ctx.save(); ctx.translate(x, y); ctx.scale(f, f);
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = colors[i]; ctx.fill(); ctx.restore();
    const path = () => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2 - 1e-4); };
    hilite(ctx, path, -r, -r, 2 * r, 2 * r, { a: 0.28 }); sheen(ctx, path, -r, -r, 2 * r, 2 * r, lt, { every: 3.0, phase: i * 0.2 });
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.38, r * 0.18, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); // glint
    path(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (i === ring && ringAt !== null && lt >= ringAt) {
      const p = easeOut(prog(lt, ringAt, ringAt + 0.4)), R = r + 18;
      stroked(ctx, () => ctx.arc(0, 0, R, -Math.PI / 2, 1.5 * Math.PI - 1e-4), 2 * Math.PI * R, p, { lw: 10, col: C.mari });
      burst(ctx, lt, ringAt, { n: 8, r0: R, r1: R + 50, size: 7, col: C.mari });
    }
    ctx.restore();
    if (eq && i < n - 1 && lt >= ti + 0.1) { // "=" between dots
      const a = clamp((lt - ti - 0.1) / 0.2); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.ink;
      [-9, 9].forEach(dy => { rr(ctx, x + r + gap / 2 - 14, dy - 4, 28, 8, 4); ctx.fill(); }); ctx.restore();
    }
  }
  if (price && priceAt !== null && lt >= priceAt) { // shared price pill under the row
    const e = spr(lt - priceAt, 13, 0.55); ctx.save(); ctx.translate(0, r + 80 + (1 - clamp(e)) * 30); ctx.scale(clamp(e, 0.001, 1.06), clamp(e, 0.001, 1.06));
    font(ctx, 64, 'head'); const tw = ctx.measureText(price).width + 70;
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; rr(ctx, -tw / 2, -50, tw, 100, 50); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
    rr(ctx, -tw / 2, -50, tw, 100, 50); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ember; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(price, 0, 3); ctx.textAlign = 'left'; ctx.restore();
  }
}

function padlock(ctx, s) { // body 100×84 at (0,0) centre, shackle above
  ctx.save(); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -42, 32, Math.PI, 2 * Math.PI); ctx.lineTo(32, -20); ctx.moveTo(-32, -20); ctx.lineTo(-32, -42);
  ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#B9B2AA'; ctx.stroke();
  rr(ctx, -50, -28, 100, 84, 16); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  hilite(ctx, () => rr(ctx, -50, -28, 100, 84, 16), -50, -28, 100, 84, { a: 0.3 });
  ctx.beginPath(); ctx.arc(0, 6, 11, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); rr(ctx, -5, 8, 10, 26, 4); ctx.fill(); // keyhole
  ctx.restore();
}
function bundleBox(ctx, lt, t0, { w = 620, h = 560, items = [], label = 'BUNDLE ONLY', closeAt = null, lockAt = null } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const bandH = 110, wx = -w / 2 + 36, wy = -h / 2 + 36, ww = w - 72, wh = h - bandH - 72;
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 16; rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  rr(ctx, wx, wy, ww, wh, 14); ctx.fillStyle = '#F4F1EC'; ctx.fill(); // window back wall
  const imgs = items.filter(Boolean), cw = ww / Math.max(1, imgs.length); // items, whole, side by side
  imgs.forEach((im, i) => { const sc = Math.min((cw - 30) / im.width, (wh - 40) / im.height), iw = im.width * sc, ih = im.height * sc;
    const bob = Math.sin(lt * 2.2 + i) * 3; ctx.drawImage(im, wx + i * cw + (cw - iw) / 2, wy + (wh - ih) / 2 + bob, iw, ih); });
  ctx.save(); rr(ctx, wx, wy, ww, wh, 14); ctx.clip(); ctx.beginPath(); ctx.moveTo(wx + ww * 0.15, wy); ctx.lineTo(wx + ww * 0.32, wy); ctx.lineTo(wx + ww * 0.12, wy + wh); ctx.lineTo(wx - ww * 0.05, wy + wh); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); ctx.restore(); // glass glint
  rr(ctx, wx, wy, ww, wh, 14); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, -w / 2, h / 2 - bandH, w, bandH, 0); ctx.fillStyle = C.wreck; ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip(); ctx.fillRect(-w / 2, h / 2 - bandH, w, bandH); ctx.restore();
  if (label) { let px = 64; font(ctx, px, 'head'); while (ctx.measureText(label).width > w - 200 && px > 30) { px -= 2; font(ctx, px, 'head'); }
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, lockAt !== null ? -40 : 0, h / 2 - bandH / 2 + 3); ctx.textAlign = 'left'; }
  rr(ctx, -w / 2, -h / 2, w, h, 22); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  sheen(ctx, () => rr(ctx, -w / 2, -h / 2, w, h, 22), -w / 2, -h / 2, w, h, lt, { every: 3.2, a: 0.25 });
  // lid: hinged at the back top edge; open = tilted up behind, closed = flat cap on top
  const c = closeAt === null ? 1 : clamp(spr(lt - closeAt, 14, 0.5)), lidH = 44, ang = lerp(-0.28, 0, c);
  ctx.save(); ctx.translate(-w / 2 - 8, -h / 2); ctx.rotate(ang);
  rr(ctx, 0, -lidH, w + 16, lidH, 12); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, 0, -lidH * 0.5, w + 16, lidH * 0.5, 0); ctx.fillStyle = 'rgba(21,19,18,0.08)'; ctx.fill(); ctx.restore();
  if (closeAt !== null) { ctx.save(); ctx.translate(0, -h / 2 - 20); burst(ctx, lt, closeAt, { n: 12, r0: w * 0.12, r1: w * 0.26, size: 8 }); ctx.restore(); }
  if (lockAt !== null && lt >= lockAt) { // padlock drops onto the band
    const e = spr(lt - lockAt, 15, 0.5), sw = Math.sin((lt - lockAt) * 14) * 0.25 * Math.exp(-(lt - lockAt) * 5);
    ctx.save(); ctx.translate(w / 2 - 110, h / 2 - bandH / 2 - (1 - clamp(e)) * 220); ctx.rotate(sw); ctx.globalAlpha = clamp(e * 3); padlock(ctx, 0.9); ctx.restore();
  }
  ctx.restore();
}
Object.assign(K, { colorSwatchRow, bundleBox, padlock });
};
