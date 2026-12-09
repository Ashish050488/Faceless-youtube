// kit component group 'compute': flat 2-D PC parts (our own drawings), drawn around (0,0); render.js places them
// with x, y, s. chipDie (package + pins, die cells fill one by one; mode 'gpu' = dense green core field), ramStick
// (sticks drop in and stack), fan v2 (blades spin up, blur disc when fast), miniPc (generic unbranded mini PC box), consoleTower (generic
// unbranded games console; `dark` variant), dualTileChip (CPU + GPU tiles on one package, bridge packets), sharedPool
// (one memory tank both chips plug into; split → merge; narrow pipe = bandwidth).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, DRAW, stroked, spr } = K;
const GREEN = '#76B900'; // NVIDIA green: only inside chipDie
const box = (ctx, x, y, w, h, r, fill, lw = 9) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); };
const enter = (ctx, lt, t0) => { const f = pop(lt, t0); ctx.scale(f || 0.001, f || 0.001); return f > 0; };
function chipDie(ctx, lt, t0, fillAt, { n = 20, cols = 5, mode = 'cpu' } = {}) { // v2: SMD caps on the substrate, pin-1 marker, highlight + sheen on the heat spreader, lit cells glow then settle
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const S = 360;
  for (let i = 0; i < 9; i++) { const o = -S / 2 + 40 + i * (S - 80) / 8; // pins, four sides
    for (const [x, y, w, h] of [[o - 8, -S / 2 - 34, 16, 34], [o - 8, S / 2, 16, 34], [-S / 2 - 34, o - 8, 34, 16], [S / 2, o - 8, 34, 16]]) box(ctx, x, y, w, h, 4, C.mari, 5); }
  const pkg = () => rr(ctx, -S / 2, -S / 2, S, S, 28);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; pkg(); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.restore(); pkg(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const [x, y] of [[-S / 2 + 12, -S / 2 + 14], [S / 2 - 26, -S / 2 + 14], [-S / 2 + 12, S / 2 - 22], [S / 2 - 26, S / 2 - 22]]) { ctx.fillStyle = '#C9A15A'; ctx.fillRect(x, y, 14, 8); ctx.fillStyle = C.stone; ctx.fillRect(x + 3, y, 8, 8); } // SMD caps
  const ihs = () => rr(ctx, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, 14); box(ctx, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, 14, C.paperSoft, 6);
  ctx.beginPath(); ctx.moveTo(-S / 2 + 48, -S / 2 + 48); ctx.lineTo(-S / 2 + 72, -S / 2 + 48); ctx.lineTo(-S / 2 + 48, -S / 2 + 72); ctx.closePath(); ctx.fillStyle = C.stone; ctx.fill(); // pin-1 marker
  const D = S - 112, x0 = -D / 2, y0 = -D / 2;
  if (mode === 'gpu') { // dense field: 24 × 24 cells sweep in from the centre
    const g = 24, c = D / g; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
      const d = Math.hypot(i - g / 2 + 0.5, j - g / 2 + 0.5) / (g * 0.71), on = lt > fillAt + d * 0.5;
      ctx.fillStyle = on ? GREEN : C.paperLine; ctx.fillRect(x0 + i * c + 1.5, y0 + j * c + 1.5, c - 3, c - 3); }
  } else { const rows = Math.ceil(n / cols), cw = D / cols, ch = D / rows;
    for (let k = 0; k < n; k++) { const i = k % cols, j = Math.floor(k / cols), tk = fillAt + k * 0.03, on = lt > tk, f = on ? easeOut(prog(lt, tk, tk + 0.12)) : 0;
      box(ctx, x0 + i * cw + 6, y0 + j * ch + 6, cw - 12, ch - 12, 6, on ? C.mari : C.paper, 4);
      if (on) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x0 + i * cw + 10, y0 + j * ch + 10, cw - 20, (ch - 20) * 0.35); }
      if (f > 0 && f < 1) { ctx.globalAlpha = 1 - f; box(ctx, x0 + i * cw, y0 + j * ch, cw, ch, 8, C.mari, 0); ctx.globalAlpha = 1; } } }
  K.hilite(ctx, ihs, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, { top: 0.12, a: 0.25, shade: 0 });
  K.sheen(ctx, ihs, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, lt, { every: 3.0, a: 0.4, phase: 1.1 - t0 });
  ctx.restore();
}
function ramStick(ctx, lt, t0, n = 4) { // sticks drop in one by one and stack; v2: spring drop with bounce, gold traces, SMD row, chip highlights, notch gap, sheen per stick
  for (let k = 0; k < n; k++) { const tk = t0 + k * 0.12; if (lt < tk) continue;
    const e = spr(lt - tk, 16, 0.55), y = lerp(-200, 0, e) + k * 92 - (n - 1) * 46;
    ctx.save(); ctx.globalAlpha *= clamp(e * 2); ctx.translate(0, y);
    const pcb = () => { ctx.beginPath(); ctx.moveTo(-222, -36); ctx.lineTo(222, -36); ctx.arcTo(230, -36, 230, -28, 8); ctx.lineTo(230, 36); ctx.lineTo(-30, 36); ctx.lineTo(-30, 26); ctx.lineTo(-42, 26); ctx.lineTo(-42, 36); ctx.lineTo(-230, 36); ctx.lineTo(-230, -28); ctx.arcTo(-230, -36, -222, -36, 8); ctx.closePath(); };
    pcb(); ctx.fillStyle = '#3F8F6B'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,120,0.45)'; ctx.lineWidth = 2; for (let c = 0; c < 9; c++) { ctx.beginPath(); ctx.moveTo(-210 + c * 52, 4); ctx.lineTo(-200 + c * 52, 12); ctx.lineTo(-200 + c * 52, 16); ctx.stroke(); } // traces
    for (let c = 0; c < 8; c++) { box(ctx, -206 + c * 52, -26, 40, 30, 3, C.inkSoft, 3); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(-203 + c * 52, -23, 34, 8); }
    ctx.fillStyle = C.stone; for (let c = 0; c < 14; c++) ctx.fillRect(-200 + c * 30, 6, 8, 5); // SMD row
    ctx.fillStyle = C.mari; for (let c = 0; c < 26; c++) if (c !== 11) ctx.fillRect(-214 + c * 16.6, 16, 10, 14);
    pcb(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    K.sheen(ctx, pcb, -230, -36, 460, 72, lt, { every: 2.9, a: 0.35, phase: 0.18 * k - tk - 0.5 });
    ctx.restore(); }
}
function fan(ctx, lt, t0, { spinAt, ring = false, label = '' } = {}) { // v2 (2026-12-09): rubber corner pads + screws, bevelled frame with highlight/shade + sheen, 4 back struts, blades with leading-edge highlight, hub sticker; spins up from spinAt (default = entrance) and turns into a motion-blur disc with ghost blades when fast; `ring` = marigold light ring that lights with the spin
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const fr = () => rr(ctx, -170, -170, 340, 340, 40);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; fr(); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.restore();
  fr(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  K.hilite(ctx, fr, -170, -170, 340, 340, { top: 0.1, a: 0.35, shade: 0.08 });
  for (const [x, y] of [[-135, -135], [135, -135], [-135, 135], [135, 135]]) { ctx.beginPath(); ctx.arc(x, y, 22, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.inkSoft; ctx.fill();  // rubber pad + screw
    ctx.beginPath(); ctx.arc(x, y, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.strokeStyle = C.paperLine; ctx.lineWidth = 10; for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(Math.PI / 4 + k * Math.PI / 2); ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(146, 0); ctx.stroke(); ctx.restore(); } // back struts
  const s0 = spinAt === undefined ? t0 : spinAt, s = Math.max(0, lt - s0), w = Math.min(12, 20 * s * s / 1.2 + 0.4 * (lt - t0)); // angular speed (rad/s) ramps up
  const ang = s < 0.6 ? 10 * s * s * s / 1.08 + 0.4 * (lt - t0) : 10 * 0.216 / 1.08 + 12 * (s - 0.6) + 0.4 * (lt - t0), fast = clamp((w - 5) / 6);
  if (ring) { const g = clamp(s / 0.4); ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 12; ctx.strokeStyle = C.mari; ctx.globalAlpha = g * (0.8 + 0.2 * Math.sin(lt * 6)); ctx.stroke(); ctx.globalAlpha = 1; }
  if (fast > 0) { ctx.beginPath(); ctx.arc(0, 0, 140, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = `rgba(255,178,36,${(0.35 * fast).toFixed(3)})`; ctx.fill(); } // blur disc
  const blade = (a, alpha) => { ctx.save(); ctx.rotate(a); ctx.globalAlpha = alpha;
    for (let b = 0; b < 7; b++) { ctx.save(); ctx.rotate(b * 2 * Math.PI / 7); ctx.beginPath(); ctx.moveTo(30, -10);
      ctx.bezierCurveTo(80, -60, 140, -40, 138, 10); ctx.bezierCurveTo(110, 20, 70, 20, 30, 18); ctx.closePath();
      ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(40, -14); ctx.bezierCurveTo(82, -50, 128, -36, 132, 0); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke(); // leading-edge highlight
      ctx.restore(); }
    ctx.restore(); };
  if (fast > 0) { blade(ang - 0.16, 0.25 * fast); blade(ang - 0.08, 0.35 * fast); }  // ghost blades trail the spin
  blade(ang, 1 - 0.45 * fast);
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 28, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paperSoft; ctx.fill();               // hub sticker
  ctx.save(); ctx.rotate(ang); ctx.fillStyle = C.mari; ctx.fillRect(-4, -24, 8, 14); ctx.restore();                   // sticker mark shows the spin
  K.sheen(ctx, fr, -170, -170, 340, 340, lt, { every: 3.1, a: 0.3, phase: 0.7 - t0 });
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, 250); }
  ctx.restore();
}
function miniPc(ctx, lt, t0) { // generic unbranded mini PC: flat box, top face, dot grille, power button
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  ctx.beginPath(); ctx.moveTo(-200, -70); ctx.lineTo(-150, -130); ctx.lineTo(250, -130); ctx.lineTo(200, -70); ctx.closePath(); ctx.fillStyle = '#D9D4CE'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(200, -70); ctx.lineTo(250, -130); ctx.lineTo(250, 30); ctx.lineTo(200, 90); ctx.closePath(); ctx.fillStyle = C.stone; ctx.fill(); ctx.stroke();
  box(ctx, -200, -70, 400, 160, 10, '#C9C3BC', 8);
  ctx.fillStyle = C.stone; for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) ctx.fillRect(-176 + i * 22, -44 + j * 26, 10, 10);
  ctx.beginPath(); ctx.arc(160, 10, 16, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}
function consoleTower(ctx, lt, t0, dark) { // generic unbranded games console: tall body, vent slots, power light, stand
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const body = dark ? C.inkSoft : C.paperSoft, line = dark ? C.stone : C.paperLine;
  box(ctx, -90, -220, 180, 400, 26, body, 9);
  ctx.strokeStyle = line; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 15, -180); ctx.lineTo(-60 + i * 15, -110); ctx.stroke(); }
  box(ctx, -60, -60, 120, 14, 7, dark ? C.stone : C.paperLine, 0);
  ctx.beginPath(); ctx.arc(0, 140, 12, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = lt > t0 + 0.3 ? C.mari : C.stone; ctx.fill();
  box(ctx, -110, 186, 220, 30, 12, C.stone, 7);
  ctx.restore();
}
function ssd(ctx, lt, t0, { hotAt, label = '' } = {}) { // M.2 2280 SSD v2 (2026-12-09): spring slide-in with contact shadow, controller (pin-1 dot) + DRAM + 2 flash chips with highlights, SMD rows, copper traces, gold edge pins with key notch + sheen, screw half-moon; `hotAt` = chips glow ember and heat waves rise (throttling)
  if (lt < t0) return; const e = spr(lt - t0, 15, 0.6);
  ctx.save(); ctx.globalAlpha *= clamp((lt - t0) / 0.12); ctx.translate(lerp(140, 0, e), 0);
  ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 86, 300 * (0.8 + 0.2 * e), 14, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore();
  const pcb = () => rr(ctx, -300, -60, 600, 120, 12);
  box(ctx, -300, -60, 600, 120, 12, '#3F8F6B', 7);
  ctx.strokeStyle = 'rgba(255,214,120,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-268, -40 + i * 16); ctx.lineTo(-236, -40 + i * 16); ctx.lineTo(-226, -34 + i * 16); ctx.stroke(); } // traces from the pins
  const heat = hotAt === undefined ? 0 : clamp((lt - hotAt) / 0.6);
  const chip = (x, w, h, y = -38) => { box(ctx, x, y, w, h, 6, heat > 0 ? `rgb(${Math.round(lerp(47, 226, heat * 0.85))},${Math.round(lerp(44, 87, heat * 0.85))},${Math.round(lerp(42, 54, heat * 0.85))})` : C.inkSoft, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 5, y + 5, w - 10, h * 0.28); };
  chip(-210, 92, 76); ctx.beginPath(); ctx.arc(-196, -24, 5, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); // controller + pin-1 dot
  chip(-100, 56, 40, -20);                                                                                              // DRAM
  chip(-28, 150, 76); chip(136, 150, 76);                                                                              // NAND
  ctx.fillStyle = C.stone; for (let i = 0; i < 9; i++) { ctx.fillRect(-106 + i * 8, 30, 5, 6); ctx.fillRect(-106 + i * 8, -46, 5, 6); } // SMD rows
  ctx.fillStyle = C.mari; for (let i = 0; i < 14; i++) if (i !== 4) ctx.fillRect(-296, -52 + i * 7.6, 22, 4.5);
  K.sheen(ctx, () => { ctx.beginPath(); ctx.rect(-298, -54, 26, 108); }, -298, -54, 26, 108, lt, { every: 2.4, a: 0.6, phase: 0.3 - t0 });
  ctx.beginPath(); ctx.arc(300, 0, 22, Math.PI / 2, Math.PI * 1.5); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, pcb, -300, -60, 600, 120, lt, { every: 3.3, a: 0.25, phase: 1.4 - t0 });
  if (heat > 0) { ctx.strokeStyle = C.ember; ctx.lineWidth = 6; ctx.lineCap = 'round';                                   // heat waves rise off the chips
    for (let k = 0; k < 4; k++) { const ph = ((lt - hotAt) * 0.8 + k / 4) % 1, x = -170 + k * 110; ctx.globalAlpha = heat * (1 - ph);
      ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = -70 - ph * 90 - j * 6; const xx = x + 10 * Math.sin(j * 0.9 + lt * 6); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.globalAlpha = 1; }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, 160); }
  ctx.restore();
}
function coreGrid(ctx, lt, t0, fillAt, { cols = 40, rows = 24, w = 520, h = 320, col = C.mari } = {}) { // tiny core cells sweep-fill left→right from fillAt
  if (lt < t0) return; const a = clamp((lt - t0) / 0.2), cw = w / cols, ch = h / rows;
  ctx.save(); ctx.globalAlpha = a; box(ctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 14, C.inkSoft, 7);
  for (let i = 0; i < cols; i++) { const on = lt > fillAt + (i / cols) * 0.8 + ((i * 7919) % 13) * 0.004;
    for (let j = 0; j < rows; j++) { ctx.fillStyle = on ? ((i + j * 3) % 11 ? col : C.paper) : C.inkLine; ctx.fillRect(-w / 2 + i * cw + 1, -h / 2 + j * ch + 1, cw - 2, ch - 2); } }
  ctx.restore();
}
function gpuCard(ctx, lt, t0, { label = '', spinAt, glowAt, plug = true } = {}) { // v2 (2026-12-09): drop shadow, backplate edge with screws, shroud highlight/shade + sheen, heatsink fin stack between the fans, 16-pin power plug with cable, PCB edge with SMD row, gold PCIe fingers with sheen; fans idle slowly, spin up at `spinAt` (blur disc + ghost blades when fast); `glowAt` lights a marigold light bar along the top
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  box(ctx, -300, -110, 40, 230, 6, C.stone, 6);                                   // bracket
  for (let i = 0; i < 3; i++) box(ctx, -293, -80 + i * 55, 26, 34, 4, C.ink, 0);    // ports
  box(ctx, -250, 84, 530, 22, 4, '#3F8F6B', 5);                                   // PCB edge under the shroud
  ctx.fillStyle = C.stone; for (let i = 0; i < 20; i++) ctx.fillRect(170 + (i % 5) * 20, 90, 10, 8);
  box(ctx, -248, -136, 530, 20, 6, C.ink, 0);                                     // backplate edge + screws
  ctx.fillStyle = C.stone; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-210 + i * 90, -126, 4, 0, 2 * Math.PI - 1e-4); ctx.fill(); }
  if (plug) { box(ctx, 196, -158, 64, 30, 5, C.ink, 0); ctx.fillStyle = C.stone; for (let i = 0; i < 6; i++) ctx.fillRect(202 + i * 9.4, -150, 5, 10); // 16-pin plug
    ctx.beginPath(); ctx.moveTo(228, -158); ctx.bezierCurveTo(228, -200, 300, -190, 330, -230); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke(); }
  const sh = () => rr(ctx, -260, -120, 560, 220, 24);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; sh(); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.restore();
  sh(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); rr(ctx, -12, -84, 44, 150, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.clip();      // fin stack window
  ctx.strokeStyle = C.stone; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(-12, -80 + i * 11); ctx.lineTo(32, -76 + i * 11); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = C.inkLine; ctx.lineWidth = 4; for (const [x0, x1] of [[-240, -220], [280, 260]]) { ctx.beginPath(); ctx.moveTo(x0, -80); ctx.lineTo(x1, -40); ctx.lineTo(x1, 40); ctx.lineTo(x0, 80); ctx.stroke(); } // shroud facets
  const s0 = spinAt === undefined ? t0 : spinAt, s = Math.max(0, lt - s0), idle = 0.6 * (lt - t0);
  const ang = spinAt === undefined ? 4 * (lt - t0) : idle + (s < 0.7 ? 14 * s * s / 1.4 : 14 * 0.35 + 14 * (s - 0.7)), fast = spinAt === undefined ? 0 : clamp(s / 0.7);
  for (const x of [-120, 150]) { ctx.save(); ctx.translate(x, -10);
    ctx.beginPath(); ctx.arc(0, 0, 86, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.inkLine; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.stone; ctx.stroke();
    if (fast > 0) { ctx.beginPath(); ctx.arc(0, 0, 78, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = `rgba(166,160,152,${(0.35 * fast).toFixed(3)})`; ctx.fill(); }
    const blades = (a, al) => { ctx.save(); ctx.rotate(a); ctx.globalAlpha = al; for (let b = 0; b < 9; b++) { ctx.rotate(2 * Math.PI / 9); ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(50, -18, 76, 6); ctx.lineWidth = 9; ctx.strokeStyle = C.stone; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore(); };
    if (fast > 0.3) { blades(ang - 0.12, 0.3 * fast); blades(ang - 0.06, 0.4 * fast); }
    blades(ang, 1 - 0.4 * fast);
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.inkSoft; ctx.fill();
    ctx.restore(); }
  K.hilite(ctx, sh, -260, -120, 560, 220, { top: 0.1, a: 0.14, shade: 0.12 });
  if (glowAt !== undefined && lt > glowAt) { const g = clamp((lt - glowAt) / 0.3);                           // light bar along the top edge
    ctx.save(); ctx.beginPath(); rr(ctx, -200, -116, 420, 12, 6); ctx.clip(); ctx.globalAlpha = g; ctx.fillStyle = C.mari; ctx.fillRect(-200, -116, 420, 12);
    const u = ((lt - glowAt) * 0.7) % 1, bx = lerp(-260, 280, u), gr = ctx.createLinearGradient(bx - 60, 0, bx + 60, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(-200, -116, 420, 12); ctx.restore(); }
  K.sheen(ctx, sh, -260, -120, 560, 220, lt, { every: 3.4, a: 0.22, phase: 0.9 - t0 });
  const pf = () => rr(ctx, -150, 100, 300, 26, 4);
  box(ctx, -150, 100, 300, 26, 4, C.mari, 5);                                     // PCIe fingers
  ctx.fillStyle = C.ink; for (let i = 0; i < 24; i++) if (i !== 5) ctx.fillRect(-142 + i * 12.2, 104, 3, 18);
  K.sheen(ctx, pf, -150, 100, 300, 26, lt, { every: 2.6, a: 0.55, phase: 0.2 - t0 });
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 20, 200); }
  ctx.restore();
}
function dualTileChip(ctx, lt, t0, { joinAt, linkAt, fillAt, labels = ['CPU', 'GPU'], cpu = 20 } = {}) { // one package, CPU tile (10 big + 10 small cores) + GPU tile (dense core field); tiles slide together at joinAt, bridge glows + packets both ways from linkAt
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const j = joinAt === undefined ? 1 : easeInOut(prog(lt, joinAt, joinAt + 0.45)), gap = lerp(170, 0, j);
  ctx.globalAlpha = clamp(j * 1.5);                                                                  // package substrate + pins
  for (let i = 0; i < 16; i++) { const x = -360 + 24 + i * 44.5; box(ctx, x, -230, 16, 26, 4, C.mari, 4); box(ctx, x, 204, 16, 26, 4, C.mari, 4); }
  box(ctx, -380, -206, 760, 412, 30, '#3F8F6B', 9);
  ctx.globalAlpha = 1;
  const tile = (cx, w, title, gpu) => { box(ctx, cx - w / 2, -160, w, 290, 18, C.inkSoft, 8);
    const x0 = cx - w / 2 + 20, y0 = -140, D = w - 40, H = 220;
    if (gpu) { const g = 16, c = D / g, r = 12, ch = H / r; for (let a = 0; a < g; a++) for (let b = 0; b < r; b++) {
        const d = Math.hypot(a - g / 2 + 0.5, b - r / 2 + 0.5) / 10, on = fillAt !== undefined && lt > fillAt + d * 0.5;
        ctx.fillStyle = on ? GREEN : C.inkLine; ctx.fillRect(x0 + a * c + 1.5, y0 + b * ch + 1.5, c - 3, ch - 3); } }
    else { for (let k = 0; k < cpu; k++) { const big = k < cpu / 2, i = k % 5, row = Math.floor(k / 5), on = fillAt !== undefined && lt > fillAt + k * 0.03;
        const cw = D / 5, rh = big ? 64 : 46, yy = big ? y0 + row * 66 : y0 + 132 + (row - 2) * 46;
        box(ctx, x0 + i * cw + 4, yy + 3, cw - 8, rh - 6, 5, on ? (big ? C.mari : '#FFD98A') : C.inkLine, 3); } }
    box(ctx, cx - 95, 136, 190, 62, 12, C.ink, 0); font(ctx, 54, 'head'); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(title, cx, 186); };
  tile(-185 - gap, 300, labels[0], false); tile(185 + gap, 300, labels[1], true);
  if (j > 0.98) { const on = linkAt !== undefined && lt > linkAt, g = on ? clamp((lt - linkAt) / 0.3) : 0;  // NVLink bridge
    box(ctx, -38, -60, 76, 90, 10, on ? C.mari : C.stone, 6);
    if (on) { ctx.save(); ctx.beginPath(); rr(ctx, -38, -60, 76, 90, 10); ctx.clip(); ctx.fillStyle = C.ink;
      for (let k = 0; k < 3; k++) { const ph = ((lt - linkAt) * 1.6 + k / 3) % 1;
        ctx.globalAlpha = g; ctx.fillRect(lerp(-50, 40, ph), -44, 12, 18); ctx.fillRect(lerp(40, -50, ph), 6, 12, 18); }
      ctx.restore(); ctx.globalAlpha = 1; } }
  ctx.restore();
}
function sharedPool(ctx, lt, t0, { level = 1, fillAt, label = '', split = false, mergeAt, pipe = '', pipeAt, names = ['CPU', 'GPU'] } = {}) { // one memory tank both tiles plug into; split = two small tanks that merge at mergeAt; optional narrow pipe (bandwidth) with flow dots
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const m = split ? (mergeAt === undefined ? 0 : easeInOut(prog(lt, mergeAt, mergeAt + 0.5))) : 1;
  const fl = fillAt === undefined ? level : level * easeOut(prog(lt, fillAt, fillAt + 0.8));
  const tank = (x, w, h, f) => { const y = 260 - h; box(ctx, x - w / 2, y, w, h, 26, C.paperSoft, 9);
    const lh = (h - 24) * f; if (lh > 1) { ctx.save(); ctx.beginPath(); rr(ctx, x - w / 2 + 12, y + 12, w - 24, h - 24, 18); ctx.clip();
      ctx.fillStyle = C.mari; ctx.beginPath(); const top = y + h - 12 - lh; ctx.moveTo(x - w / 2, top);
      for (let k = 0; k <= 20; k++) ctx.lineTo(x - w / 2 + k * w / 20, top + 5 * Math.sin(lt * 4 + k * 0.9)); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = C.paperLine; ctx.lineWidth = 4; for (let k = 1; k < 4; k++) { const yy = y + h * k / 4; ctx.beginPath(); ctx.moveTo(x + w / 2 - 50, yy); ctx.lineTo(x + w / 2 - 16, yy); ctx.stroke(); } };
  const chip = (x, name) => { box(ctx, x - 90, -300, 180, 110, 14, C.inkSoft, 8); font(ctx, 50, 'head'); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, x, -244); };
  const pw = pipe ? 26 : 44, xs = [-170, 170];
  for (const x of xs) { box(ctx, x - pw / 2, -190, pw, split && m < 1 ? 120 : 140, 6, C.stone, 6); }
  if (m < 1) { ctx.globalAlpha = 1 - m; for (const x of xs) tank(x, 280, 300, fl * 0.5); ctx.globalAlpha = 1; }
  if (m > 0) { ctx.globalAlpha = m; tank(0, lerp(500, 640, m), lerp(300, 410, m), fl); ctx.globalAlpha = 1; }
  for (let i = 0; i < 2; i++) chip(xs[i], names[i]);
  if (pipe && pipeAt !== undefined && lt > pipeAt) { const a = clamp((lt - pipeAt) / 0.3); ctx.globalAlpha = a; ctx.fillStyle = C.ink;   // flow dots squeezing through the narrow pipes
    for (const x of xs) for (let k = 0; k < 3; k++) { const ph = ((lt - pipeAt) * 0.9 + k / 3) % 1; ctx.beginPath(); ctx.arc(x, lerp(-60, -180, ph), 7, 0, 2 * Math.PI - 1e-4); ctx.fill(); }
    font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pipe, 0, -120); ctx.globalAlpha = 1; }
  if (label) { font(ctx, 64, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, 340); }
  ctx.restore();
}
Object.assign(K, { chipDie, ramStick, fan, miniPc, consoleTower, ssd, coreGrid, gpuCard, dualTileChip, sharedPool });
};
