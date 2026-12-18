// kit component group 'objects': sun, priceTag, calipers, scale, waterDrop, waves. Loaded by core.js; shared helpers come from K.
const { createCanvas } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K, env) => {
const { FPS, IMG, MAP } = env, FR = 1 / FPS;
const { easeIn, pop, DRAW, stroked } = K;
function sun(ctx, cx, cy, r, lt, t0, grow, { dark = true } = {}) { dark = false; // rays length grows with `grow` 0..1 (shrinks at the catch)
  const p = prog(lt, t0, t0 + DRAW), f = pop(lt, t0 + DRAW);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(f || 1, f || 1);
  const pulse = 1 + 0.04 * Math.sin(lt * 2.2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = r * 1.35, r1 = r0 + r * (0.25 + 0.75 * grow) * pulse;
    const rp = clamp(p * 1.4 - i * 0.03); stroked(ctx, () => { ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }, r1 - r0, rp, { lw: 16, col: C.ink }); stroked(ctx, () => { ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }, r1 - r0, rp, { lw: 8, col: C.mari }); }
  stroked(ctx, () => ctx.arc(0, 0, r, -Math.PI / 2, Math.PI * 1.5 - 1e-4), 2 * Math.PI * r, p, { lw: 9, col: dark ? C.paper : C.ink });
  if (lt >= t0 + DRAW) { ctx.beginPath(); ctx.arc(0, 0, r - 5, 0, 7); ctx.fillStyle = C.mari; ctx.fill(); }
  ctx.restore();
}
function priceTag(ctx, ax, ay, lt, t0, text, { dark = true, reveal = null, revealAt = null, swing = 1 } = {}) { dark = false; // v2: hangs from (ax, ay) on a curved string that lags the swing; eyelet ring, folded corner, dashed inner rule, sheen
  // v3 (sow034): `reveal` + `revealAt` = guess-the-price: until revealAt the "?" marks bob one after another; at revealAt the
  // digits spin like a slot machine for 0.35 s, land on `reveal` with a squash-bounce, a burst and a second swing kick.
  // `swing` scales the swing amplitude (0.5 = calmer, keeps a big tag clear of its neighbours).
  const e = clamp((lt - t0) / 0.25); if (e <= 0) return;
  const kick = revealAt !== null && lt >= revealAt ? 0.22 * Math.exp(-(lt - revealAt) * 2.4) * Math.sin((lt - revealAt) * 7) : 0;
  const sw = swing * ((lt - t0) < 0 ? 0 : 0.5 * Math.exp(-(lt - t0) * 1.6) * Math.sin((lt - t0) * 6.5) + 0.03 * Math.sin(lt * 1.3)) + swing * kick, lag = swing * ((lt - t0) < 0 ? 0 : 0.5 * Math.exp(-(lt - t0 - 0.08) * 1.6) * Math.sin((lt - t0 - 0.08) * 6.5));
  const drop = (1 - easeOut(e)) * -160;
  ctx.save(); ctx.translate(ax, ay + drop); ctx.rotate(sw);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-60 * (lag - sw), 60, 0, 112); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); // pin
  ctx.translate(0, 120); const w = 330, h = 190;
  const tag = () => { ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(w / 2, 60); ctx.lineTo(w / 2, h); ctx.lineTo(-w / 2, h); ctx.lineTo(-w / 2, 60); ctx.closePath(); };
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; tag(); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
  K.hilite(ctx, tag, -w / 2, 0, w, h, { top: 0.3, a: 0.18, shade: 0.08 });
  ctx.save(); ctx.beginPath(); ctx.moveTo(w / 2 - 46, h); ctx.lineTo(w / 2, h - 46); ctx.lineTo(w / 2, h); ctx.closePath(); ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fill(); ctx.restore(); // folded corner
  ctx.save(); ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(21,19,18,0.45)'; ctx.beginPath(); ctx.moveTo(-40, 16); ctx.lineTo(40, 16); ctx.lineTo(w / 2 - 18, 68); ctx.lineTo(w / 2 - 18, h - 18); ctx.lineTo(-w / 2 + 18, h - 18); ctx.lineTo(-w / 2 + 18, 68); ctx.closePath(); ctx.stroke(); ctx.restore();
  tag(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 26, 17, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); // eyelet ring
  ctx.beginPath(); ctx.arc(0, 26, 9, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  const on = reveal !== null && revealAt !== null && lt >= revealAt, rp = on ? clamp((lt - revealAt) / 0.35) : 0;
  font(ctx, 110, 'head'); const tw = Math.max(ctx.measureText(text).width, reveal ? ctx.measureText(reveal).width : 0), px = tw > w - 50 ? Math.floor(110 * (w - 50) / tw) : 110; font(ctx, px, 'head');
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (!on) { if (reveal === null) ctx.fillText(text, 0, 128); else { const cw = ctx.measureText(text).width; let x = -cw / 2; ctx.textAlign = 'left'; // "?" marks bob in turn
      [...text].forEach((ch, i) => { const b = ch === '?' ? -10 * Math.max(0, Math.sin(lt * 5 - i * 0.7)) : 0; ctx.fillStyle = C.ink; ctx.fillText(ch, x, 128 + b); x += ctx.measureText(ch).width; }); } }
  else { const str = rp < 1 ? [...reveal].map((ch, i) => /[0-9]/.test(ch) && rp < 0.55 + i * 0.05 ? String(Math.floor(lt * 61 + i * 7) % 10) : ch).join('') : reveal;
    const land = lt - revealAt - 0.35, sq = land >= 0 ? 1 + 0.14 * Math.exp(-land * 8) * Math.cos(land * 14) : 1;
    ctx.save(); ctx.translate(0, 128); ctx.scale(sq, 2 - sq); ctx.beginPath(); ctx.rect(-w / 2, -px * 0.62, w, px * 1.24); ctx.clip(); ctx.fillText(str, 0, rp < 1 ? (lt * 900 % 18) - 9 : 0); ctx.restore(); }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (on) K.burst(ctx, lt, revealAt + 0.35, { n: 12, r0: 190, r1: 260, size: 11, col: C.ink, seed: 5 });
  K.sheen(ctx, tag, -w / 2, 0, w, h, lt, { every: 2.7, phase: 1.5 - t0 });
  ctx.restore()
}
function calipers(ctx, xL, xR, y, lt, t0, dark) { dark = false; // jaws slide in and clamp the edge
  const p = prog(lt, t0, t0 + DRAW), c = easeOut(prog(lt, t0 + DRAW, t0 + DRAW + 0.35));
  const col = dark ? C.paper : C.ink, gap = lerp(120, 0, c);
  stroked(ctx, () => { ctx.moveTo(xL - 120, y - 260); ctx.lineTo(xR + 120, y - 260); }, xR - xL + 240, p, { lw: 12, col });
  stroked(ctx, () => { ctx.moveTo(xL - 60 - gap, y - 260); ctx.lineTo(xL - 60 - gap, y - 40); ctx.lineTo(xL - gap, y); }, 300, p, { lw: 12, col });
  stroked(ctx, () => { ctx.moveTo(xR + 60 + gap, y - 260); ctx.lineTo(xR + 60 + gap, y - 40); ctx.lineTo(xR + gap, y); }, 300, p, { lw: 12, col });
  if (c >= 1) { ctx.save(); ctx.fillStyle = C.mari; ctx.globalAlpha = 0.9; rr(ctx, xL - 90, y - 300, xR - xL + 180, 22, 11); ctx.fill(); ctx.restore(); }
}
function scale(ctx, cx, cy, lt, t0, tLevel, dark, { weight = '25' } = {}) { dark = false; // balance tips, then levels on the word
  const p = prog(lt, t0, t0 + DRAW), f = pop(lt, t0 + DRAW) || 1;
  const tilt = lt < tLevel ? 0.22 : 0.22 * Math.exp(-(lt - tLevel) * 5) * Math.cos((lt - tLevel) * 9);
  const col = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(f * 0.8, f * 0.8);
  stroked(ctx, () => { ctx.moveTo(0, -40); ctx.lineTo(0, 210); ctx.moveTo(-110, 210); ctx.lineTo(110, 210); }, 470, p, { lw: 12, col });
  ctx.save(); ctx.rotate(tilt); stroked(ctx, () => { ctx.moveTo(-330, -40); ctx.lineTo(330, -40); }, 660, p, { lw: 12, col });
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 330, -40); ctx.rotate(-tilt);
    stroked(ctx, () => { ctx.moveTo(0, 0); ctx.lineTo(-90, 120); ctx.moveTo(0, 0); ctx.lineTo(90, 120); ctx.moveTo(-120, 120); ctx.quadraticCurveTo(0, 190, 120, 120); }, 520, p, { lw: 9, col });
    if (s === 1 && lt >= t0 + DRAW) { ctx.save(); ctx.translate(0, 112); const ff = pop(lt, t0 + DRAW); ctx.scale(ff, ff); ctx.beginPath(); ctx.arc(0, -24, 34, 0, 7); ctx.fillStyle = C.mari; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); font(ctx, 30, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(weight, 0, -22); ctx.textAlign = 'left'; ctx.restore(); }
    ctx.restore(); }
  ctx.restore(); ctx.restore();
  return tilt;
}
function waterDrop(ctx, cx, cy, lt, t0, dark) { dark = false; // drop falls, splashes, ripples fade out
  const fall = easeIn(prog(lt, t0, t0 + 0.35)), y = lerp(cy - 360, cy, fall);
  if (fall < 1) { const st = 1 + 0.18 * fall; ctx.save(); ctx.translate(cx, y); ctx.scale(1 / Math.sqrt(st), st); // v2: stretches as it falls, glint + inner shade
    const dp = () => { ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(40, -10, 44, 30, 0, 40); ctx.bezierCurveTo(-44, 30, -40, -10, 0, -60); };
    dp(); ctx.fillStyle = '#7CC4E8'; ctx.fill(); ctx.save(); dp(); ctx.clip(); ctx.fillStyle = 'rgba(58,143,183,0.45)'; ctx.beginPath(); ctx.ellipse(14, 28, 40, 22, -0.3, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(-14, -2, 7, 15, 0.35, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    dp(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
  if (lt >= t0 + 0.35) { ctx.save(); ctx.translate(cx, cy + 20); K.burst(ctx, lt, t0 + 0.35, { n: 8, r0: 20, r1: 120, size: 9, col: '#3A8FB7', seed: 5 }); ctx.restore(); // v2: splash specks
    const sp = prog(lt, t0 + 0.35, t0 + 0.6); if (sp < 1) { ctx.save(); ctx.globalAlpha *= 1 - sp; ctx.fillStyle = '#7CC4E8'; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; // crown splash
      for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 34 * (0.5 + sp), cy + 10 - 50 * Math.sin(sp * Math.PI) * (s ? 0.8 : 1.2), 10, 16, s * 0.4, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.stroke(); } ctx.restore(); } }
  for (let k = 0; k < 3; k++) { const rp = prog(lt, t0 + 0.35 + k * 0.18, t0 + 1.6 + k * 0.18); if (rp <= 0 || rp >= 1) continue;
    ctx.save(); ctx.globalAlpha = 1 - rp; ctx.strokeStyle = dark ? '#7CC4E8' : '#3A8FB7'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(cx, cy + 30, 60 + rp * 340, 16 + rp * 70, 0, 0, 7); ctx.stroke(); ctx.restore(); }
}
function waves(ctx, cx, cy, lt, t0, dark) { dark = false; // swim waves icon
  const p = prog(lt, t0, t0 + DRAW);
  for (let r = 0; r < 2; r++) stroked(ctx, () => { for (let i = 0; i <= 40; i++) { const x = cx - 180 + i * 9, y = cy + r * 44 + Math.sin(i * 0.6 + lt * 3) * 12; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }, 420, p - r * 0.15, { lw: 9, col: '#3A8FB7' });
}
const box_ = (ctx, x, y, w, h, r, fill, lw = 9) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); };
const enter_ = (ctx, lt, t0) => { const f = K.pop(lt, t0); ctx.scale(f || 0.001, f || 0.001); return f > 0; };
function reviewCard(ctx, lt, t0, tickAt, { stars = 0, doubtAt = null, label = '' } = {}) { // paper card with headline bar + text lines; tick in a circle
  // v2 (sow050): drop shadow, flat hilite + sheen; `stars` n marigold stars pop in one by one (score row); `doubtAt`: the stars
  // drain to grey dashed outlines right→left and the tick badge flips to a wreck-red "?" that wobbles (trust in a review score);
  // `label` pill under the card.
  ctx.save(); if (!enter_(ctx, lt, t0)) { ctx.restore(); return; }
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.beginPath(); rr(ctx, -130, -160, 260, 320, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  box_(ctx, -130, -160, 260, 320, 22, '#FFFFFF');
  K.hilite(ctx, () => { ctx.beginPath(); rr(ctx, -130, -160, 260, 320, 22); }, -130, -160, 260, 320, { top: 0.2, a: 0.5, shade: 0.05 });
  box_(ctx, -96, -124, 192, 30, 8, C.ink, 0);
  const nl = stars ? 3 : 5; for (let i = 0; i < nl; i++) { ctx.fillStyle = C.paperLine; ctx.fillRect(-96, -70 + i * 28, i === nl - 1 ? 120 : 192, 12); }
  if (stars) for (let i = 0; i < stars; i++) { const at = t0 + 0.2 + i * 0.07, e = K.spr(lt - at, 18, 0.5); if (e <= 0) continue;
    const dq = doubtAt !== null ? clamp((lt - doubtAt - (stars - 1 - i) * 0.08) / 0.15) : 0, x = -84 + i * 40, y = 30;
    ctx.save(); ctx.translate(x, y); ctx.scale(e, e); ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7.5 : 17, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
    ctx.fillStyle = dq >= 1 ? C.paperLine : C.mari; ctx.globalAlpha *= 1 - 0.5 * dq; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; if (dq >= 1) ctx.setLineDash([5, 5]); ctx.stroke(); ctx.restore(); }
  K.sheen(ctx, () => { ctx.beginPath(); rr(ctx, -130, -160, 260, 320, 22); }, -130, -160, 260, 320, lt, { every: 2.8, a: 0.35 });
  const doubt = doubtAt !== null && lt >= doubtAt + 0.2;
  if (lt >= tickAt && !doubt) { ctx.beginPath(); ctx.arc(70, 110, 54, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    stroked(ctx, () => { ctx.moveTo(44, 110); ctx.lineTo(64, 132); ctx.lineTo(98, 88); }, 90, prog(lt, tickAt, tickAt + DRAW), { lw: 12, col: C.ink }); }
  if (doubt) { const e = K.spr(lt - doubtAt - 0.2, 15, 0.45), wob = 0.12 * Math.sin((lt - doubtAt) * 5); ctx.save(); ctx.translate(70, 110); ctx.rotate(wob); ctx.scale(e, e);
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.wreck; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    font(ctx, 78, 'logo'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 2, 4); ctx.restore();
    K.burst(ctx, lt, doubtAt + 0.2, { n: 9, r0: 40, r1: 120, size: 8, col: C.wreck, seed: 5 }); }
  ctx.restore();
  if (label && lt >= t0 + 0.3) { const e = K.spr(lt - t0 - 0.3, 16, 0.55); font(ctx, 44, 'head'); const tw = ctx.measureText(label).width + 56;
    ctx.save(); ctx.translate(0, 230 + (1 - e) * 16); ctx.globalAlpha *= clamp(e * 1.6); K.pill2(ctx, -tw / 2, -34, tw, 68, C.ink, { lt, t0 }); font(ctx, 44, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); }
}
function slash(ctx, lt, at, len) { if (lt < at) return; stroked(ctx, () => { ctx.moveTo(-len / 2, len * 0.18); ctx.lineTo(len / 2, -len * 0.18); }, len * 1.1, prog(lt, at, at + DRAW), { lw: 14, col: C.wreck }); }

// splashTest (sow051): IPX rating explainer, (0,0) = speaker centre, size `s` (speaker ~420×240 at s 1, whole object ~640×760).
// Generic capsule speaker lying down (dark fabric, glowing ring, end caps). From `at`: drops rain down and BOUNCE off the body
// (spray specks), green tick badge at `okAt`; at `dunkAt` a tank waterline rises past the speaker (wavy surface, bubbles,
// ring flickers and dies), wreck crossMark slams at dunkAt + 0.6. `label` = ink pill under the tank (e.g. "IPX4").
function splashTest(ctx, lt, t0, { s = 1, okAt = null, dunkAt = null, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6), tw = 600, th = 640, floor = th * 0.42, bw = 420, bh = 230, by = floor - bh / 2 - 14;
  ctx.save(); ctx.scale(s, s); ctx.globalAlpha *= clamp((lt - t0) / 0.15); ctx.translate(0, lerp(40, 0, e)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const lvl = dunkAt != null ? easeInOut(prog(lt, dunkAt, dunkAt + 0.7)) : 0, wy = lerp(floor + 10, by - bh / 2 - 90, lvl), dead = dunkAt != null ? clamp((lt - dunkAt - 0.45) / 0.3) : 0;
  // tank outline (glass): back wall
  rr(ctx, -tw / 2, -th / 2 + 40, tw, th - 40, 28); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  // speaker body
  const body = () => rr(ctx, -bw / 2, by - bh / 2, bw, bh, bh / 2);
  ctx.save(); ctx.translate(10, 16); body(); ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fill(); ctx.restore();
  body(); ctx.fillStyle = '#26282C'; ctx.fill(); ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = by - bh / 2; y < by + bh / 2; y += 9) for (let x = -bw / 2 + ((y / 9) & 1) * 4.5; x < bw / 2; x += 9) ctx.fillRect(x, y, 3, 3); ctx.restore();
  K.hilite(ctx, body, -bw / 2, by - bh / 2, bw, bh, { top: 0.35, a: 0.22, shade: 0.15 });
  const flick = dead > 0 && dead < 1 ? (Math.sin(lt * 70) > 0 ? 1 : 0.2) : 1, glow = (1 - dead) * flick, rw = bw * 0.62, rh2 = bh * 0.52;
  const ringP = () => rr(ctx, -rw / 2, by - rh2 / 2, rw, rh2, rh2 / 2);
  if (glow > 0.05) { ctx.save(); ctx.globalAlpha *= glow * (0.45 + 0.15 * Math.sin(lt * 4)); ringP(); ctx.lineWidth = 34; ctx.strokeStyle = '#7DD3FC'; ctx.stroke(); ctx.restore(); }
  ringP(); ctx.lineWidth = 14; ctx.strokeStyle = glow > 0.05 ? `rgba(186,230,253,${0.3 + 0.7 * glow})` : '#55595F'; ctx.stroke();
  for (const sx of [-1, 1]) { rr(ctx, sx * bw / 2 - (sx > 0 ? 26 : 0), by - bh * 0.36, 26, bh * 0.72, 12); ctx.fillStyle = '#4B4F55'; ctx.fill(); } // end caps
  body(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, body, -bw / 2, by - bh / 2, bw, bh, lt, { every: 3.1, a: 0.3 });
  // rain: drops fall onto the top and bounce off sideways with specks (before the dunk)
  const rainEnd = dunkAt != null ? dunkAt : 1e9;
  if (lt < rainEnd + 0.3) for (let i = 0; i < 7; i++) { const per = 0.62, ph = ((lt - t0 - 0.15 + i * per / 7) % per + per) % per, born = lt - ph; if (born < t0 + 0.1 || born > rainEnd) continue;
    const x0 = -bw * 0.38 + (i * 0.137 % 1) * bw * 0.76, top = -th / 2 + 60, hitY = by - bh / 2 - 4 + (Math.abs(x0) > bw * 0.3 ? 30 : 0), tf = 0.38;
    if (ph < tf) { const y = lerp(top, hitY, (ph / tf) ** 2); ctx.save(); ctx.translate(x0, y); ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(14, -4, 15, 10, 0, 14); ctx.bezierCurveTo(-15, 10, -14, -4, 0, -24); ctx.fillStyle = '#7CC4E8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
    else { const u = (ph - tf) / (per - tf); for (const d of [-1, 1]) { const x = x0 + d * (20 + 90 * u), y = hitY - 60 * u + 140 * u * u; ctx.save(); ctx.globalAlpha *= clamp(1 - u * 1.2); ctx.beginPath(); ctx.arc(x, y, 7 - 3 * u, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#7CC4E8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } } }
  // water rising in the tank (front, translucent), wavy surface + bubbles
  if (lvl > 0) { ctx.save(); rr(ctx, -tw / 2, -th / 2 + 40, tw, th - 40, 28); ctx.clip(); ctx.beginPath(); ctx.moveTo(-tw / 2, th / 2);
    for (let x = -tw / 2; x <= tw / 2; x += 10) ctx.lineTo(x, wy + 9 * Math.sin(x / 34 + lt * 6) * (0.4 + 0.6 * lvl)); ctx.lineTo(tw / 2, th / 2); ctx.closePath(); ctx.fillStyle = 'rgba(91,170,230,0.42)'; ctx.fill();
    ctx.beginPath(); for (let x = -tw / 2; x <= tw / 2; x += 10) { const y = wy + 9 * Math.sin(x / 34 + lt * 6) * (0.4 + 0.6 * lvl); x === -tw / 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.lineWidth = 6; ctx.strokeStyle = '#3A8FB7'; ctx.stroke();
    for (let i = 0; i < 8; i++) { const bt = ((lt * 0.9 + i * 0.29) % 1), bx = -bw * 0.4 + (i * 0.23 % 1) * bw * 0.8 + 8 * Math.sin(lt * 5 + i), byy = lerp(by, wy + 14, bt); if (byy < wy + 10) continue; ctx.beginPath(); ctx.arc(bx, byy, 6 + 4 * (i % 3), 0, Math.PI * 2 - 1e-4); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); }
    ctx.restore(); }
  // tank glass front: outline + floor + glints
  rr(ctx, -tw / 2, -th / 2 + 40, tw, th - 40, 28); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-tw / 2 + 30, -th / 2 + 90); ctx.lineTo(-tw / 2 + 30, -th / 2 + 250); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  // OK tick badge (splash survives) → hides when dunked
  if (okAt != null && lt >= okAt) { const k = K.spr(lt - okAt, 16, 0.5) * (1 - clamp(lvl * 2)); if (k > 0.01) { ctx.save(); ctx.translate(tw / 2 - 30, -th / 2 + 70); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#22C55E'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-7, 22); ctx.lineTo(28, -20); ctx.lineWidth = 13; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore(); } }
  if (dunkAt != null && lt >= dunkAt + 0.6) { ctx.save(); ctx.translate(0, by); ctx.scale(0.8, 0.8); K.crossMark(ctx, lt, dunkAt + 0.6); ctx.restore(); }
  if (label) { const a = K.spr(lt - t0 - 0.2, 14, 0.6); font(ctx, 52, 'head'); const pw = ctx.measureText(label).width + 60; ctx.save(); ctx.translate(0, th / 2 + 60 + (1 - a) * 16); ctx.globalAlpha *= clamp(a * 1.6); K.pill2(ctx, -pw / 2, -40, pw, 80, C.ink, { lt, t0 }); font(ctx, 52, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); }
  ctx.restore();
}

Object.assign(K, { sun, priceTag, calipers, scale, waterDrop, waves , reviewCard, slash, splashTest });
};
