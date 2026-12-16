// kit component group 'compute': flat 2-D PC parts (our own drawings), drawn around (0,0); render.js places them
// with x, y, s. chipDie (package + pins, die cells fill one by one; mode 'gpu' = dense green core field), ramStick
// (sticks drop in and stack), fan v2 (blades spin up, blur disc when fast), miniPc (generic unbranded mini PC box), consoleTower (generic
// unbranded games console; `dark` variant), dualTileChip (CPU + GPU tiles on one package, bridge packets), sharedPool
// (one memory tank both chips plug into; split → merge; narrow pipe = bandwidth).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, DRAW, stroked, spr, easeIn } = K;
const GREEN = '#76B900'; // NVIDIA green: only inside chipDie
const box = (ctx, x, y, w, h, r, fill, lw = 9) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); };
const enter = (ctx, lt, t0) => { const f = pop(lt, t0); ctx.scale(f || 0.001, f || 0.001); return f > 0; };
// chipDie v3 (2026-12-16, competitor "what's inside" / "split in half" outliers): `delidAt` = the heat spreader is a closed lid
// (engraved border, no cells) until delidAt, then springs up-right and tilts away with a drop shadow, showing the bare violet
// silicon die (lattice + the cells, solder-TIM specks); `crackAt` = a jagged crack draws across the package, then the two
// halves shift apart 16 px with ink shards (broken / "split in half" beats; only when the facts say it broke).
function chipDie(ctx, lt, t0, fillAt, { n = 20, cols = 5, mode = 'cpu', delidAt = null, crackAt = null } = {}) {
  ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
  const S = 360, cr = crackAt === null ? 0 : clamp((lt - crackAt) / 0.25), sep = crackAt === null ? 0 : easeOut(clamp((lt - crackAt - 0.22) / 0.35));
  const crack = [[-S / 2 - 34, -60], [-110, -38], [-70, -70], [-10, -18], [40, -42], [90, 14], [140, -6], [S / 2 + 34, 40]];
  const half = top => { ctx.beginPath(); crack.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); const y = top ? -S : S; ctx.lineTo(S / 2 + 50, y); ctx.lineTo(-S / 2 - 50, y); ctx.closePath(); };
  if (cr > 0) { for (const top of [true, false]) { ctx.save(); const d = (top ? -1 : 1) * 16 * sep; ctx.translate(-d * 0.4, d); ctx.rotate((top ? -1 : 1) * 0.02 * sep); half(top); ctx.clip();
      chipBody(ctx, lt, t0, fillAt, S, n, cols, mode, delidAt);
      ctx.save(); ctx.beginPath(); ctx.rect(-S / 2 - 50, -S, (S + 100) * cr, 2 * S); ctx.clip(); ctx.beginPath(); crack.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.lineJoin = 'miter'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); ctx.restore(); }
    if (sep > 0 && sep < 1) { ctx.fillStyle = C.ink; for (let k = 0; k < 6; k++) { const [x, y] = crack[1 + (k % 6)], dy = (k % 2 ? -1 : 1) * (30 + k * 14) * sep;
      ctx.globalAlpha = 1 - sep; ctx.beginPath(); ctx.moveTo(x, y + dy); ctx.lineTo(x + 16, y + dy + 5); ctx.lineTo(x + 5, y + dy + 17); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore(); return; }
  chipBody(ctx, lt, t0, fillAt, S, n, cols, mode, delidAt);
  ctx.restore();
}
function chipBody(ctx, lt, t0, fillAt, S, n, cols, mode, delidAt) {
  for (let i = 0; i < 9; i++) { const o = -S / 2 + 40 + i * (S - 80) / 8; // pins, four sides
    for (const [x, y, w, h] of [[o - 8, -S / 2 - 34, 16, 34], [o - 8, S / 2, 16, 34], [-S / 2 - 34, o - 8, 34, 16], [S / 2, o - 8, 34, 16]]) box(ctx, x, y, w, h, 4, C.mari, 5); }
  const pkg = () => rr(ctx, -S / 2, -S / 2, S, S, 28);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; pkg(); ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.restore(); pkg(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  for (const [x, y] of [[-S / 2 + 12, -S / 2 + 14], [S / 2 - 26, -S / 2 + 14], [-S / 2 + 12, S / 2 - 22], [S / 2 - 26, S / 2 - 22]]) { ctx.fillStyle = '#C9A15A'; ctx.fillRect(x, y, 14, 8); ctx.fillStyle = C.stone; ctx.fillRect(x + 3, y, 8, 8); } // SMD caps
  const ihs = () => rr(ctx, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, 14); box(ctx, -S / 2 + 36, -S / 2 + 36, S - 72, S - 72, 14, delidAt === null ? C.paperSoft : '#6E6A9E', 6);
  if (delidAt !== null) { ctx.save(); ihs(); ctx.clip(); ctx.strokeStyle = 'rgba(236,232,251,0.35)'; ctx.lineWidth = 2; for (let k = -S; k < S; k += 18) { ctx.beginPath(); ctx.moveTo(k, -S / 2); ctx.lineTo(k + S, S / 2); ctx.stroke(); } ctx.restore(); } // bare silicon lattice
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
  if (delidAt !== null) { const q = lt < delidAt ? 0 : spr(lt - delidAt, 11, 0.55), I = S - 72;      // the lid: closed, then lifts away up-right
    if (q > 0.02) { ctx.fillStyle = '#C9CDD3'; for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 30 + (k * 37) % 120; ctx.globalAlpha = 0.8 * clamp(q); ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 4 + (k % 3), 0, 2 * Math.PI - 1e-4); ctx.fill(); } ctx.globalAlpha = 1; } // solder-TIM specks
    ctx.save(); ctx.translate(150 * q, -250 * q); ctx.rotate(0.22 * q);
    if (q > 0.02) { ctx.save(); ctx.globalAlpha = 0.22 * clamp(q); ctx.fillStyle = C.ink; ctx.beginPath(); rr(ctx, -I / 2 + 14 * q, -I / 2 + 30 * q, I, I, 16); ctx.fill(); ctx.restore(); }
    const lid = () => rr(ctx, -I / 2, -I / 2, I, I, 16); box(ctx, -I / 2, -I / 2, I, I, 16, '#D9DCE1', 8);
    ctx.beginPath(); rr(ctx, -I / 2 + 22, -I / 2 + 22, I - 44, I - 44, 10); ctx.lineWidth = 3; ctx.strokeStyle = C.stone; ctx.stroke();               // engraved border
    ctx.fillStyle = C.stone; for (let k = 0; k < 3; k++) ctx.fillRect(-I / 2 + 46, -20 + k * 22, I - 92 - k * 40, 8);                               // engraved print lines (no text)
    ctx.beginPath(); ctx.moveTo(-I / 2 + 14, -I / 2 + 14); ctx.lineTo(-I / 2 + 40, -I / 2 + 14); ctx.lineTo(-I / 2 + 14, -I / 2 + 40); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    K.hilite(ctx, lid, -I / 2, -I / 2, I, I, { top: 0.2, a: 0.35, shade: 0.1 }); K.sheen(ctx, lid, -I / 2, -I / 2, I, I, lt, { every: 2.8, a: 0.45, phase: 0.6 - t0 });
    ctx.restore(); }
}
// ramStick v2 (sow049): `soldered: true` = a board section (~640×380 at s 1): APU package (left) + `chips` memory chips flat ON the
// board, each with silver solder blobs on its edges and traces to the APU, no gold contacts; chips light marigold one by one
// from `litAt` (every 0.09 s); `lockAt` = a padlock drops onto the chips and swings, then an empty dashed SO-DIMM slot outline
// (beside, at `slotSide` 'right'/'below') gets a red crossMark = no upgrade slot; `label` pill under it. Default = old sticks.
function ramStick(ctx, lt, t0, n = 4, { soldered = false, chips = 8, litAt = null, lockAt = null, slot = true, label = '' } = {}) {
  if (!soldered) return ramStickOld(ctx, lt, t0, n);
  if (lt < t0) return; const e = spr(lt - t0, 15, 0.6);
  ctx.save(); ctx.globalAlpha *= clamp((lt - t0) / 0.12); ctx.translate(0, lerp(120, 0, e));
  const bw = 640, bh = 380, x0 = -bw / 2, y0 = -bh / 2, brd = () => rr(ctx, x0, y0, bw, bh, 22);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; brd(); ctx.fillStyle = '#3F8F6B'; ctx.fill(); ctx.restore();
  ctx.save(); brd(); ctx.clip(); ctx.strokeStyle = 'rgba(255,214,120,0.32)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 18; i++) { const yy = y0 + 30 + i * 18; ctx.beginPath(); ctx.moveTo(x0 + 70, yy); ctx.lineTo(x0 + 200, yy); ctx.lineTo(x0 + 215, yy + (i % 2 ? 8 : -8)); ctx.lineTo(x0 + bw - 20, yy + (i % 2 ? 8 : -8)); ctx.stroke(); } // traces
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x0, y0, bw, bh * 0.4); ctx.restore();
  ctx.fillStyle = '#C9C3BC'; for (const [hx, hy] of [[x0 + 26, y0 + 26], [x0 + bw - 26, y0 + 26], [x0 + 26, y0 + bh - 26], [x0 + bw - 26, y0 + bh - 26]]) { ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); } // mount holes
  // APU package
  box(ctx, x0 + 46, -95, 190, 190, 14, '#2E7A5A', 6); box(ctx, x0 + 76, -65, 130, 130, 10, '#BFC3C9', 5);
  K.hilite(ctx, () => rr(ctx, x0 + 76, -65, 130, 130, 10), x0 + 76, -65, 130, 130, { a: 0.3 });
  font(ctx, 34, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('APU', x0 + 141, 2);
  // memory chips: 2 rows of chips/2, flat on the board, solder blobs on the long edges
  const per = Math.ceil(chips / 2), cw = 76, ch = 96, gx = 14, cx0 = x0 + 280;
  for (let i = 0; i < chips; i++) { const r = Math.floor(i / per), c = i % per, x = cx0 + c * (cw + gx), y = r ? 22 : -22 - ch;
    const on = litAt !== null && lt >= litAt + i * 0.09, g = on ? clamp((lt - litAt - i * 0.09) / 0.15) : 0;
    ctx.fillStyle = '#D7D9DD'; for (let j = 0; j < 6; j++) { const yy = y + 10 + j * 15; ctx.beginPath(); ctx.arc(x - 3, yy, 4.2, 0, 2 * Math.PI - 1e-4); ctx.arc(x + cw + 3, yy, 4.2, 0, 2 * Math.PI - 1e-4); ctx.fill(); } // solder
    ctx.save(); if (g > 0) { ctx.shadowColor = C.mari; ctx.shadowBlur = 22 * g; }
    box(ctx, x, y, cw, ch, 6, g > 0 ? `rgb(${Math.round(lerp(47, 255, g))},${Math.round(lerp(44, 178, g))},${Math.round(lerp(42, 36, g))})` : C.inkSoft, 4); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 6, y + 6, cw - 12, ch * 0.22); ctx.beginPath(); ctx.arc(x + 12, y + ch - 12, 4, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); // pin-1 dot
    if (g > 0 && lt - litAt - i * 0.09 < 0.3) { ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); K.burst(ctx, lt, litAt + i * 0.09, { n: 6, r0: 20, r1: 80, size: 5, col: C.mari, seed: i }); ctx.restore(); } }
  brd(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); K.sheen(ctx, brd, x0, y0, bw, bh, lt, { every: 3.4, a: 0.22, phase: 0.8 - t0 });
  if (lockAt !== null && lt >= lockAt) { const le = spr(lt - lockAt, 13, 0.45), sw = 0.25 * Math.exp(-(lt - lockAt) * 4) * Math.sin((lt - lockAt) * 14);
    ctx.save(); ctx.translate(cx0 + (per * (cw + gx) - gx) / 2, lerp(-300, 0, clamp(le)) + 10); ctx.rotate(sw); ctx.globalAlpha *= clamp(le * 3); ctx.shadowColor = 'rgba(21,19,18,0.3)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; K.padlock(ctx, 1.25); ctx.restore();
    if (lt - lockAt < 0.4) { ctx.save(); ctx.translate(cx0 + (per * (cw + gx) - gx) / 2, 10); K.burst(ctx, lt, lockAt + 0.12, { n: 10, r0: 70, r1: 220, size: 8, col: C.ink, seed: 7 }); ctx.restore(); }
    if (slot) { const st = lockAt + 0.35; if (lt >= st) { const se = spr(lt - st, 15, 0.6), sy = bh / 2 + 70; ctx.save(); ctx.globalAlpha *= clamp((lt - st) / 0.15); ctx.translate(0, sy + (1 - se) * 30);
      ctx.setLineDash([16, 12]); rr(ctx, -240, -26, 480, 52, 10); ctx.lineWidth = 6; ctx.strokeStyle = C.stone; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(140,132,124,0.35)'; for (let i = 0; i < 24; i++) if (i !== 9) ctx.fillRect(-218 + i * 18, -10, 9, 20); // empty slot pins
      ctx.restore();
      ctx.save(); ctx.translate(0, sy); ctx.scale(0.5, 0.5); K.crossMark(ctx, lt, st + 0.25); ctx.restore(); } } }
  if (label) tagPill(ctx, label, 0, bh / 2 + (lockAt !== null && slot ? 190 : 80), 54, lt, (lockAt ?? litAt ?? t0) + 0.2);
  ctx.restore();
}
function ramStickOld(ctx, lt, t0, n = 4) { // sticks drop in one by one and stack; v2: spring drop with bounce, gold traces, SMD row, chip highlights, notch gap, sheen per stick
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
const tagPill = (ctx, text, x, y, px, lt, t0) => { if (!text || lt < t0) return; const e = spr(lt - t0, 16, 0.55); font(ctx, px, 'head'); const w = ctx.measureText(text).width + px * 1.1, h = px * 1.5;
  ctx.save(); ctx.globalAlpha *= clamp(e * 1.6); ctx.translate(x, y + (1 - e) * 18); ctx.scale(lerp(0.7, 1, e), lerp(0.7, 1, e)); K.pill2(ctx, -w / 2, -h / 2, w, h, C.ink, { lt, t0 });
  font(ctx, px, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); };
const SKY = '#7CC4FF';
function slimBox(ctx, lt, { led = 0, ledCol = SKY, glow = 0, seed = 0 } = {}) { // v2 low-profile mini PC, 3/4 front view: (0,0) = front-face centre, front 520×144, top face 64 px deep
  const w = 520, h = 144, dx = 58, dy = -58, x0 = -w / 2, y0 = -h / 2;
  const top = () => { ctx.beginPath(); ctx.moveTo(x0 + 10, y0); ctx.lineTo(x0 + dx + 10, y0 + dy); ctx.lineTo(x0 + w + dx - 10, y0 + dy); ctx.lineTo(x0 + w - 10, y0); ctx.closePath(); };
  top(); ctx.fillStyle = '#5E5E66'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.save(); top(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x0, y0 + dy, w + dx, -dy * 0.45); ctx.restore(); // brushed top highlight
  ctx.beginPath(); ctx.moveTo(x0 + w - 10, y0); ctx.lineTo(x0 + w + dx - 10, y0 + dy); ctx.lineTo(x0 + w + dx - 10, y0 + dy + h - 14); ctx.lineTo(x0 + w - 10, y0 + h); ctx.closePath(); ctx.fillStyle = '#34343A'; ctx.fill(); ctx.stroke(); // side
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(x0 + w + 6 + i * 9 + j * 3, y0 + 18 + j * 30 - i * 9 + 30, 2.6, 0, 2 * Math.PI - 1e-4); ctx.fill(); } // side perforation
  const front = () => rr(ctx, x0, y0, w, h, 18);
  front(); ctx.fillStyle = '#46464D'; ctx.fill(); K.hilite(ctx, front, x0, y0, w, h, { top: 0.3, a: 0.14, shade: 0.16 });
  for (let i = 0; i < 4; i++) { const sy = y0 + 22 + i * 24; rr(ctx, x0 + 26, sy, w * 0.78, 13, 6.5); ctx.fillStyle = '#1E1E22'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(x0 + 32, sy + 11, w * 0.78 - 12, 2); } // grille slats
  ctx.fillStyle = '#1E1E22'; rr(ctx, x0 + w - 78, y0 + 96, 18, 9, 3); ctx.fill(); rr(ctx, x0 + w - 54, y0 + 96, 18, 9, 3); ctx.fill(); // front ports
  ctx.beginPath(); ctx.arc(x0 + w - 24, y0 + 100, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = led > 0.5 ? ledCol : '#2A2A2F'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.ink; ctx.stroke(); // power button
  const ly = y0 + h - 18; rr(ctx, x0 + 26, ly, w * 0.78, 6, 3); ctx.fillStyle = '#26262B'; ctx.fill(); // LED strip
  if (led > 0) { const lw = w * 0.78 * clamp(led); ctx.save(); ctx.shadowColor = ledCol; ctx.shadowBlur = 18 + 14 * glow; rr(ctx, x0 + 26, ly, lw, 6, 3); ctx.fillStyle = ledCol; ctx.fill(); ctx.restore(); }
  front(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, front, x0, y0, w, h, lt, { every: 3.2, a: 0.22, phase: 0.6 + seed });
}
// miniPc v2 (sow049): default = old generic box; `slim` = low-profile box (front 520×144, grille slats, LED strip that lights at
// `ledAt` marigold → sky); `stack` n = n slim boxes drop one by one (`every` s) and stack with a squash on landing; `clusterAt` =
// glowing cables draw down the right side between them and a pulse runs through all n (their LEDs flash as it passes); `label` pill under it.
function miniPc(ctx, lt, t0, { slim = false, stack = 0, ledAt = null, clusterAt = null, every = 0.24, label = '' } = {}) {
  if (!slim && !stack) { ctx.save(); if (!enter(ctx, lt, t0)) { ctx.restore(); return; }
    ctx.beginPath(); ctx.moveTo(-200, -70); ctx.lineTo(-150, -130); ctx.lineTo(250, -130); ctx.lineTo(200, -70); ctx.closePath(); ctx.fillStyle = '#D9D4CE'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(200, -70); ctx.lineTo(250, -130); ctx.lineTo(250, 30); ctx.lineTo(200, 90); ctx.closePath(); ctx.fillStyle = C.stone; ctx.fill(); ctx.stroke();
    box(ctx, -200, -70, 400, 160, 10, '#C9C3BC', 8);
    ctx.fillStyle = C.stone; for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) ctx.fillRect(-176 + i * 22, -44 + j * 26, 10, 10);
    ctx.beginPath(); ctx.arc(160, 10, 16, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore(); return; }
  if (lt < t0) return;
  const n = Math.max(1, stack || 1), pitch = 150, base = (n - 1) * pitch / 2; // (0,0) = centre of the stack's fronts
  const ledT = k => { const a = ledAt === null ? null : ledAt + k * 0.08; return a === null || lt < a ? 0 : clamp((lt - a) / 0.35); };
  const pulseY = clusterAt === null || lt < clusterAt + 0.5 ? null : ((lt - clusterAt - 0.5) % 1.1) / 1.1; // 0 top → 1 bottom
  ctx.save(); ctx.globalAlpha *= 0.2; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(28, base + 86, 330, 16, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore(); // contact shadow
  for (let k = 0; k < n; k++) { const tk = t0 + k * every; if (lt < tk) continue; const yk = base - k * pitch; // k = 0 bottom box, drawn first
    const f = clamp((lt - tk) / 0.28), fall = easeIn(f), land = lt - tk - 0.28, sq = land > 0 ? 0.07 * Math.exp(-land * 12) * Math.cos(land * 30) : 0;
    ctx.save(); ctx.globalAlpha *= clamp(f * 3); ctx.translate(0, lerp(yk - 260, yk, fall) + 72); ctx.scale(1 + sq, 1 - sq); ctx.translate(0, -72);
    const lit = pulseY !== null && Math.abs(pulseY - (n - 1 - k + 0.5) / n) < 0.5 / n;
    const lc = ledAt === null ? SKY : (ltk => ltk < 0.5 ? C.mari : SKY)(lt - (ledAt + k * 0.08));
    slimBox(ctx, lt, { led: Math.max(ledT(k), lit ? 1 : 0), ledCol: lit ? C.mari : lc, glow: lit ? 1 : 0, seed: k * 0.37 });
    ctx.restore();
    if (land > 0 && land < 0.3) { ctx.save(); ctx.translate(0, yk + 72); K.burst(ctx, lt, tk + 0.28, { n: 8, r0: 40, r1: 300, size: 7, col: C.stone, seed: k + 3 }); ctx.restore(); } }
  if (clusterAt !== null && lt >= clusterAt && n > 1) { // cables down the right side, box k → k+1, then the pulse
    const p = clamp((lt - clusterAt) / 0.45);
    for (let k = 0; k < n - 1; k++) { const ya = base - k * pitch + 20, yb = ya - pitch, xr = 318, seg = clamp(p * (n - 1) - k); if (seg <= 0) continue;
      const path = () => { ctx.beginPath(); ctx.moveTo(xr - 8, ya); ctx.bezierCurveTo(xr + 80, ya - 10, xr + 80, yb + 10, xr - 8, yb); };
      ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([400 * seg, 400]); path(); ctx.lineWidth = 15; ctx.strokeStyle = C.ink; ctx.stroke(); path(); ctx.lineWidth = 7; ctx.strokeStyle = C.mari; ctx.shadowColor = C.mari; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
      ctx.fillStyle = C.ink; for (const yy of [ya, yb]) { rr(ctx, xr - 18, yy - 9, 22, 18, 4); ctx.fill(); } }
    if (pulseY !== null) { const yy = base + 20 - pulseY * (n - 1) * pitch; ctx.save(); ctx.shadowColor = C.mari; ctx.shadowBlur = 26; ctx.beginPath(); ctx.arc(318 + 60 * Math.sin(Math.PI * ((pulseY * (n - 1)) % 1)), yy, 13, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); } }
  if (label) tagPill(ctx, label, 0, base + 160, 56, lt, (clusterAt ?? (t0 + n * every)) + 0.15);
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
// ssd v3 (2026-12-16, competitor "what's inside a cheap 16TB SSD" outlier): `peelAt` = a white label sticker (print bars, marigold
// stripe, no text) covers the chips, then peels right → left with a curled back flap and flies off; `fakeAt` = both NAND
// footprints empty into dashed outlines and ONE tiny chip springs into the first (fake-capacity beats; only when sourced).
function ssd(ctx, lt, t0, { hotAt, label = '', peelAt, fakeAt } = {}) { // M.2 2280 SSD v2 (2026-12-09): spring slide-in with contact shadow, controller (pin-1 dot) + DRAM + 2 flash chips with highlights, SMD rows, copper traces, gold edge pins with key notch + sheen, screw half-moon; `hotAt` = chips glow ember and heat waves rise (throttling)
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
  const fk = fakeAt === undefined ? 0 : clamp((lt - fakeAt) / 0.3);
  if (fk < 1) { ctx.save(); ctx.globalAlpha *= 1 - fk; chip(-28, 150, 76); chip(136, 150, 76); ctx.restore(); }               // NAND
  if (fk > 0) { ctx.save(); ctx.setLineDash([12, 9]); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; for (const x of [-28, 136]) { ctx.beginPath(); rr(ctx, x, -38, 150, 76, 6); ctx.globalAlpha = fk; ctx.stroke(); } ctx.restore();
    const e = spr(lt - fakeAt - 0.25, 16, 0.5); if (e > 0) { ctx.save(); ctx.translate(47, 0); ctx.scale(e, e); box(ctx, -22, -16, 44, 32, 4, C.inkSoft, 4); ctx.strokeStyle = C.ember; ctx.lineWidth = 3; ctx.beginPath(); rr(ctx, -27, -21, 54, 42, 6); ctx.stroke(); ctx.restore(); } }
  ctx.fillStyle = C.stone; for (let i = 0; i < 9; i++) { ctx.fillRect(-106 + i * 8, 30, 5, 6); ctx.fillRect(-106 + i * 8, -46, 5, 6); } // SMD rows
  ctx.fillStyle = C.mari; for (let i = 0; i < 14; i++) if (i !== 4) ctx.fillRect(-296, -52 + i * 7.6, 22, 4.5);
  K.sheen(ctx, () => { ctx.beginPath(); ctx.rect(-298, -54, 26, 108); }, -298, -54, 26, 108, lt, { every: 2.4, a: 0.6, phase: 0.3 - t0 });
  ctx.beginPath(); ctx.arc(300, 0, 22, Math.PI / 2, Math.PI * 1.5); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, pcb, -300, -60, 600, 120, lt, { every: 3.3, a: 0.25, phase: 1.4 - t0 });
  if (peelAt !== undefined) { const q = easeInOut(clamp((lt - peelAt) / 0.7)), off = clamp((lt - peelAt - 0.7) / 0.3), x0 = -236, x1 = lerp(282, x0, q);
    if (off < 1 && x1 > x0 + 2) { ctx.save(); ctx.globalAlpha *= 1 - off;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, -54, x1 - x0, 108); ctx.clip(); box(ctx, x0, -54, 518, 108, 8, '#F4F1EA', 5);       // sticker
      ctx.fillStyle = C.mari; ctx.fillRect(x0 + 4, -50, 30, 100); ctx.fillStyle = C.stone; for (let k = 0; k < 4; k++) ctx.fillRect(x0 + 56, -32 + k * 20, 300 - k * 60, 8);
      ctx.fillStyle = C.ink; ctx.fillRect(x0 + 400, -32, 80, 64); ctx.fillStyle = '#F4F1EA'; for (let k = 0; k < 6; k++) ctx.fillRect(x0 + 406 + k * 12, -26, 5, 52);   // barcode
      ctx.restore();
      if (q > 0 && q < 1) { const fw = 70 * Math.sin(Math.PI * clamp(q * 1.4)); ctx.beginPath(); ctx.moveTo(x1, -54); ctx.quadraticCurveTo(x1 + fw * 0.7, -70, x1 + fw, -40); ctx.lineTo(x1 + fw, 66); ctx.quadraticCurveTo(x1 + fw * 0.7, 70, x1, 54); ctx.closePath();
        ctx.fillStyle = C.paperLine; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); }                         // curled back flap
      ctx.restore(); } }
  if (heat > 0) { ctx.strokeStyle = C.ember; ctx.lineWidth = 6; ctx.lineCap = 'round';                                   // heat waves rise off the chips
    for (let k = 0; k < 4; k++) { const ph = ((lt - hotAt) * 0.8 + k / 4) % 1, x = -170 + k * 110; ctx.globalAlpha = heat * (1 - ph);
      ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = -70 - ph * 90 - j * 6; const xx = x + 10 * Math.sin(j * 0.9 + lt * 6); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.globalAlpha = 1; }
  if (label) { font(ctx, 60, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, 160); }
  ctx.restore();
}
function coreGrid(ctx, lt, t0, fillAt, { cols = 40, rows = 24, w = 520, h = 320, col = C.mari, keep = 0, offAt = null } = {}) { // tiny core cells sweep-fill left→right from fillAt; v2 (sow049): big cells (≤ 8 cols) get a bevel, highlight + burst when lit; `keep` k + `offAt` = from offAt every cell after the first k (row-major) switches off and greys, dashed (e.g. "8 of 16 cores")
  if (lt < t0) return; const a = clamp((lt - t0) / 0.2), cw = w / cols, ch = h / rows, big = cols <= 8;
  ctx.save(); ctx.globalAlpha = a; box(ctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 14, C.inkSoft, 7);
  for (let i = 0; i < cols; i++) { const tOn = fillAt + (i / cols) * 0.8 + ((i * 7919) % 13) * 0.004, on = lt > tOn;
    for (let j = 0; j < rows; j++) { const idx = j * cols + i, off = keep && offAt !== null && lt > offAt + (idx - keep) * 0.04 && idx >= keep;
      const x = -w / 2 + i * cw + (big ? 5 : 1), y = -h / 2 + j * ch + (big ? 5 : 1), cw2 = cw - (big ? 10 : 2), ch2 = ch - (big ? 10 : 2);
      if (!big) { ctx.fillStyle = on && !off ? ((i + j * 3) % 11 ? col : C.paper) : C.inkLine; ctx.fillRect(x, y, cw2, ch2); continue; }
      rr(ctx, x, y, cw2, ch2, 8); ctx.fillStyle = off ? '#5A544F' : on ? col : C.inkLine; ctx.fill();
      if (on && !off) { ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(x + 6, y + 5, cw2 - 12, ch2 * 0.22); ctx.fillStyle = 'rgba(21,19,18,0.16)'; ctx.fillRect(x + 4, y + ch2 * 0.8, cw2 - 8, ch2 * 0.14);
        if (lt - tOn < 0.3) { ctx.save(); ctx.translate(x + cw2 / 2, y + ch2 / 2); K.burst(ctx, lt, tOn, { n: 5, r0: 10, r1: cw * 0.7, size: 5, col: '#FFFFFF', seed: idx }); ctx.restore(); } }
      if (off) { ctx.save(); ctx.setLineDash([8, 7]); rr(ctx, x + 4, y + 4, cw2 - 8, ch2 - 8, 6); ctx.lineWidth = 3; ctx.strokeStyle = C.stone; ctx.stroke(); ctx.restore(); } } }
  ctx.restore();
}
// gpuCard v3 (2026-12-16): `xrayAt` = shroud + fans fade to ghosts and the inside shows: green PCB, silver GPU die, 8 VRAM chips,
// 4 copper heat pipes that light up one by one (what's-inside beats); `sagAt` = the card droops ~4.5° from its bracket with a
// spring wobble while a dashed marigold level line stays where it was (GPU-sag beats).
function gpuCard(ctx, lt, t0, { label = '', spinAt, glowAt, plug = true, xrayAt, sagAt } = {}) { // v2 (2026-12-09): drop shadow, backplate edge with screws, shroud highlight/shade + sheen, heatsink fin stack between the fans, 16-pin power plug with cable, PCB edge with SMD row, gold PCIe fingers with sheen; fans idle slowly, spin up at `spinAt` (blur disc + ghost blades when fast); `glowAt` lights a marigold light bar along the top
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const xr = xrayAt === undefined ? 0 : easeInOut(clamp((lt - xrayAt) / 0.5)), sag = sagAt === undefined ? 0 : spr(lt - sagAt, 7, 0.3);
  if (sagAt !== undefined && lt > sagAt) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = C.mari; ctx.globalAlpha = clamp((lt - sagAt) / 0.3);
    ctx.beginPath(); ctx.moveTo(-260, 112); ctx.lineTo(310, 112); ctx.stroke(); ctx.restore(); }                    // where the card should sit
  ctx.translate(-280, -110); ctx.rotate(0.08 * sag); ctx.translate(280, 110);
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
  if (xr > 0) { ctx.save(); ctx.globalAlpha *= xr; sh(); ctx.clip();                  // x-ray: the inside under the shroud
    ctx.fillStyle = '#3F8F6B'; ctx.fillRect(-260, -120, 560, 220); ctx.strokeStyle = 'rgba(255,214,120,0.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-240, -100 + k * 22); ctx.lineTo(280, -96 + k * 22); ctx.stroke(); }
    for (const [x, y] of [[-70, -86], [-10, -86], [50, -86], [110, -86], [-70, 40], [-10, 40], [50, 40], [110, 40]]) box(ctx, x, y, 44, 38, 4, C.inkSoft, 3); // VRAM
    box(ctx, -30, -40, 120, 74, 8, '#C9CDD3', 5); ctx.fillStyle = '#6E6A9E'; ctx.fillRect(-6, -24, 72, 42);                                         // GPU die
    for (let k = 0; k < 4; k++) { const y = -70 + k * 40, on = lt > xrayAt + 0.35 + k * 0.12;                                                       // heat pipes
      ctx.beginPath(); ctx.moveTo(-230, y + 10); ctx.quadraticCurveTo(-230, y, -200, y); ctx.lineTo(250, y); ctx.quadraticCurveTo(272, y, 272, y + 14);
      ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = on ? C.mari : '#B87333'; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(-200, y - 2); ctx.lineTo(250, y - 2); ctx.stroke(); }
    ctx.restore(); }
  sh(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const ghost = 1 - 0.75 * xr; ctx.save(); ctx.globalAlpha *= ghost;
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
  ctx.restore();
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
Object.assign(K, { chipDie, ramStick, fan, miniPc, slimBox, consoleTower, ssd, coreGrid, gpuCard, dualTileChip, sharedPool });
};
