// kit component group 'trade': borders, customs, import bans, tariffs, region locks. Drawn around (0,0) at 1080 scale;
// render.js places them with x, y, s. customsGate (border barrier: two posts on base plates, red/white striped arm that
// swings down from upright at dropAt with a bounce, warning lamp that blinks once down, `label` sign on the left post).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);

function customsGate(ctx, lt, t0, { w = 760, dropAt = null, label = '' } = {}) { // (0,0) = arm centre when down; posts reach y +240
  if (lt < t0) return; const td = dropAt ?? t0 + 0.3, e = K.spr(lt - t0, 16, 0.6);
  const q = lt < td ? 0 : prog(lt, td, td + 0.28), bounce = lt < td + 0.28 ? 0 : Math.exp(-(lt - td - 0.28) * 9) * Math.sin((lt - td - 0.28) * 30) * 0.06;
  const ang = lerp(-1.5, 0, q * q) + bounce, px = -w / 2, len = w * 0.96;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(40, 0, clamp(e))); ctx.lineJoin = 'round';
  const post = (x, top, pw) => { rr(ctx, x - pw / 2, top, pw, 240 - top, 10); ctx.fillStyle = '#D9D4CC'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, x - pw, 228, pw * 2, 26, 8); ctx.fillStyle = C.stone; ctx.fill(); ctx.stroke(); };
  post(px, -70, 64); post(w / 2, -10, 40); // pivot post + rest post
  ctx.beginPath(); ctx.moveTo(w / 2 - 34, -38); ctx.lineTo(w / 2 - 20, -6); ctx.lineTo(w / 2 + 20, -6); ctx.lineTo(w / 2 + 34, -38); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); // rest fork
  if (label) { rr(ctx, px - 70, 40, 140, 70, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    font(ctx, 44, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(label, px, 92); }
  const lampOn = lt >= td + 0.28 && Math.floor((lt - td) * 3) % 2 === 0; // warning lamp on the pivot post
  ctx.beginPath(); ctx.arc(px, -100, 26, Math.PI, 2 * Math.PI); ctx.lineTo(px + 26, -78); ctx.lineTo(px - 26, -78); ctx.closePath(); ctx.fillStyle = lampOn ? C.mari : '#B9B2A8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  if (lampOn) { ctx.save(); ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.arc(px, -96, 58, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(px, 0); ctx.rotate(ang); // arm, pivot at the left post
  rr(ctx, -110, -26, 100, 52, 10); ctx.fillStyle = '#5C5650'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); // counterweight
  ctx.save(); rr(ctx, 0, -22, len, 44, 22); ctx.clip(); ctx.fillStyle = C.paper; ctx.fillRect(0, -22, len, 44);
  ctx.fillStyle = C.wreck; for (let x = 10; x < len; x += 110) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.lineTo(x + 55, -22); ctx.lineTo(x + 25, 22); ctx.lineTo(x - 30, 22); ctx.closePath(); ctx.fill(); } ctx.restore();
  rr(ctx, 0, -22, len, 44, 22); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); // pivot bolt
  ctx.restore(); ctx.restore();
}

Object.assign(K, { customsGate });
};
