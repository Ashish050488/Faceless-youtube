// kit component group 'charge': cables, plugs and rechargeable cells. Drawn around (0,0) at 1080 scale; render.js places
// them with x, y, s. retractCable (round reel; both USB-C ends pull out to a length on a cm scale, then roll back in),
// aaCell (AA cell with a USB-C port in the + cap; a plug drops in at plugAt, charge fills from fillAt, bolt glows).
// Our own generic drawings (no brand marks).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const METAL = '#C9CDD2', METAL_D = '#8E949B', CABLE = '#F2F0EC', REEL = '#C9C2EE';
const txt = (ctx, t, x, y, px, col, a = 1, kind = 'head') => { ctx.save(); ctx.globalAlpha *= a; font(ctx, px, kind); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); ctx.restore(); };

// USB-C plug pointing along +x (dir 1) or −x (dir −1); (0,0) = where the cable enters the boot
function plugC(ctx, dir = 1, s = 1) {
  ctx.save(); ctx.scale(dir * s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  rr(ctx, 0, -30, 92, 60, 18); ctx.fillStyle = CABLE; ctx.fill(); ctx.stroke(); // boot
  ctx.fillStyle = 'rgba(21,19,18,0.08)'; rr(ctx, 4, 8, 84, 18, 9); ctx.fill(); // shade
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; rr(ctx, 10, -24, 60, 9, 4); ctx.fill(); // highlight
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(21,19,18,0.18)'; rr(ctx, 18 + i * 14, -12, 5, 24, 2); ctx.fill(); } // grip ribs
  rr(ctx, 90, -19, 54, 38, 16); ctx.fillStyle = METAL; ctx.fill(); ctx.stroke(); // metal shell (oval)
  rr(ctx, 100, -7, 40, 14, 6); ctx.fillStyle = METAL_D; ctx.fill(); // tongue slot
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; rr(ctx, 96, -15, 40, 5, 2); ctx.fill();
  ctx.restore();
}

// retractCable: reel Ø ~300 at (0,0); ends pull out to ±len (default 400 px = `cm` cm) from pullAt over 0.7 s, hold,
// roll back from backAt. Optional scale under it with 0 … cm ticks and a rolling "n cm" readout; `label` under the scale.
function retractCable(ctx, lt, t0, { pullAt = null, backAt = null, len = 400, cm = 100, scale = true, label = '' } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6);
  const tp = pullAt ?? t0 + 0.4, out = easeInOut(prog(lt, tp, tp + 0.7)), back = backAt != null ? K.spr(lt - backAt, 16, 0.55) : 0;
  const ext = clamp(out * (1 - back), -0.06, 1), d = 175 + ext * (len - 175); // plug boot position from the centre
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.translate(0, lerp(50, 0, e));
  // scale (cm ruler) under the cable
  if (scale) { const sy = 230, a = fadeIn(lt, tp - 0.1, 0.2);
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    rr(ctx, -len - 20, sy - 34, 2 * len + 40, 68, 16); ctx.fillStyle = '#FFF4DC'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i <= 20; i++) { const x = -len + (2 * len) * i / 20, big = i % 5 === 0; ctx.strokeStyle = C.ink; ctx.lineWidth = big ? 6 : 4; ctx.beginPath(); ctx.moveTo(x, sy - 34); ctx.lineTo(x, sy - 34 + (big ? 30 : 16)); ctx.stroke(); }
    // marigold fill = how far the cable is out
    rr(ctx, -len * ext, sy + 6, 2 * len * ext, 16, 8); ctx.fillStyle = C.mari; if (ext > 0.01) ctx.fill();
    ctx.restore();
    const v = Math.round(clamp(ext) * cm); if (v >= 5) txt(ctx, `${v} cm`, 0, sy + 96, 64, C.ink, a * clamp((v - 5) / 10));
  }
  // cables: two strands each side (slight sag), drawn behind the reel
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    const sag = 10 * Math.sin(lt * 2.2 + dir) * ext;
    for (const [w, c] of [[24, C.ink], [13, CABLE]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(dir * 60, 0); ctx.quadraticCurveTo(dir * (d / 2 + 40), 14 + sag, dir * d, 0); ctx.stroke(); }
    ctx.save(); ctx.translate(dir * d, 0); plugC(ctx, dir, 0.95); ctx.restore();
  }
  // reel: shadow, body, lavender centre with spiral, sheen; spins while the cable moves
  const spin = (out - back) * 7 + 0.05 * Math.sin(lt * 1.3);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = C.paperLine; ctx.beginPath(); ctx.arc(0, 0, 128, 0, 2 * Math.PI - 1e-4); ctx.stroke();
  ctx.save(); ctx.rotate(spin);
  ctx.beginPath(); ctx.arc(0, 0, 92, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = REEL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.strokeStyle = 'rgba(21,19,18,0.28)'; ctx.lineWidth = 4; ctx.beginPath(); for (let a = 0; a < 5 * Math.PI; a += 0.15) { const r = 14 + a * 4.6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); // wound cable spiral
  ctx.restore();
  K.hilite(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 146, 0, 2 * Math.PI - 1e-4); }, -150, -150, 300, 300, { top: 0.3, a: 0.35, shade: 0.06 });
  K.sheen(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 146, 0, 2 * Math.PI - 1e-4); }, -150, -150, 300, 300, lt, { every: 3.2 });
  ctx.restore();
  if (label) txt(ctx, label, 0, (scale ? 440 : 240), 54, C.ink, fadeIn(lt, t0 + 0.15, 0.25));
}

// aaCell: upright AA cell, 150 × 520, centre (0,0), + cap on top with a USB-C port. plugAt: a cable + plug drops into the
// port from above (click), fillAt: charge level rises 0 → `to` in 1.1 s with % readout and a glowing bolt; `label` under it.
function aaCell(ctx, lt, t0, { plugAt = null, fillAt = null, to = 1, label = '', pct = true } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6), w = 150, h = 520;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.translate(0, lerp(60, 0, e)); ctx.rotate(lerp(0.12, 0, e) + 0.012 * Math.sin(lt * 1.4));
  // plug from above
  if (plugAt != null && lt > plugAt - 0.45) { const p = easeOut(prog(lt, plugAt - 0.45, plugAt)), py = lerp(-h / 2 - 380, -h / 2 - 150, p);
    ctx.save(); ctx.lineCap = 'round'; for (const [lw, c] of [[24, C.ink], [13, CABLE]]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(0, py - 240); ctx.lineTo(0, py); ctx.stroke(); }
    ctx.translate(0, py); ctx.rotate(Math.PI / 2); plugC(ctx, 1, 0.9); ctx.restore(); }
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, -h / 2 + 40, w, h - 40, 26); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  const body = () => rr(ctx, -w / 2, -h / 2 + 40, w, h - 40, 26);
  // charge level inside the body (behind a window)
  const lv = fillAt != null ? to * easeInOut(prog(lt, fillAt, fillAt + 1.1)) : 0;
  ctx.save(); body(); ctx.clip();
  const wy0 = -h / 2 + 90, wy1 = h / 2 - 40, ly = lerp(wy1, wy0, lv);
  ctx.fillStyle = '#EEF0F4'; ctx.fillRect(-w / 2 + 22, wy0, w - 44, wy1 - wy0);
  ctx.fillStyle = C.mari; ctx.fillRect(-w / 2 + 22, ly, w - 44, wy1 - ly);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2 + 26, ly, 16, wy1 - ly);
  ctx.strokeStyle = 'rgba(21,19,18,0.25)'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { const y = lerp(wy1, wy0, i / 5); ctx.beginPath(); ctx.moveTo(-w / 2 + 22, y); ctx.lineTo(-w / 2 + 50, y); ctx.stroke(); } // % ticks
  ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; body(); ctx.stroke();
  rr(ctx, -w / 2 + 22, -h / 2 + 90, w - 44, h - 130, 14); ctx.lineWidth = 5; ctx.stroke(); // window rim
  // + cap with USB-C port
  rr(ctx, -w / 2 + 6, -h / 2 + 4, w - 12, 62, 18); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; rr(ctx, -w / 2 + 16, -h / 2 + 10, w - 32, 10, 4); ctx.fill();
  rr(ctx, -34, -h / 2 + 22, 68, 26, 12); ctx.fillStyle = C.ink; ctx.fill(); rr(ctx, -22, -h / 2 + 31, 44, 8, 4); ctx.fillStyle = METAL_D; ctx.fill(); // port
  txt(ctx, '+', -w / 2 - 34, -h / 2 + 34, 56, C.ink, 1);
  // bolt glows while charging
  if (lv > 0) { const g = 0.6 + 0.4 * Math.sin(lt * 9); ctx.save(); ctx.translate(0, 30); ctx.scale(1.25, 1.25);
    ctx.shadowColor = `rgba(255,178,36,${0.8 * g})`; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(-30, 8); ctx.lineTo(-2, 8); ctx.lineTo(-12, 60); ctx.lineTo(30, -10); ctx.lineTo(2, -10); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  K.sheen(ctx, body, -w / 2, -h / 2, w, h, lt, { every: 2.9 });
  ctx.restore();
  if (pct && fillAt != null && lt >= fillAt) txt(ctx, `${Math.round(lv * 100)}%`, w / 2 + 100, lerp(h / 2 - 40, -h / 2 + 90, lv), 58, C.ember, fadeIn(lt, fillAt, 0.2));
  if (label) txt(ctx, label, 0, h / 2 + 70, 52, C.ink, fadeIn(lt, t0 + 0.15, 0.25));
}

Object.assign(K, { plugC, retractCable, aaCell });
};
