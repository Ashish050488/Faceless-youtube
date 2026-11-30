// kit component group 'product': SHADOW, product, objShadow. Loaded by core.js; shared helpers come from K.
const { createCanvas } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K, env) => {
const { FPS, IMG, MAP } = env, FR = 1 / FPS;
const { spr } = K;
const SHADOW = createCanvas(400, 90);
{ const x = SHADOW.getContext('2d'); x.filter = 'blur(16px)'; x.fillStyle = 'rgba(21,19,18,0.5)'; x.beginPath(); x.ellipse(200, 45, 160, 18, 0, 0, 7); x.fill(); }
const off = createCanvas(1400, 1400);
function product(ctx, im, cx, cy, w, { lt = 0, t0 = 0, crop = null, card = false, dim = 0, push = 0, alpha = 1, shadow = true, seed = 0, room = null } = {}) {
  if (card) throw new Error('card: true is banned for product shots (PRODUCTION_SPEC §10) — use a whole cut-out or a fullbleed layer');
  if (crop) throw new Error('crop on a product leaves a hard edge — use the whole cut-out or a fullbleed layer');
  const h = w * im.height / im.width;
  const e = spr(lt - t0, 14, 0.62);                       // entrance: springs up from 90 px below, ~8 % overshoot
  const focus = 10 * (1 - clamp((lt - t0) / 0.35));       // focus pull 10 px → 0 in 0.35 s
  const rot = (1.5 * Math.PI / 180) * Math.sin(lt * 0.45 + seed);
  const s = lerp(0.88, 1, e) * (1 + 0.02 * clamp(push));
  const lift = (e - 1) * 90 + 5 * Math.sin(lt * 1.25 + seed * 6) * clamp((lt - t0) / 0.6); // px above rest: entrance overshoot + idle float
  ctx.save(); ctx.globalAlpha = alpha * clamp(e * 3);
  if (shadow) { const k = clamp(lift / 120, -0.5, 1), sw2 = w * 0.78 * (1 + 0.35 * k); ctx.globalAlpha *= 0.85 * (1 - 0.45 * k); // lifts → shadow grows, softens
    ctx.drawImage(SHADOW, cx - sw2 / 2, cy + h / 2 * s - 26 - 10 * k, sw2, 52 * (1 + 0.6 * k)); ctx.globalAlpha = alpha * clamp(e * 3); }
  const L_ = room ? clamp(lift, -Math.max(0, room.down), Math.max(0, room.up)) : lift; cy -= L_; // room: px it may move down/up before touching the safe space (springs from INSIDE the frame)
  ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  if (focus > 0.3) ctx.filter = `blur(${focus.toFixed(1)}px)`;
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.filter = 'none';
  tint(ctx, im, w, h, (x, ow, oh) => { const g = x.createLinearGradient(0, 0, ow * 0.5, oh * 0.5); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.25, 'rgba(255,255,255,0)'); return g; }); // rim light
  if (dim > 0) tint(ctx, im, w, h, () => `rgba(21,19,18,${dim})`);
  ctx.restore();
  return { x0: cx - w / 2, y0: cy - h / 2, w, h };
}
// paint `style` clipped to the product's own alpha (rim light, dim, light sweep), drawn centred at the current origin
function tint(ctx, im, w, h, style) {
  const ow = Math.min(1400, Math.ceil(w)), oh = Math.min(1400, Math.ceil(h)), x = off.getContext('2d');
  x.clearRect(0, 0, ow, oh); x.globalCompositeOperation = 'source-over'; x.drawImage(im, 0, 0, ow, oh);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = style(x, ow, oh); x.fillRect(0, 0, ow, oh);
  x.globalCompositeOperation = 'source-over'; ctx.drawImage(off, 0, 0, ow, oh, -w / 2, -h / 2, w, h);
}

// ---------- full-bleed photo / clip frame (PRODUCTION_SPEC §10): fills the frame edge to edge, never boxed ----------
// fit 'cover' = covers the whole frame (focus [u,v] kept centred, clamped so no edge shows);
// fit 'width' = edge to edge horizontally, flush with `anchor` 'top'|'bottom'|'center' (for small/landscape sources:
//   the rest of the frame is the scene's flat colour). push = slow push-in amount over the scene (0.01–0.03).
// keep [u0,v0,u1,v1] = where the product sits in the image; returned in frame coords so render.js can fail a crop.
// scrims [[y0,y1],…] = flat bands in scrimCol behind text only (feathered 36 px), so text contrast holds on photos.
function fullbleed(ctx, im, { pp = 0, fit = 'cover', anchor = 'center', focus = [0.5, 0.5], push = 0.025, keep = null, scrims = [], scrimCol = C.paper, scrimA = 0.84, alpha = 1, zoom = 1, dy = 0 } = {}) {
  const iw = im.width, ih = im.height, s0 = fit === 'width' ? W / iw : Math.max(W / iw, H / ih);
  const s = s0 * (1 + push * easeInOut(pp)) * zoom, dw = iw * s, dh = ih * s;
  let x = W / 2 - focus[0] * dw, y;
  if (fit === 'width') { x = (W - dw) / 2; y = anchor === 'top' ? 0 : anchor === 'bottom' ? H - dh : H / 2 - dh / 2; if (anchor === 'top') y -= (dh - ih * s0 * zoom) * focus[1]; if (anchor === 'bottom') y += (dh - ih * s0 * zoom) * (1 - focus[1]); }
  else { y = H / 2 - focus[1] * dh; x = clamp(x, W - dw, 0); y = clamp(y, H - dh, 0); }
  y += dy; ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(im, x, y, dw, dh);
  for (const [y0, y1] of scrims) { const f = 36, g = ctx.createLinearGradient(0, y0 - f, 0, y1 + f), c = scrimCol, h = (y1 - y0) + 2 * f;
    const a = (k) => c + Math.round(255 * scrimA * k).toString(16).padStart(2, '0');
    g.addColorStop(0, a(0)); g.addColorStop(f / h, a(1)); g.addColorStop(1 - f / h, a(1)); g.addColorStop(1, a(0)); ctx.fillStyle = g; ctx.fillRect(0, y0 - f, W, h); }
  ctx.restore();
  const k = keep ? { x0: x + keep[0] * dw, y0: y + keep[1] * dh, x1: x + keep[2] * dw, y1: y + keep[3] * dh } : null;
  return { x0: Math.max(0, x), y0: Math.max(0, y), w: Math.min(W, x + dw) - Math.max(0, x), h: Math.min(H, y + dh) - Math.max(0, y), keep: k, upscale: s, full: true };
}

// ---------- big centred headline: per-word reveal 70 ms stagger, 1.02 overshoot ----------
function objShadow(ctx, cx, y, w) { ctx.save(); ctx.globalAlpha = 0.5; ctx.drawImage(SHADOW, cx - w / 2, y - 18, w, 36); ctx.restore(); }
Object.assign(K, { SHADOW, product, objShadow, fullbleed, tint });
};
