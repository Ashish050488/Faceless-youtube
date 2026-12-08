// kit component group 'map': worldMap, countryShape. Loaded by core.js; shared helpers come from K.
const { createCanvas } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K, env) => {
const { FPS, IMG, MAP, COUNTRIES } = env, FR = 1 / FPS;
const { spr, scale } = K;
function worldMap(ctx, cx, cy, w, lt, t0, tPins) { // Natural Earth 1:110m, Robinson; marigold = US, Europe, India
  const [x0, y0, x1, y1] = MAP.bbox, sc = w / (x1 - x0), h = (y1 - y0) * sc;
  const e = easeOut(prog(lt, t0, t0 + 0.4));
  ctx.save(); ctx.globalAlpha = e;
  const P = ([x, y]) => [cx - w / 2 + (x - x0) * sc, cy + h / 2 - (y - y0) * sc];
  for (const hl of [false, true]) for (const poly of MAP.polys) { if (poly.hl !== hl) continue;
    const a = hl ? easeOut(prog(lt, tPins[0] - 0.15, tPins[0] + 0.25)) : 1;
    ctx.beginPath(); poly.p.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.fillStyle = hl ? (a > 0 ? `rgba(255,178,36,${0.25 + 0.75 * a})` : 'rgba(140,132,124,0.25)') : 'rgba(140,132,124,0.25)'; ctx.fill();
    ctx.strokeStyle = 'rgba(21,19,18,0.25)'; ctx.lineWidth = 1; ctx.stroke(); }
  Object.keys(MAP.pins).forEach((k, i) => { const d = spr(lt - tPins[i], 14, 0.5); if (d <= 0) return; const [x, y] = P(MAP.pins[k]);
    ctx.save(); ctx.translate(x, y - (1 - clamp(d)) * 120); ctx.scale(0.62, 0.62); ctx.beginPath(); ctx.arc(0, -120, 54, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = C.wreck; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -120, 20, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); });
  ctx.restore();
  return { h };
}
function countryShape(ctx, lt, t0, { iso, h = 520, fill = C.mari, label = '', price = '', priceAt = null, side = 1, hl = '', hlAt = null, pinAt = null, pinLabel = '', pinSide = -1 }) { // v2 (sow041): `hl` = a real state/province outline (make_countries.py --sub) filled ember at hlAt; pin + `pinLabel` pill at its centre at pinAt // real Natural Earth outline (assets/countries.json, tools/make_countries.py), centred at 0,0, h tall; price flag drops onto it at priceAt (side 1 = pennant right, −1 = left)
  const c = COUNTRIES && COUNTRIES[iso]; if (!c) throw new Error('countryShape needs assets/countries.json with ' + iso + ' (tools/make_countries.py)');
  const e = spr(lt - t0, 13, 0.6); if (e <= 0) return; const w = c.w * h, s = lerp(0.6, 1, clamp(e)) * (1 + 0.004 * Math.sin(lt * 2.4));
  ctx.save(); ctx.globalAlpha *= clamp(e * 1.6); ctx.scale(s, s); ctx.translate(-w / 2, -h / 2);
  ctx.beginPath(); for (const r of c.polys) r.forEach(([x, y], i) => i ? ctx.lineTo(x * h, y * h) : ctx.moveTo(x * h, y * h)); ctx.closePath();
  ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = fill; ctx.fill('evenodd'); ctx.shadowColor = 'transparent';
  ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  const sub = hl && c.subs && c.subs[hl]; let pc = null;
  if (hl && !sub) throw new Error('countryShape: no sub-region ' + hl + ' in countries.json (make_countries.py --sub)');
  if (sub) { let sx = 0, sy = 0, n = 0; for (const r of sub) for (const [x, y] of r) { sx += x; sy += y; n++; } pc = [sx / n * h, sy / n * h];
    ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(21,19,18,0.45)'; ctx.beginPath(); for (const r of sub) r.forEach(([x, y], i) => i ? ctx.lineTo(x * h, y * h) : ctx.moveTo(x * h, y * h)); ctx.closePath(); ctx.stroke();
    if (hlAt !== null && lt >= hlAt) { const q = clamp((lt - hlAt) / 0.3), pul = 0.5 + 0.5 * Math.sin((lt - hlAt) * 5); ctx.fillStyle = C.ember; ctx.globalAlpha *= q; ctx.fill('evenodd'); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.globalAlpha = 0.35 * q * pul; ctx.beginPath(); ctx.arc(pc[0], pc[1], 30 + 26 * pul, 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 6; ctx.strokeStyle = C.ember; ctx.stroke(); }
    ctx.restore(); }
  const sw = (lt * 0.5) % 2.4; if (sw < 1) { ctx.save(); ctx.clip('evenodd'); const gx = lerp(-0.4 * w, 1.4 * w, sw); const g = ctx.createLinearGradient(gx - 120, 0, gx + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore(); }
  if (pc && pinAt !== null) { const d = spr(lt - pinAt, 14, 0.5); if (d > 0) { // map pin drops onto the region, shadow grows, label pill springs out to the side
    ctx.save(); ctx.translate(pc[0], pc[1]); ctx.save(); ctx.globalAlpha *= 0.3 * clamp(d); ctx.beginPath(); ctx.ellipse(0, 0, 26 * clamp(d), 9 * clamp(d), 0, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    ctx.translate(0, -(1 - clamp(d)) * 140); ctx.scale(1 / s, 1 / s); ctx.beginPath(); ctx.arc(0, -78, 36, Math.PI * 0.82, Math.PI * 2.18); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    K.hilite(ctx, () => { ctx.beginPath(); ctx.arc(0, -78, 33, 0, Math.PI * 2); }, -36, -114, 72, 72, { a: 0.35, shade: 0 }); ctx.beginPath(); ctx.arc(0, -78, 13, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    if (pinLabel) { const e = spr(lt - pinAt - 0.15, 15, 0.55); if (e > 0) { font(ctx, 50, 'head'); const tw = ctx.measureText(pinLabel).width + 52, ph = 84, x0 = pinSide < 0 ? -tw - 70 : 70;
      ctx.save(); ctx.translate(x0 + tw / 2, -78); ctx.scale(lerp(0.6, 1, clamp(e)), lerp(0.6, 1, clamp(e))); ctx.globalAlpha *= clamp(e * 1.6);
      ctx.fillStyle = 'rgba(21,19,18,0.14)'; rr(ctx, -tw / 2 + 6, -ph / 2 + 10, tw, ph, 42); ctx.fill(); ctx.beginPath(); rr(ctx, -tw / 2, -ph / 2, tw, ph, 42); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pinLabel, 0, 3); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.restore();
      ctx.beginPath(); ctx.moveTo(pinSide < 0 ? -36 : 36, -78); ctx.lineTo(pinSide < 0 ? -70 : 70, -78); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); } }
    ctx.restore(); } }
  ctx.restore();
  if (label) { font(ctx, 56, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(label, 0, h / 2 + 80); ctx.textAlign = 'left'; }
  if (price && priceAt !== null) { const d = spr(lt - priceAt, 14, 0.5); if (d > 0) { // flag pole planted in the middle, pennant with the price
    ctx.save(); ctx.translate(0, -(1 - clamp(d)) * 160); ctx.globalAlpha *= clamp(d * 1.5);
    const top = -h * 0.42, wav = 4 * Math.sin(lt * 5);
    ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, top); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
    font(ctx, 84, 'head'); const tw = ctx.measureText(price).width + 64, fh = 120;
    ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(side * tw, top + wav); ctx.lineTo(side * (tw - 26), top + fh / 2 + wav); ctx.lineTo(side * tw, top + fh + wav); ctx.lineTo(0, top + fh); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = C.ember; ctx.textBaseline = 'middle'; ctx.fillText(price, side > 0 ? 22 : -tw + 48, top + fh / 2 + wav / 2 + 4); ctx.textBaseline = 'alphabetic';
    ctx.restore(); } }
}
Object.assign(K, { worldMap, countryShape });
};
