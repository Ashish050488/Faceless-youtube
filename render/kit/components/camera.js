// kit component group 'camera': camera UI explainers, drawn around (0,0) at 1080 scale; render.js places them with x, y, s.
// focusFrame (tap-to-focus square: marigold corner brackets on an ink outline, centre tick, optional exposure sun;
// pops in, pulses once, can be dragged by dx/dy at moveAt), viewfinderPhone (generic unbranded phone showing a flat
// drawn camera scene: sky, sun, hills, tree + flower subjects, shutter button; never a real camera-app screenshot).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);

function focusFrame(ctx, lt, t0, { size = 220, moveAt = null, dx = 0, dy = 0, exposure = true, col = C.mari } = {}) {
  if (lt < t0) return; const e = easeOut(prog(lt, t0, t0 + 0.22)), pulse = 1 - 0.1 * Math.sin(Math.PI * prog(lt, t0 + 0.25, t0 + 0.5));
  const m = moveAt === null ? 0 : easeInOut(prog(lt, moveAt, moveAt + 0.45)), s = lerp(1.45, 1, e) * pulse, hs = size / 2, arm = size * 0.28;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0, 0.1); ctx.translate(dx * m, dy * m); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const corners = () => { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(sx * hs, sy * (hs - arm)); ctx.lineTo(sx * hs, sy * hs); ctx.lineTo(sx * (hs - arm), sy * hs); } };
  for (const [lw, c] of [[22, C.ink], [12, col]]) { ctx.beginPath(); corners(); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); }
  for (const [lw, c] of [[14, C.ink], [6, col]]) { ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); } // centre tick
  if (exposure) { const ex = hs + 46; // exposure slider: line + sun knob
    for (const [lw, c] of [[12, C.ink], [5, col]]) { ctx.beginPath(); ctx.moveTo(ex, -hs * 0.85); ctx.lineTo(ex, -30); ctx.moveTo(ex, 30); ctx.lineTo(ex, hs * 0.85); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(ex, 0, 16, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 5; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 22, Math.sin(a) * 22); ctx.lineTo(ex + Math.cos(a) * 30, Math.sin(a) * 30); ctx.stroke(); } }
  ctx.restore();
}

function viewfinderPhone(ctx, lt, t0, { h = 900 } = {}) { // phone centre (0,0); subjects at flower (-0.2w, 0.16h), tree (0.2w, -0.02h)
  const f = K.pop(lt, t0); if (!f) return; const w = h * 0.47, r = w * 0.14, sx = -w / 2 + 16, sy = -h / 2 + 16, sw = w - 32, sh = h - 32;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.scale(f, f); ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  rr(ctx, -w / 2, -h / 2, w, h, r); ctx.fillStyle = '#2B2826'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const [yy, hh] of [[-h * 0.28, h * 0.08], [-h * 0.15, h * 0.12]]) { rr(ctx, w / 2 - 2, yy, 9, hh, 4); ctx.fillStyle = C.stone; ctx.fill(); }
  ctx.save(); rr(ctx, sx, sy, sw, sh, r * 0.75); ctx.clip();
  ctx.fillStyle = '#9FD3FF'; ctx.fillRect(sx, sy, sw, sh); // sky
  const drift = Math.sin((lt - t0) * 0.8) * 6;
  ctx.beginPath(); ctx.arc(w * 0.22, -h * 0.3, w * 0.09, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFD36B'; ctx.fill(); // sun
  for (const [cx, cy, k] of [[-0.18, -0.34, 1], [0.05, -0.22, 0.8]]) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (const [ox, rr_] of [[-0.06, 0.05], [0, 0.07], [0.07, 0.05]]) ctx.arc(w * (cx + ox * k) + drift, h * cy, w * rr_ * k, 0, 2 * Math.PI - 1e-4); ctx.fill(); } // clouds
  ctx.fillStyle = '#7CCB8E'; ctx.beginPath(); ctx.moveTo(sx, h * 0.02); ctx.quadraticCurveTo(-w * 0.1, -h * 0.12, w * 0.3, h * 0.0); ctx.lineTo(sx + sw, h * 0.04); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx, sy + sh); ctx.closePath(); ctx.fill(); // far hill
  ctx.fillStyle = '#4FAF6A'; ctx.beginPath(); ctx.moveTo(sx, h * 0.12); ctx.quadraticCurveTo(w * 0.15, h * 0.02, sx + sw, h * 0.14); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx, sy + sh); ctx.closePath(); ctx.fill(); // near hill
  rr(ctx, w * 0.2 - 8, -h * 0.02, 16, h * 0.08, 4); ctx.fillStyle = '#7A5230'; ctx.fill(); ctx.beginPath(); ctx.arc(w * 0.2, -h * 0.04, w * 0.1, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#2F8A4C'; ctx.fill(); // tree
  ctx.strokeStyle = '#2F8A4C'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w * 0.2, h * 0.24); ctx.lineTo(-w * 0.2, h * 0.17); ctx.stroke(); // flower stem
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (lt - t0) * 0.3; ctx.beginPath(); ctx.arc(-w * 0.2 + Math.cos(a) * 16, h * 0.16 + Math.sin(a) * 16, 12, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.wreck; ctx.fill(); }
  ctx.beginPath(); ctx.arc(-w * 0.2, h * 0.16, 10, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFD36B'; ctx.fill();
  ctx.fillStyle = 'rgba(21,19,18,0.55)'; ctx.fillRect(sx, sy + sh - h * 0.16, sw, h * 0.16); // camera control strip (generic)
  const by = sy + sh - h * 0.08; ctx.beginPath(); ctx.arc(0, by, w * 0.1, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // shutter
  ctx.beginPath(); ctx.arc(0, by, w * 0.075, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 4; ctx.stroke();
  rr(ctx, -w * 0.33, by - w * 0.05, w * 0.1, w * 0.1, 10); ctx.fillStyle = '#D9D4CC'; ctx.fill(); // gallery thumb
  ctx.beginPath(); ctx.arc(w * 0.28, by, w * 0.05, 0, 2 * Math.PI - 1e-4); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.stroke(); // flip camera
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, -h / 2 + 34, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.stone; ctx.stroke(); // punch-hole
  ctx.restore();
}

Object.assign(K, { focusFrame, viewfinderPhone });
};
