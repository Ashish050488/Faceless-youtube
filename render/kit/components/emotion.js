// kit component group 'emotion': one big "emotion object" that tells the story at a glance (PRODUCTION_SPEC §9 posters;
// also usable in scenes). Drawn around (0,0) at ~300 px; render.js / poster.js place them with x, y, s.
// crossMark (thick red ✕ with ink outline, slams in), questionStamp (round "?" stamp, slams + tilts),
// arrowPointer (fat curved arrow; `angle` = direction it points, radians).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, font, rr } = L;
module.exports = (K) => {
const slam = (lt, t0) => lt < t0 ? 0 : lerp(1.35, 1, easeOut(prog(lt, t0, t0 + 0.18)));

function crossMark(ctx, lt, t0) { // v2 (sow039): flat drop shadow, wreck splatter on the slam, top highlight stripe on each bar, slight tilt wobble
  const s = slam(lt, t0); if (!s) return;
  K.burst(ctx, lt, t0 + 0.1, { n: 10, r0: 130, r1: 250, size: 11, col: C.wreck, seed: 4 });
  ctx.save(); ctx.scale(s, s); ctx.rotate(0.04 * Math.sin((lt - t0) * 2.1)); ctx.lineCap = 'round';
  const X = () => { ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, 120); ctx.moveTo(120, -120); ctx.lineTo(-120, 120); };
  ctx.save(); ctx.translate(10, 14); ctx.lineWidth = 86; ctx.strokeStyle = 'rgba(21,19,18,0.18)'; X(); ctx.stroke(); ctx.restore();
  for (const [w, col] of [[86, C.ink], [62, C.wreck]]) { ctx.lineWidth = w; ctx.strokeStyle = col; X(); ctx.stroke(); }
  ctx.save(); ctx.translate(-8, -10); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(90, 90); ctx.moveTo(100, -100); ctx.lineTo(-90, 90); ctx.stroke(); ctx.restore();
  ctx.restore();
}
function questionStamp(ctx, lt, t0) { // v2: drop shadow, flat highlight, rotating dashed ring, "?" shadow, ink splatter on the slam, sheen, wobble
  const s = slam(lt, t0); if (!s) return;
  K.burst(ctx, lt, t0 + 0.12, { n: 12, r0: 150, r1: 290, size: 13, col: C.ink, seed: 3 });
  ctx.save(); ctx.scale(s, s); ctx.rotate(-0.16 + 0.03 * Math.sin((lt - t0) * 2.3));
  const disc = () => { ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; disc(); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
  K.hilite(ctx, disc, -150, -150, 300, 300, { top: 0.42, a: 0.2, shade: 0.08 });
  disc(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.rotate((lt - t0) * 0.6); ctx.setLineDash([20, 13]); ctx.beginPath(); ctx.arc(0, 0, 122, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  font(ctx, 230, 'logo'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(21,19,18,0.2)'; ctx.fillText('?', 13, 25); ctx.fillStyle = C.ink; ctx.fillText('?', 4, 14);
  K.sheen(ctx, disc, -150, -150, 300, 300, lt, { every: 2.8, phase: 0.6 - t0 });
  ctx.restore(); ctx.textAlign = 'left';
}
function arrowPointer(ctx, lt, t0, angle = 0) {
  if (lt < t0) return; const p = easeOut(prog(lt, t0, t0 + 0.25));
  ctx.save(); ctx.rotate(angle); ctx.translate(lerp(-60, 0, p), 0); ctx.globalAlpha = clamp(p * 2);
  ctx.beginPath(); ctx.moveTo(-150, 40); ctx.quadraticCurveTo(-40, -70, 60, -10);
  ctx.lineCap = 'round'; for (const [w, col] of [[64, C.ink], [42, C.wreck]]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(30, -90); ctx.lineTo(50, 60); ctx.closePath(); ctx.fillStyle = C.wreck; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

// fingerTap: an index finger comes down and taps; ripple rings spread from the fingertip (touch screens). Tip at (0,0).
function fingerTap(ctx, lt, t0, { tapAt = null } = {}) {
  if (lt < t0) return; const ta = tapAt ?? t0 + 0.3, p = easeOut(prog(lt, t0, ta)), press = lt >= ta ? Math.max(0, 1 - (lt - ta) / 0.18) : 0;
  ctx.save(); ctx.globalAlpha = clamp((lt - t0) / 0.12);
  for (let k = 0; k < 3; k++) { const q = ((lt - ta) * 0.9 - k * 0.3); if (lt < ta || q < 0) continue; const ph = q % 1.2; if (ph > 1) continue;
    ctx.save(); ctx.globalAlpha *= 1 - ph; ctx.lineWidth = 10; ctx.strokeStyle = C.mari; ctx.beginPath(); ctx.ellipse(0, 0, 40 + ph * 150, (40 + ph * 150) * 0.42, 0, 0, 2 * Math.PI - 1e-4); ctx.stroke(); ctx.restore(); }
  ctx.translate(lerp(60, 0, p), lerp(-140, 0, p) + press * 10); ctx.rotate(-0.42);
  ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(-36, 6); ctx.lineTo(-36, 240); ctx.quadraticCurveTo(-36, 300, 40, 320); ctx.lineTo(150, 320); ctx.quadraticCurveTo(190, 320, 190, 260); ctx.lineTo(190, 170);
  ctx.quadraticCurveTo(190, 140, 160, 140); ctx.quadraticCurveTo(130, 140, 130, 165); ctx.quadraticCurveTo(130, 120, 95, 120); ctx.quadraticCurveTo(62, 120, 62, 150); ctx.quadraticCurveTo(62, 110, 30, 110);
  ctx.quadraticCurveTo(36, 110, 36, 130); ctx.lineTo(36, 6); ctx.arc(0, 6, 36, 0, Math.PI, true); ctx.closePath(); ctx.fillStyle = '#FFD9B8'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 18, 20, 26, 0, Math.PI, 2 * Math.PI); ctx.lineTo(20, 40); ctx.lineTo(-20, 40); ctx.closePath(); ctx.fillStyle = '#FFF1E4'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}

Object.assign(K, { crossMark, questionStamp, arrowPointer, fingerTap });

// hourglassBadge (sow048, poster emotion `hourglass`): white round badge (r 150) with a limit ring that is 2/3 drained (marigold
// head, wreck-red tail), an ink-cased glass hourglass inside, marigold sand half run through with a falling stream; tilts + wobbles.
function hourglassBadge(ctx, lt, t0 = 0) {
  const e = K.spr(lt - t0, 15, 0.55); if (e <= 0) return; const TAU = Math.PI * 2 - 1e-4;
  ctx.save(); ctx.scale(e, e); ctx.rotate(-0.1 + 0.05 * Math.sin(lt * 2.4)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.beginPath(); ctx.arc(10, 16, 160, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 20; ctx.strokeStyle = '#E4DED7'; ctx.beginPath(); ctx.arc(0, 0, 122, 0, TAU); ctx.stroke();
  ctx.strokeStyle = C.wreck; ctx.beginPath(); ctx.arc(0, 0, 122, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.34); ctx.stroke();
  // hourglass
  const g = () => { ctx.beginPath(); ctx.moveTo(-52, -78); ctx.lineTo(52, -78); ctx.quadraticCurveTo(52, -18, 8, 0); ctx.quadraticCurveTo(52, 18, 52, 78); ctx.lineTo(-52, 78); ctx.quadraticCurveTo(-52, 18, -8, 0); ctx.quadraticCurveTo(-52, -18, -52, -78); ctx.closePath(); };
  g(); ctx.fillStyle = '#EAF4FF'; ctx.fill();
  ctx.save(); g(); ctx.clip(); ctx.fillStyle = C.mari; ctx.fillRect(-60, -40, 120, 40); ctx.beginPath(); ctx.moveTo(-50, 78); ctx.lineTo(50, 78); ctx.lineTo(0, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.mari; for (let i = 0; i < 4; i++) { const y = ((lt * 1.4 + i / 4) % 1) * 66; ctx.beginPath(); ctx.arc(0, y, 4, 0, TAU); ctx.fill(); } ctx.restore();
  g(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-38, -66, 8, 34);
  for (const y of [-92, 92]) { rr(ctx, -72, y - 12, 144, 24, 10); ctx.fillStyle = '#C9775A'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}
Object.assign(K, { hourglassBadge });
};
