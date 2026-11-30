// kit component group 'motion': spr, easeIn, pop, DRAW, stroked. Loaded by core.js; shared helpers come from K.
const { createCanvas } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K, env) => {
const { FPS, IMG, MAP } = env, FR = 1 / FPS;
const COOL = '#EEF0F4';
const spr = (t, k = 15, z = 0.62) => t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * (Math.cos(k * Math.sqrt(1 - z * z) * t) + z / Math.sqrt(1 - z * z) * Math.sin(k * Math.sqrt(1 - z * z) * t));
const easeIn = t => { t = clamp(t); return t * t * t; };
const pop = (lt, t0) => lt < t0 ? 0 : 1 + 0.04 * Math.exp(-(lt - t0) * 10) * Math.cos((lt - t0) * 18) - 0.04 * Math.exp(-(lt - t0) * 30); // 1.04 → 1.0
const DRAW = 12 * FR;                                        // stroke draw-on 12 frames

// ---------- words ----------
function stroked(ctx, drawPath, len, p, { lw = 8, col = C.ink } = {}) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([len * clamp(p), len + 10]); ctx.beginPath(); drawPath(); ctx.stroke(); ctx.restore(); }
// ---------- detail helpers (Motion v2 object upgrades, OBJECTS.md) ----------
// sheen: a soft white band sweeps across `path` every `every` s (0.55 s sweep), clipped to the shape — "light sweep"
function sheen(ctx, path, x, y, w, h, lt, { every = 2.6, a = 0.45, phase = 0 } = {}) {
  const u = ((lt + phase) % every) / 0.55; if (u <= 0 || u >= 1) return;
  ctx.save(); path(); ctx.clip(); const bx = x - w * 0.4 + (w * 1.8) * u, g = ctx.createLinearGradient(bx - 60, 0, bx + 60, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.translate(bx, y + h / 2); ctx.transform(1, 0, -0.35, 1, 0, 0); ctx.translate(-bx, -(y + h / 2)); ctx.fillStyle = g; ctx.fillRect(bx - 60, y - h, 120, h * 3); ctx.restore();
}
// hilite: flat top highlight (white) + flat bottom shade (ink) inside the shape — reads as volume, stays flat
function hilite(ctx, path, x, y, w, h, { top = 0.38, a = 0.22, shade = 0.1 } = {}) {
  ctx.save(); path(); ctx.clip(); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, w, h * top);
  if (shade) { ctx.fillStyle = `rgba(21,19,18,${shade})`; ctx.fillRect(x, y + h * 0.8, w, h * 0.2); } ctx.restore();
}
// burst: n deterministic specks fly out from (0,0) for 0.45 s after t0 (slam dust / ink splatter)
function burst(ctx, lt, t0, { n = 10, r0 = 120, r1 = 260, size = 10, col = C.ink, seed = 1 } = {}) {
  const q = (lt - t0) / 0.45; if (q <= 0 || q >= 1) return; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha *= 1 - q;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.sin(i * 12.9898 + seed) * 0.4, rr_ = lerp(r0, r1 * (0.8 + 0.3 * Math.abs(Math.sin(i * 78.233 + seed))), easeOut(q));
    ctx.beginPath(); ctx.arc(Math.cos(a) * rr_, Math.sin(a) * rr_, size * (1 - 0.6 * q) * (0.6 + 0.5 * Math.abs(Math.cos(i * 3.7 + seed))), 0, Math.PI * 2 - 1e-4); ctx.fill(); }
  ctx.restore();
}
Object.assign(K, { spr, easeIn, pop, DRAW, stroked, sheen, hilite, burst });
};
