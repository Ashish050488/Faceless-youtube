// kit component group 'gaming': controllers and store shelves. Our own flat drawings — no brand logos, no PS symbols.
// gamepad: generic unbranded twin-grip controller, front view (~560 × 380 at s 1, (0,0) = body centre): shoulder
//   bumpers, touchpad with light bar, d-pad, four plain dot face buttons, two sticks, centre buttons; `col` body colour
//   ('white' | 'red' | 'black' | palette token | hex). Pops in; from `pressAt` the face buttons blink in turn, the sticks
//   nudge and the pad wiggles once (decaying). `label` sits under it.
// soldOutShelf: store shelf unit (~840 × 760, (0,0) = centre): 2 shelves × `n` boxed consoles with price strips on the
//   shelf edges; from `emptyAt` the boxes vanish one by one (`every` s, lift + poof) leaving dashed empty spots; at
//   `soldAt` a "SOLD OUT" tag swings down on two strings from the top rail. `label` replaces the tag text.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, spr, sheen, hilite, burst } = K;
const PAD = { white: ['#F6F4F1', '#151312', '#DCD6CF'], red: ['#B8202B', '#151312', '#8E1820'], black: ['#2A2624', '#151312', '#4A4440'] };
const body = (ctx) => { // twin-grip outline, 560 wide
  ctx.beginPath(); ctx.moveTo(-170, -120); ctx.bezierCurveTo(-60, -140, 60, -140, 170, -120);
  ctx.bezierCurveTo(250, -110, 285, -40, 280, 60); ctx.bezierCurveTo(276, 150, 262, 200, 220, 205);
  ctx.bezierCurveTo(180, 210, 150, 160, 120, 110); ctx.bezierCurveTo(80, 80, -80, 80, -120, 110);
  ctx.bezierCurveTo(-150, 160, -180, 210, -220, 205); ctx.bezierCurveTo(-262, 200, -276, 150, -280, 60);
  ctx.bezierCurveTo(-285, -40, -250, -110, -170, -120); ctx.closePath(); };
function gamepad(ctx, lt, t0, { col = 'white', pressAt = null, label = '' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  const [fill, line, shade] = PAD[col] || [C[col] || col, C.ink, 'rgba(21,19,18,0.25)'], dark = col === 'black' || col === 'red';
  const wig = pressAt !== null && lt > pressAt ? Math.sin((lt - pressAt) * 22) * 0.07 * Math.exp(-(lt - pressAt) * 4) : 0;
  ctx.save(); ctx.scale(f, f); ctx.rotate(wig);
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); rr(ctx, 120, -150, 120, 40, 18); ctx.fillStyle = shade; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); } // bumpers
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14; body(ctx); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  hilite(ctx, () => body(ctx), -285, -140, 570, 350, { a: dark ? 0.16 : 0.3, shade: 0.12 });
  // inner face panel (darker core between the grips)
  ctx.beginPath(); ctx.moveTo(-150, -40); ctx.bezierCurveTo(-90, -60, 90, -60, 150, -40); ctx.lineTo(120, 90); ctx.bezierCurveTo(60, 70, -60, 70, -120, 90); ctx.closePath();
  ctx.fillStyle = dark ? 'rgba(0,0,0,0.25)' : '#2A2624'; ctx.fill();
  body(ctx); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // touchpad + light bar
  rr(ctx, -110, -122, 220, 92, 16); ctx.fillStyle = dark ? 'rgba(255,255,255,0.12)' : '#E9E4DE'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  const glow = 0.55 + 0.45 * Math.sin(lt * 3); ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * glow; rr(ctx, -80, -32, 160, 8, 4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
  // d-pad (left)
  ctx.save(); ctx.translate(-190, -30); ctx.fillStyle = dark ? '#E9E4DE' : C.inkSoft;
  for (const [x, y, w, h] of [[-14, -46, 28, 36], [-14, 10, 28, 36], [-46, -14, 36, 28], [10, -14, 36, 28]]) { rr(ctx, x, y, w, h, 6); ctx.fill(); }
  ctx.restore();
  // face buttons (right): plain dots, blink in turn after pressAt
  [[0, -44], [44, 0], [0, 44], [-44, 0]].forEach(([dx, dy], i) => {
    const on = pressAt !== null && lt > pressAt + i * 0.12 && ((lt - pressAt - i * 0.12) % 0.9) < 0.22;
    ctx.beginPath(); ctx.arc(190 + dx, -30 + dy, 19, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = on ? C.mari : (dark ? '#E9E4DE' : '#D5CEC6'); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (on) { ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(190 + dx, -30 + dy, 30, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
  });
  // sticks: base ring + cap, nudge after pressAt
  [[-90, 50], [90, 50]].forEach(([x, y], i) => {
    const q = pressAt !== null && lt > pressAt ? lt - pressAt : 0, nx = Math.sin(q * 5 + i * 2) * 9 * clamp(q * 3), ny = Math.cos(q * 4 + i) * 6 * clamp(q * 3);
    ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#151312'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + nx, y + ny, 32, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#3A3532'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#5E5750'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + nx - 9, y + ny - 10, 8, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
  });
  // small centre buttons
  for (const x of [-132, 132]) { rr(ctx, x - 9, -112, 18, 30, 7); ctx.fillStyle = dark ? '#E9E4DE' : C.inkSoft; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 30, 14, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#5E5750'; ctx.fill(); // plain round home button
  sheen(ctx, () => body(ctx), -285, -140, 570, 350, lt, { every: 3.1, a: 0.3 });
  if (pressAt !== null) burst(ctx, lt, pressAt, { n: 10, r0: 230, r1: 310, size: 8, col: C.mari });
  ctx.restore();
  if (label) K.label(ctx, label, 0, 300, 64, C.ink, { a: clamp((lt - t0) * 4), align: 'center' });
}

function boxedConsole(ctx, x, y, w, h, i) { // small retail box: white with a dark band and a drawn console silhouette
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.fillStyle = i % 2 ? '#2A2624' : C.inkSoft; ctx.fillRect(x + 4, y + h * 0.7, w - 8, h * 0.3 - 4);
  rr(ctx, x + w * 0.4, y + h * 0.14, w * 0.2, h * 0.5, 8); ctx.fillStyle = '#EFEBE6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillRect(x + w * 0.485, y + h * 0.18, w * 0.03, h * 0.42);
  rr(ctx, x, y, w, h, 8); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
}
function soldOutShelf(ctx, lt, t0, { n = 4, w = 840, emptyAt = null, every = 0.18, soldAt = null, label = 'SOLD OUT' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const h = 640, x0 = -w / 2, y0 = -h / 2 + 60, rowH = 250, slot = (w - 80) / n, bw = slot - 34, bh = 190;
  // back panel + uprights
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rr(ctx, x0, y0, w, h, 18); ctx.fillStyle = '#EFE3CC'; ctx.fill(); ctx.restore();
  for (let k = 1; k < 8; k++) { ctx.fillStyle = 'rgba(21,19,18,0.05)'; ctx.fillRect(x0 + 20, y0 + k * 80, w - 40, 3); } // pegboard lines
  rr(ctx, x0, y0, w, h, 18); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let r = 0; r < 2; r++) {
    const sy = y0 + 40 + rowH * (r + 1) - 30; // shelf board top
    for (let i = 0; i < n; i++) {
      const k = r * n + i, bx = x0 + 40 + i * slot + 17, by = sy - bh;
      const te = emptyAt === null ? 1e9 : emptyAt + k * every, gone = lt > te;
      if (!gone) boxedConsole(ctx, bx, by, bw, bh, k);
      else { const q = clamp((lt - te) / 0.25);
        if (q < 1) { ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(0, -60 * easeOut(q)); boxedConsole(ctx, bx, by, bw, bh, k); ctx.restore(); }
        ctx.save(); ctx.setLineDash([14, 12]); rr(ctx, bx + 6, by + 6, bw - 12, bh - 12, 8); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(21,19,18,0.35)'; ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); burst(ctx, lt, te, { n: 7, r0: 20, r1: 90, size: 7, col: C.stone, seed: k }); ctx.restore(); }
      // price strip on the shelf edge
      rr(ctx, bx + bw / 2 - 46, sy + 8, 92, 34, 6); ctx.fillStyle = gone ? '#FBE7E2' : '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = gone ? C.wreck : C.stone; ctx.fillRect(bx + bw / 2 - 30, sy + 20, 60, 10);
    }
    ctx.beginPath(); ctx.moveTo(x0 + 14, sy); ctx.lineTo(x0 + w - 14, sy); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  sheen(ctx, () => rr(ctx, x0, y0, w, h, 18), x0, y0, w, h, lt, { every: 3.4, a: 0.2 });
  // SOLD OUT tag swinging on two strings from the top rail
  if (soldAt !== null && lt >= soldAt) {
    const e = spr(lt - soldAt, 13, 0.4), q = lt - soldAt, sw = Math.sin(q * 9) * 0.18 * Math.exp(-q * 2.6) + Math.sin(lt * 1.6) * 0.012;
    let px = 84; font(ctx, px, 'head'); while (ctx.measureText(label).width > w - 260 && px > 40) { px -= 2; font(ctx, px, 'head'); }
    const tw = ctx.measureText(label).width + 90, th = px + 54, drop = lerp(-th - 120, 0, clamp(e, 0, 1.1));
    ctx.save(); ctx.translate(0, y0 - 6); ctx.rotate(sw);
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-tw * 0.3, 0); ctx.lineTo(-tw * 0.3, 70 + drop); ctx.moveTo(tw * 0.3, 0); ctx.lineTo(tw * 0.3, 70 + drop); ctx.stroke();
    ctx.translate(0, 70 + drop + th / 2); ctx.rotate(-0.06);
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; rr(ctx, -tw / 2, -th / 2, tw, th, 14); ctx.fillStyle = C.wreck; ctx.fill(); ctx.restore();
    hilite(ctx, () => rr(ctx, -tw / 2, -th / 2, tw, th, 14), -tw / 2, -th / 2, tw, th, { a: 0.2 });
    rr(ctx, -tw / 2, -th / 2, tw, th, 14); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * tw * 0.3, -th / 2 + 14, 7, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.ink; ctx.fill(); }
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 6); ctx.textAlign = 'left';
    sheen(ctx, () => rr(ctx, -tw / 2, -th / 2, tw, th, 14), -tw / 2, -th / 2, tw, th, lt, { every: 2.4, a: 0.35 });
    ctx.restore();
    ctx.save(); ctx.translate(0, y0 + 70 + th / 2); burst(ctx, lt, soldAt + 0.25, { n: 10, r0: tw * 0.4, r1: tw * 0.6, size: 8, col: C.wreck }); ctx.restore();
  }
  ctx.restore();
}
Object.assign(K, { gamepad, soldOutShelf });
};
