// kit component group 'cooling': extreme-cooling explainers (our own flat drawings), drawn around (0,0); render.js
// places them with x, y, s. ln2Pot = copper liquid-nitrogen pot clamped on a bare GPU/CPU die (side view): a dewar
// flask tips in and pours from `pourAt`, the pot fills, white vapour curls spill over the rim and roll down the sides,
// and a frost band creeps up the pot. Use for overclocking records, LN2 / extreme cooling, "it ran on ice".
// aioPump (sow040) = side view of an AIO liquid-cooler pump block on a CPU: board, CPU, copper cold plate, round pump
// housing with cap ring, two tubes rising up, mounting bracket arms on 2 screw posts; squeezeAt bends the bracket and red
// pressure arrows press down, crackAt draws a hairline crack, leakAt drips coolant onto the board, swapAt slides the old
// bracket out and a NEW marigold one in (arrows turn calm green). Use for AIO / liquid-cooling defects, mounting, leaks.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, hilite, sheen, burst, stroked, easeIn } = K;
const COPPER = '#C8743A', COPPER_HI = '#E9A06A', COPPER_LO = '#9C5526', LN2 = '#BFE3FF', PCB = '#2F4A3A';
const box = (ctx, x, y, w, h, r, fill, lw = 8) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); };
const rnd = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
// one vapour puff: soft white blob (alpha ≤ 0.45 so it never counts as an overlap)
function puff(ctx, x, y, r, a) { if (a <= 0 || r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = `rgba(255,255,255,${0.48 * a})`; ctx.fill(); }
function ln2Pot(ctx, lt, t0, { pourAt = null, label = '', frost = true } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const pw = 230, top = -230, bot = 150; // pot body
  const fill = pourAt === null ? 1 : easeInOut(prog(lt, pourAt + 0.25, pourAt + 1.4)); // liquid level 0..1
  const cold = pourAt === null ? 1 : clamp((lt - pourAt) / 1.6);                     // frost + vapour strength
  // board + die
  box(ctx, -300, bot + 52, 600, 46, 8, PCB, 7);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = '#C9A227'; ctx.fillRect(-270 + i * 40, bot + 92, 22, 10); } // edge contacts
  box(ctx, -95, bot + 30, 190, 24, 4, C.stone, 6);                                  // die / IHS
  // base plate + body (copper, with vertical highlight bands)
  box(ctx, -pw / 2 - 40, bot - 8, pw + 80, 40, 8, COPPER_LO, 7);
  ctx.save(); ctx.beginPath(); rr(ctx, -pw / 2, top, pw, bot - top, 14); ctx.fillStyle = COPPER; ctx.fill(); ctx.clip();
  ctx.fillStyle = COPPER_HI; ctx.fillRect(-pw / 2 + 28, top, 26, bot - top); ctx.fillRect(-pw / 2 + 64, top, 10, bot - top);
  ctx.fillStyle = COPPER_LO; ctx.fillRect(pw / 2 - 40, top, 40, bot - top);
  for (let i = 1; i < 5; i++) { ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fillRect(-pw / 2, top + i * (bot - top) / 5, pw, 5); } // machined rings
  if (frost && cold > 0) { // frost band creeps up from the base: jagged white edge
    const fh = (bot - top) * 0.42 * easeOut(cold); ctx.beginPath(); ctx.moveTo(-pw / 2, bot);
    for (let i = 0; i <= 12; i++) { const x = -pw / 2 + i * pw / 12; ctx.lineTo(x, bot - fh + (i % 2 ? 14 : -10) * (0.6 + 0.4 * rnd(i))); }
    ctx.lineTo(pw / 2, bot); ctx.closePath(); ctx.fillStyle = 'rgba(244,250,255,0.92)'; ctx.fill();
    for (let i = 0; i < 9; i++) { const x = -pw / 2 + 18 + rnd(i + 7) * (pw - 36), y = bot - rnd(i + 3) * fh * 0.9; // frost sparkles
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#9CCBEF'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke(); } ctx.restore(); } }
  ctx.restore();
  ctx.beginPath(); rr(ctx, -pw / 2, top, pw, bot - top, 14); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // open top: dark mouth + liquid surface with bubbles
  ctx.beginPath(); ctx.ellipse(0, top, pw / 2, 30, 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  if (fill > 0) { ctx.beginPath(); ctx.ellipse(0, top + 4, (pw / 2 - 14) * fill, 20 * fill, 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = LN2; ctx.fill();
    for (let i = 0; i < 6; i++) { const ph = (lt * 2.2 + rnd(i)) % 1, bx = (rnd(i + 20) - 0.5) * (pw - 60) * fill; ctx.beginPath(); ctx.arc(bx, top + 4 - ph * 8, 4 + 5 * ph, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 3; ctx.strokeStyle = '#7FB8E6'; ctx.stroke(); } }
  // dewar flask tips in from the upper right and pours (stream = pale blue)
  if (pourAt !== null && lt >= pourAt - 0.3) { const a = easeOut(prog(lt, pourAt - 0.3, pourAt + 0.15)), out = easeInOut(prog(lt, pourAt + 1.5, pourAt + 1.9));
    if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(lerp(380, 215, a), lerp(-520, -470, a)); ctx.rotate(lerp(0, -2.05, a));
      box(ctx, -60, -150, 120, 230, 26, '#D9DEE4', 8); box(ctx, -36, -186, 72, 40, 8, C.stone, 7);       // flask + neck
      ctx.fillStyle = '#AEB7C1'; ctx.fillRect(-52, -60, 104, 16); ctx.fillRect(-52, 10, 104, 16);       // bands
      ctx.restore();
      if (a >= 1 && lt < pourAt + 1.5) { const sx = 82, sy = -400; ctx.save(); ctx.globalAlpha = 1 - out; ctx.beginPath(); ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx - 10, (sy + top) / 2, 20, top - 6); ctx.lineWidth = 16; ctx.strokeStyle = LN2; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#7FB8E6'; ctx.stroke(); ctx.restore(); } } }
  // vapour: puffs rise off the mouth, curl over the rim and roll down both sides (looping)
  if (cold > 0) for (let i = 0; i < 16; i++) { const ph = (lt * 0.55 + i / 16) % 1, side = i % 2 ? 1 : -1, j = rnd(i);
    let x, y; if (ph < 0.3) { const q = ph / 0.3; x = side * lerp(20 + 50 * j, pw / 2 + 10, q); y = top - 30 - 40 * Math.sin(q * Math.PI); }
    else { const q = (ph - 0.3) / 0.7; x = side * (pw / 2 + 18 + 40 * q + 12 * Math.sin(q * 6 + i)); y = lerp(top - 10, bot + 20, q); }
    puff(ctx, x, y, lerp(30, 60, ph) * (0.8 + 0.4 * j), cold * Math.sin(Math.PI * ph)); }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, bot + 190); ctx.textAlign = 'left'; }
  ctx.restore();
}
const DROP = '#7CC4E8', DROP_LO = '#3A8FB7', GREEN = '#2F9E5B';
function dropPath(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.5); ctx.bezierCurveTo(x + r, y - r * 0.25, x + r * 1.1, y + r * 0.75, x, y + r); ctx.bezierCurveTo(x - r * 1.1, y + r * 0.75, x - r, y - r * 0.25, x, y - r * 1.5); }
function arrowDown(ctx, x, y, len, col, a) { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(x - 16, y - len); ctx.lineTo(x + 16, y - len); ctx.lineTo(x + 16, y - 34); ctx.lineTo(x + 34, y - 34);
  ctx.lineTo(x, y); ctx.lineTo(x - 34, y - 34); ctx.lineTo(x - 16, y - 34); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
function aioPump(ctx, lt, t0, { squeezeAt = null, crackAt = null, leakAt = null, swapAt = null, cracked = false, col = 'black', label = '', arrows = true } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const BODY = col === 'white' ? '#F1EFEC' : '#2A2725', BODY_HI = col === 'white' ? '#FFFFFF' : '#4A4541', CAPR = col === 'white' ? '#D9D4CE' : '#3A3532';
  const on = (at) => at !== null && lt >= at;
  const sq = squeezeAt === null ? 0 : easeInOut(prog(lt, squeezeAt, squeezeAt + 0.45));          // bracket pressure 0..1
  const sw = swapAt === null ? 0 : prog(lt, swapAt, swapAt + 0.9);                               // bracket swap 0..1
  const outP = easeInOut(clamp(sw / 0.45)), inP = easeOut(clamp((sw - 0.45) / 0.55));
  const press = sq * (1 - outP);                                                                 // old bracket bend while it is on
  const hw = 150, top = -120, bot = 104;                                                         // housing half-width, top, bottom
  // tubes (behind the housing): thick ink stroke + body-colour core + ribbing
  for (const s of [-1, 1]) { const path = () => { ctx.beginPath(); ctx.moveTo(s * 80, top + 10); ctx.bezierCurveTo(s * 90, top - 140, s * 200, top - 170, s * 230, top - 330); };
    ctx.save(); ctx.lineCap = 'round'; path(); ctx.lineWidth = 64; ctx.strokeStyle = C.ink; ctx.stroke(); path(); ctx.lineWidth = 50; ctx.strokeStyle = BODY; ctx.stroke();
    ctx.setLineDash([6, 22]); path(); ctx.lineWidth = 50; ctx.strokeStyle = 'rgba(128,120,112,0.35)'; ctx.stroke(); ctx.restore(); }
  // board (PCB) + socket + CPU + copper cold plate
  box(ctx, -380, bot + 66, 760, 50, 8, PCB, 7);
  for (let i = 0; i < 16; i++) { ctx.fillStyle = '#C9A227'; ctx.fillRect(-350 + i * 44, bot + 106, 24, 10); }
  box(ctx, -140, bot + 44, 280, 24, 4, C.stone, 6);
  box(ctx, -120, bot + 2, 240, 44, 6, COPPER, 7);
  ctx.fillStyle = COPPER_HI; ctx.fillRect(-112, bot + 8, 224, 8);
  // coolant pool on the board (grows after the leak)
  const leak = leakAt === null ? 0 : clamp((lt - leakAt) / 1.6);
  if (leak > 0) { ctx.beginPath(); ctx.ellipse(hw + 70, bot + 66, 30 + 90 * easeOut(leak), 8 + 12 * easeOut(leak), 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = DROP; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = DROP_LO; ctx.stroke(); }
  // pump housing (squashes a little under pressure)
  ctx.save(); ctx.translate(0, bot); ctx.scale(1 + 0.03 * press, 1 - 0.05 * press); ctx.translate(0, -bot);
  const hp = () => { ctx.beginPath(); rr(ctx, -hw, top, hw * 2, bot - top, 34); };
  hp(); ctx.fillStyle = BODY; ctx.fill(); hilite(ctx, hp, -hw, top, hw * 2, bot - top, { a: col === 'white' ? 0.5 : 0.14 }); sheen(ctx, hp, -hw, top, hw * 2, bot - top, lt, { a: 0.3, phase: 0.7 });
  ctx.fillStyle = BODY_HI; ctx.fillRect(-hw + 26, top + 18, 14, bot - top - 50);                  // edge glint
  hp(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // round cap on top (ring + face)
  ctx.beginPath(); ctx.ellipse(0, top, hw - 10, 30, 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = CAPR; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, top - 4, hw - 44, 17, 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = col === 'white' ? '#FFFFFF' : '#151312'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.mari; ctx.stroke();
  // crack: jagged hairline draws on across the housing, white edge for contrast on black
  const ca = cracked ? -1e9 : crackAt;
  if (ca !== null && lt >= ca) { const pts = [[-70, top + 40], [-38, top + 78], [-58, top + 104], [-8, top + 138], [-26, top + 162], [28, top + 196], [hw - 2, top + 182]];
    const len = 560, pr = cracked ? 1 : prog(lt, ca, ca + 0.3);
    stroked(ctx, () => pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])), len, pr, { lw: 13, col: '#FFFFFF' });
    stroked(ctx, () => pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])), len, pr, { lw: 6, col: C.wreck });
    if (!cracked) { ctx.save(); ctx.translate(-8, top + 138); burst(ctx, lt, ca, { n: 9, r0: 20, r1: 110, size: 7, col: C.wreck, seed: 3 }); ctx.restore(); } }
  ctx.restore();
  // bracket: arm through the lower housing to two screw posts; old one (stone) bends under pressure, new one (marigold) straight
  const bracket = (dx, fill, bend, alpha, isNew) => { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(dx, 0);
    const y0 = bot - 46, sag = 22 * bend;
    for (const s of [-1, 1]) { box(ctx, s * 300 - 14, y0 + 20, 28, bot + 66 - y0 - 20, 4, C.stone, 6);          // standoff post
      ctx.beginPath(); rr(ctx, s * 300 - 30, y0 - 20, 60, 22, 8); ctx.fillStyle = '#B9B2AA'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); // screw head
      ctx.beginPath(); ctx.moveTo(s * 300 - 12, y0 - 9); ctx.lineTo(s * 300 + 12, y0 - 9); ctx.lineWidth = 4; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-330, y0); ctx.quadraticCurveTo(0, y0 + 2 * sag, 330, y0); ctx.lineTo(330, y0 + 26); ctx.quadraticCurveTo(0, y0 + 26 + 2 * sag, -330, y0 + 26); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    if (isNew) { ctx.beginPath(); rr(ctx, 180, y0 - 76, 120, 56, 28); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      font(ctx, 38, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEW', 240, y0 - 47); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; }
    ctx.restore(); };
  bracket(-520 * outP, '#B9B2AA', sq, 1 - outP, false);
  if (swapAt !== null && sw > 0.45) bracket(520 * (1 - inP), C.mari, 0, 1, true);
  // pressure arrows: red pulsing while squeezed, calm green after the swap
  if (arrows && squeezeAt !== null && lt >= squeezeAt) { const green = inP >= 1, pul = green ? 0 : 10 * Math.sin((lt - squeezeAt) * 12);
    const a = green ? 1 : clamp((lt - squeezeAt) / 0.2) * (1 - outP);
    for (const s of [-1, 1]) arrowDown(ctx, s * 300, bot - 120 + (green ? 0 : pul + 14 * sq), green ? 70 : 120, green ? GREEN : C.wreck, swapAt !== null && sw > 0 && !green ? Math.max(1 - outP, inP) : a); }
  // drops: fall from the crack's right end, loop every 0.7 s
  if (leakAt !== null && lt >= leakAt) for (let k = 0; k < 3; k++) { const ph = ((lt - leakAt) / 0.7 - k / 3); if (ph < 0) continue; const q = ph % 1;
    const y = lerp(top + 190, bot + 50, easeIn(q)); ctx.save(); ctx.globalAlpha *= q > 0.9 ? (1 - q) * 10 : 1; dropPath(ctx, hw + 70, y, 15); ctx.fillStyle = DROP; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, bot + 200); ctx.textAlign = 'left'; }
  ctx.restore();
}
Object.assign(K, { ln2Pot, aioPump });
};
