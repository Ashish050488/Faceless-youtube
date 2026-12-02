// kit component group 'space': satellites, orbital compute, space cooling (our own flat drawings, no brand logos), drawn
// around (0,0); render.js places them with x, y, s.
//   satelliteOrbit — generic satellite (foil body, dish, 2 solar wings) on a dashed orbit arc, optional globe cap below
//   serverRack     — data-centre rack of compute trays; shrinks into a compact unit (ghost outline of the old size);
//                    optional front cables that fall away + a circuit-board midplane that slides in
//   radiatorUnfold — compute module + liquid loop to radiator panels that unfold like a fan; heat waves radiate out
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, sheen, hilite } = K;
const FOIL = '#FFB224', FOIL_LO = '#E08E0B', CELL = '#2C5AA0', CELL_LN = '#8FB4E8', RACK = '#2E2A27', TRAY = '#3D3835', LED = '#3FD07A', PCB = '#2F6B4A', GOLD = '#D9A93B';
const box = (ctx, x, y, w, h, r, fill, lw = 7) => { ctx.beginPath(); rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); } };
const backOut = t => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = i => { const x = Math.sin(i * 77.3 + 11.1) * 43758.5453; return x - Math.floor(x); };
function text(ctx, s, x, y, px, col) { font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }

// ---------- satelliteOrbit ----------
// opts: deployAt (wings unfold over 0.6 s; null = open), orbit (dashed arc through the satellite + travelling dots),
// globe (blue cap below, city-light dots), sunAt (wings glint, energy dots run into the body), chip (GPU chip on the body),
// parked (wings folded, on a ground pad: "not launched"), label (under it), dark (label in paper colour)
function wing(ctx, side, open, lt, sun) {
  const x0 = side * 92, segs = 3, sw = 78, sh = 128; // 3 hinged segments per wing
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(side * 74, 0); ctx.lineTo(x0, 0); ctx.stroke(); // strut
  for (let i = 0; i < segs; i++) { const u = clamp(open * segs - i); if (u <= 0) break; const w = sw * u, x = side > 0 ? x0 + i * sw : x0 - i * sw - w;
    ctx.save(); ctx.beginPath(); rr(ctx, x, -sh / 2, w, sh, 6); ctx.fillStyle = CELL; ctx.fill(); ctx.clip();
    ctx.strokeStyle = CELL_LN; ctx.lineWidth = 2.5; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, -sh / 2 + k * sh / 3); ctx.lineTo(x + w, -sh / 2 + k * sh / 3); ctx.stroke(); }
    for (let k = 1; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x + w * k / 2, -sh / 2); ctx.lineTo(x + w * k / 2, sh / 2); ctx.stroke(); }
    if (sun > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * sun * (0.6 + 0.4 * Math.sin(lt * 5 + i))})`; ctx.fillRect(x, -sh / 2, w, sh); }
    ctx.restore(); ctx.beginPath(); rr(ctx, x, -sh / 2, w, sh, 6); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
  if (open >= 1) sheen(ctx, () => { ctx.beginPath(); ctx.rect(side > 0 ? x0 : x0 - segs * sw, -sh / 2, segs * sw, sh); }, side > 0 ? x0 : x0 - segs * sw, -sh / 2, segs * sw, sh, lt, { every: 3.1, phase: side > 0 ? 0 : 0.4 });
  return x0 + side * segs * sw;
}
function satelliteOrbit(ctx, lt, t0, { deployAt = null, orbit = true, globe = false, sunAt = null, chip = false, parked = false, label = '', dark = false } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  if (globe) { ctx.save(); ctx.beginPath(); ctx.rect(-540, 150, 1080, 420); ctx.clip();
    ctx.beginPath(); ctx.arc(0, 720, 500, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(143,196,255,0.35)'; ctx.fill();        // atmosphere glow
    ctx.beginPath(); ctx.arc(0, 720, 470, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#2F6DB5'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = '#3F8F5A'; for (const [x, y, r] of [[-180, 330, 90], [-60, 300, 60], [150, 360, 110], [60, 420, 70]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0.3, 0, 2 * Math.PI - 1e-4); ctx.fill(); }
    for (let i = 0; i < 26; i++) { const x = -300 + rnd(i) * 600, y = 290 + rnd(i + 40) * 250; ctx.fillStyle = `rgba(255,214,120,${0.55 + 0.4 * Math.sin(lt * 3 + i)})`; ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * Math.PI - 1e-4); ctx.fill(); }
    ctx.restore(); }
  if (orbit && !parked) { ctx.save(); ctx.setLineDash([22, 18]); ctx.lineDashOffset = -lt * 60; ctx.lineWidth = 6; ctx.strokeStyle = FOIL; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 300, 470, 300, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 3; i++) { const a = Math.PI * (1.06 + 0.88 * ((lt * 0.12 + i / 3) % 1)); ctx.beginPath(); ctx.arc(470 * Math.cos(a), 300 + 300 * Math.sin(a), 8, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFF3D6'; ctx.fill(); } }
  if (parked) { box(ctx, -330, 150, 660, 26, 10, C.stone, 6); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-50, 100); ctx.lineTo(-70, 150); ctx.moveTo(50, 100); ctx.lineTo(70, 150); ctx.stroke(); }
  const bob = parked ? 0 : 6 * Math.sin(lt * 1.6); ctx.translate(0, bob); ctx.rotate(parked ? 0 : 0.03 * Math.sin(lt * 1.1));
  const open = parked ? 0 : deployAt === null ? 1 : backOut(prog(lt, deployAt, deployAt + 0.6));
  const sun = sunAt === null ? 0 : clamp((lt - sunAt) / 0.4);
  const xr = wing(ctx, 1, open, lt, sun), xl = wing(ctx, -1, open, lt, sun);
  if (parked) { box(ctx, 74, -70, 20, 140, 4, CELL, 5); box(ctx, -94, -70, 20, 140, 4, CELL, 5); }          // folded wing stacks
  // dish antenna
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(0, -128); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -142, 52, 20, 0, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -150, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.ink; ctx.fill();
  // body: gold foil box with crinkle lines + thruster
  box(ctx, -26, 96, 52, 30, 6, C.stone, 6);
  const body = () => { ctx.beginPath(); rr(ctx, -76, -100, 152, 200, 14); };
  body(); ctx.fillStyle = FOIL; ctx.fill(); ctx.save(); body(); ctx.clip();
  ctx.strokeStyle = FOIL_LO; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-76, -90 + i * 30 + 10 * rnd(i)); ctx.lineTo(-20 + 30 * rnd(i + 3), -80 + i * 30); ctx.lineTo(76, -96 + i * 30 + 14 * rnd(i + 9)); ctx.stroke(); }
  ctx.restore(); hilite(ctx, body, -76, -100, 152, 200); body(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  sheen(ctx, body, -76, -100, 152, 200, lt, { every: 2.9, phase: 1.1 });
  if (chip) { box(ctx, -40, -40, 80, 80, 8, C.inkSoft, 6); ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28, -26 + i * 17); ctx.lineTo(28, -26 + i * 17); ctx.stroke(); }
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { ctx.fillStyle = C.ink; ctx.fillRect(-32 + i * 15, s > 0 ? 40 : -48, 6, 8); } }
  // sunlight: energy dots run from the wing tips into the body
  if (sun > 0) for (let i = 0; i < 8; i++) { const ph = (lt * 0.9 + i / 8) % 1, side = i % 2 ? 1 : -1, x = side * lerp(Math.abs(side > 0 ? xr : xl), 80, ph);
    ctx.beginPath(); ctx.arc(x, (i % 4 < 2 ? -1 : 1) * 30, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = `rgba(255,178,36,${sun})`; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
  if (label) text(ctx, label, 0, (parked ? 270 : globe ? 640 : 260) * f, 60, dark ? C.paper : C.ink);
}

// ---------- serverRack ----------
// opts: h (rack height, 860), w (340), trays (9), shrinkAt + shrinkTo (0.333): a compact copy flies right and settles at
// shrinkTo × h next to a dashed ghost of the full size; gap (x distance between the two, 420); labels [left, right];
// cables (front cables) + cutAt (they snap, fall and fade); midplaneAt (green circuit board slides down the side); dark
function rackBody(ctx, cx, bot, w, h, trays, lt, seed) {
  const x = cx - w / 2, y = bot - h, frame = () => { ctx.beginPath(); rr(ctx, x, y, w, h, 14); };
  frame(); ctx.fillStyle = RACK; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const pad = Math.max(10, w * 0.05), th = (h - 2 * pad - 30) / trays;
  box(ctx, x + pad, y + pad, w - 2 * pad, 22, 5, '#55504B', 4);                                         // top header + display
  ctx.fillStyle = '#9BE7FF'; ctx.fillRect(x + w / 2 - 40, y + pad + 6, 80, 10);
  for (let i = 0; i < trays; i++) { const ty = y + pad + 30 + i * th;
    box(ctx, x + pad, ty + 3, w - 2 * pad, th - 6, 4, TRAY, 4);
    ctx.fillStyle = '#26221F'; for (let k = 0; k < 6; k++) ctx.fillRect(x + pad + w * 0.22 + k * w * 0.08, ty + th * 0.3, w * 0.05, th * 0.4); // vents
    ctx.fillStyle = FOIL; ctx.fillRect(x + pad + 8, ty + th * 0.25, 7, th * 0.5); ctx.fillRect(x + w - pad - 15, ty + th * 0.25, 7, th * 0.5); // handles
    const on = Math.sin(lt * 6 + i * 1.7 + seed) > -0.3; ctx.fillStyle = on ? LED : '#2A5A3C'; ctx.beginPath(); ctx.arc(x + w - pad - 32, ty + th / 2, Math.min(6, th * 0.18), 0, 2 * Math.PI - 1e-4); ctx.fill(); }
  hilite(ctx, frame, x, y, w, h, { a: 0.12 }); sheen(ctx, frame, x, y, w, h, lt, { every: 3.3, a: 0.25, phase: seed });
  return { x, y, pad, th };
}
function serverRack(ctx, lt, t0, { h = 860, w = 340, trays = 9, shrinkAt = null, shrinkTo = 1 / 3, gap = 420, labels = [], cables = false, cutAt = null, midplaneAt = null, dark = false } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const two = shrinkAt !== null, lx = two ? -gap / 2 : 0, rx = gap / 2, bot = h / 2, lc = dark ? C.paper : C.ink;
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(lx, bot + 14, w * 0.62, 18, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore();
  const r = rackBody(ctx, lx, bot, w, h, trays, lt, 0);
  // midplane: green PCB with gold traces slides down along the rack's right side
  if (midplaneAt !== null && lt >= midplaneAt) { const u = easeOut(prog(lt, midplaneAt, midplaneAt + 0.5)), mx = lx + w / 2 + 14, my = bot - h + (1 - u) * -120;
    ctx.save(); ctx.globalAlpha = u; box(ctx, mx, my, 44, h, 8, PCB, 6); ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    for (let i = 0; i < trays; i++) { const y = my + r.pad + 30 + (i + 0.5) * r.th; ctx.beginPath(); ctx.moveTo(mx + 6, y); ctx.lineTo(mx + 38, y); ctx.stroke(); ctx.fillStyle = GOLD; ctx.fillRect(mx + 16, y - 6, 12, 12); }
    ctx.restore(); }
  // front cables: loops between trays; at cutAt they drop with gravity, spin and fade
  if (cables) { const fall = cutAt === null ? 0 : Math.max(0, lt - cutAt), cols = [C.ember, '#4A90E2', FOIL, LED];
    if (fall < 1.2) for (let i = 0; i < 6; i++) { const ty0 = r.y + r.pad + 30 + (i + 0.5) * r.th, ty1 = ty0 + r.th * (2 + (i % 2)), cx = lx - w / 2 + r.pad + 40 + (i % 3) * 22;
      ctx.save(); ctx.globalAlpha = 1 - clamp(fall / 1.2); ctx.translate(fall * (i % 2 ? 60 : -60), 900 * fall * fall); ctx.rotate((i % 2 ? 1 : -1) * fall * 1.2);
      ctx.beginPath(); ctx.moveTo(cx, ty0); ctx.bezierCurveTo(cx - 110 - i * 12, ty0 + 20, cx - 110 - i * 12, ty1 - 20, cx, ty1);
      ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = cols[i % 4]; ctx.stroke(); ctx.restore(); }
    if (cutAt !== null && fall > 0 && fall < 0.25) K.burst(ctx, lt, cutAt, { r0: 40, r1: 160, col: C.ink }); }
  if (two) { const u = easeInOut(prog(lt, shrinkAt, shrinkAt + 0.8)), sh = lerp(h, h * shrinkTo, u), cx = lerp(lx, rx, u);
    ctx.save(); ctx.setLineDash([18, 14]); ctx.lineWidth = 5; ctx.strokeStyle = dark ? 'rgba(250,248,245,0.7)' : C.stone; ctx.beginPath(); rr(ctx, rx - w / 2, bot - h, w, h, 14); ctx.stroke(); ctx.restore(); // ghost: the old size
    if (lt >= shrinkAt) { rackBody(ctx, cx, bot, w, sh, Math.max(2, Math.round(trays * lerp(1, shrinkTo, u))), lt, 2);
      if (u >= 1) { const bx = rx + w / 2 + 34; ctx.lineWidth = 6; ctx.strokeStyle = FOIL; ctx.beginPath(); ctx.moveTo(bx, bot - h); ctx.lineTo(bx + 16, bot - h); ctx.moveTo(bx + 8, bot - h); ctx.lineTo(bx + 8, bot); ctx.moveTo(bx, bot); ctx.lineTo(bx + 16, bot); ctx.stroke();
        ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(bx + 8, bot - h * shrinkTo); ctx.lineTo(bx + 8, bot); ctx.strokeStyle = C.ember; ctx.stroke(); } } }
  ctx.restore();
  if (labels[0]) text(ctx, labels[0], lx * f, (bot + 90) * f, 56, lc);
  if (two && labels[1] && lt >= shrinkAt + 0.5) text(ctx, labels[1], rx * f, (bot + 90) * f, 56, lc);
}

// ---------- radiatorUnfold ----------
// opts: n (panels per side, 3), unfoldAt (panels fan out over 0.9 s; null = open), flowAt (liquid dots run the loop),
// heatAt (heat waves radiate from the outer panels), label, dark
function radiatorUnfold(ctx, lt, t0, { n = 3, unfoldAt = null, flowAt = null, heatAt = null, label = '', dark = false } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const mw = 210, mh = 300, pw = 74, ph = 380, sp = 84, open = unfoldAt === null ? 1 : backOut(prog(lt, unfoldAt, unfoldAt + 0.9));
  const flow = flowAt === null ? 0 : clamp((lt - flowAt) / 0.3), heat = heatAt === null ? 0 : clamp((lt - heatAt) / 0.5);
  const reach = mw / 2 + 24 + (n - 1) * sp * open + pw;
  // liquid loop: supply along the top, return along the bottom (marigold pipes)
  for (const s of [-1, 1]) { ctx.lineCap = 'round'; for (const y of [-ph / 2 + 30, ph / 2 - 30]) { ctx.beginPath(); ctx.moveTo(s * mw / 2, y); ctx.lineTo(s * (reach - pw / 2), y); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = FOIL; ctx.stroke(); } }
  // panels: edge-on when folded, fan out to full width; hot (ember) near the module, cooler (marigold → white) outward
  for (const s of [-1, 1]) for (let i = n - 1; i >= 0; i--) { const cx = s * (mw / 2 + 24 + pw / 2 + i * sp * open), w = lerp(14, pw, clamp(open * 1.15 - i * 0.05)), skew = (1 - open) * 0.35 * s;
    ctx.save(); ctx.translate(cx, 0); ctx.transform(1, skew, 0, 1, 0, 0);
    const pth = () => { ctx.beginPath(); rr(ctx, -w / 2, -ph / 2, w, ph, 8); };
    pth(); ctx.fillStyle = '#E9EEF4'; ctx.fill(); ctx.save(); pth(); ctx.clip();
    const tint = heat > 0 ? [`rgba(229,72,77,${0.55 * heat})`, `rgba(255,178,36,${0.5 * heat})`, `rgba(255,178,36,${0.22 * heat})`][Math.min(i, 2)] : null; if (tint) { ctx.fillStyle = tint; ctx.fillRect(-w / 2, -ph / 2, w, ph); }
    ctx.strokeStyle = '#A9B4C2'; ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { const x = -w / 2 + k * w / 5; ctx.beginPath(); ctx.moveTo(x, -ph / 2 + 50); ctx.lineTo(x, ph / 2 - 50); ctx.stroke(); }
    ctx.restore(); hilite(ctx, pth, -w / 2, -ph / 2, w, ph, { a: 0.18 }); pth(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  // flow dots along the loop: out along the top, back along the bottom
  if (flow > 0) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const ph2 = (lt * 0.8 + i / 5) % 1, top = ph2 < 0.5, q = top ? ph2 * 2 : (1 - ph2) * 2, x = s * lerp(mw / 2, reach - pw / 2, q), y = top ? -ph / 2 + 30 : ph / 2 - 30;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = top ? `rgba(229,72,77,${flow})` : `rgba(255,255,255,${flow})`; ctx.fill(); }
  // heat waves leaving the outer panels (alpha ≤ 0.45: never an overlap)
  if (heat > 0) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const ph2 = (lt * 0.7 + k / 3) % 1, x = s * (reach + 20 + ph2 * 110);
    ctx.save(); ctx.globalAlpha = 0.45 * heat * Math.sin(Math.PI * ph2); ctx.beginPath(); for (let y = -150; y <= 150; y += 10) { const xx = x + s * 12 * Math.sin(y / 22 + lt * 4); y === -150 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); }
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = C.wreck; ctx.stroke(); ctx.restore(); }
  // compute module (dark, LEDs, marigold pipe ports)
  const mod = () => { ctx.beginPath(); rr(ctx, -mw / 2, -mh / 2, mw, mh, 16); };
  mod(); ctx.fillStyle = RACK; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 5; i++) { box(ctx, -mw / 2 + 16, -mh / 2 + 20 + i * 54, mw - 32, 42, 5, TRAY, 4); ctx.fillStyle = Math.sin(lt * 5 + i * 1.3) > -0.3 ? LED : '#2A5A3C'; ctx.beginPath(); ctx.arc(mw / 2 - 34, -mh / 2 + 41 + i * 54, 6, 0, 2 * Math.PI - 1e-4); ctx.fill(); }
  hilite(ctx, mod, -mw / 2, -mh / 2, mw, mh, { a: 0.12 }); sheen(ctx, mod, -mw / 2, -mh / 2, mw, mh, lt, { every: 3.0, a: 0.25 });
  ctx.restore();
  if (label) text(ctx, label, 0, (ph / 2 + 90) * f, 58, dark ? C.paper : C.ink);
}
Object.assign(K, { satelliteOrbit, serverRack, radiatorUnfold });
};
