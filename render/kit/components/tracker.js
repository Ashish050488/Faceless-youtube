// kit component group 'tracker': keychains, item trackers, slides, coin cells. Drawn around (0,0) at 1080 scale;
// render.js places them with x, y, s. keyRing (split ring + chain + key, swings), trackerPing (map pin + radar rings),
// filmSlide (35 mm slide mount, optional projector beam), coinCell (twist cover opens, cell swaps), trackerDisc
// (generic round tracker, no logo), photoStack (n mini photos stack one by one).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, font, rr } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const METAL = '#C9CDD2', METAL_D = '#8E949B';

function keyRing(ctx, lt, t0, { lostAt = null, tag = false } = {}) { // ring top at (0,-150); keys hang below and swing
  // v2 (sow030): drop shadow, metal ring highlight, 2nd key (ember, behind), key sheen + teeth shading; `tag` hangs a
  // small generic tracker on the ring; `lostAt` = the bunch tips, falls 260 px and fades (lost keys).
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6), sw = 0.35 * Math.exp(-(lt - t0) * 1.8) * Math.sin((lt - t0) * 6) + 0.05 * Math.sin(lt * 1.4);
  const lo = lostAt != null ? easeIn2(prog(lt, lostAt, lostAt + 0.55)) : 0;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0) * (1 - lo); ctx.translate(0, lerp(-80, 0, e) - 80 + lo * 260); ctx.rotate(lo * 0.5);
  for (const [w, c] of [[30, C.ink], [18, METAL]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 2 * Math.PI - 1e-4); ctx.stroke(); }
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(0, 0, 80, -2.6, -1.4); ctx.stroke(); // ring highlight
  ctx.lineWidth = 4; ctx.strokeStyle = METAL_D; ctx.beginPath(); ctx.arc(0, 0, 80, -0.5, 0.4); ctx.stroke(); // split-ring gap line
  if (tag) { ctx.save(); ctx.translate(-70, 70); ctx.rotate(0.5 + sw * 0.6); ctx.translate(0, 70); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    rr(ctx, -55, -55, 110, 110, 30); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -34, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paperLine; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  ctx.translate(0, 80); ctx.rotate(sw);
  for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(0, 26 + i * 44); for (const [w, c] of [[16, C.ink], [7, METAL]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, 14, 26, 0, 0, 2 * Math.PI - 1e-4); ctx.stroke(); } ctx.restore(); }
  ctx.translate(0, 110); ctx.lineJoin = 'round';
  const key = (fill) => { ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.fillStyle = fill; // bow + blade + teeth
    ctx.beginPath(); ctx.arc(0, 50, 50, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 38, 14, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    const blade = () => { ctx.beginPath(); ctx.moveTo(-16, 98); ctx.lineTo(-16, 250); ctx.lineTo(0, 270); ctx.lineTo(16, 250); ctx.lineTo(16, 230); ctx.lineTo(40, 230); ctx.lineTo(40, 205); ctx.lineTo(16, 205); ctx.lineTo(16, 185); ctx.lineTo(34, 185); ctx.lineTo(34, 160); ctx.lineTo(16, 160); ctx.lineTo(16, 98); ctx.closePath(); };
    blade(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
    ctx.save(); blade(); ctx.clip(); ctx.fillStyle = 'rgba(21,19,18,0.14)'; ctx.fillRect(2, 98, 40, 180); ctx.restore(); // blade shading
    ctx.strokeStyle = 'rgba(21,19,18,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, 110); ctx.lineTo(-4, 245); ctx.stroke(); // groove
    K.sheen(ctx, () => { ctx.beginPath(); ctx.arc(0, 50, 46, 0, 2 * Math.PI - 1e-4); }, -50, 0, 100, 100, lt, { every: 2.4 }); };
  ctx.save(); ctx.rotate(0.38 + sw * 0.4); ctx.translate(-10, -10); key(C.ember); ctx.restore(); // 2nd key behind
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; key(C.mari); ctx.restore();
  ctx.restore();
}
const easeIn2 = t => t * t;

function trackerPing(ctx, lt, t0, { label = '', dim = false } = {}) { // pin tip at (0,0); rings pulse round the tip
  // v2 (sow039): flat drop shadow on the ground that shrinks while the pin falls, squash-bounce on landing + burst,
  // pin hilite + sheen, two-tone rings (ember + marigold), inner dot glints; `label` pill under the tip; `dim` = grey pin, no rings.
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.55), land = lt - t0 - 0.16;
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0);
  ctx.save(); const gs = lerp(0.35, 1, e); ctx.fillStyle = 'rgba(21,19,18,0.16)'; ctx.beginPath(); ctx.ellipse(0, 4, 70 * gs, 18 * gs, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore();
  if (!dim) for (let k = 0; k < 3; k++) { const ph = ((lt - t0) * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.9; ctx.lineWidth = k % 2 ? 7 : 10; ctx.strokeStyle = k % 2 ? C.mari : C.ember;
    ctx.beginPath(); ctx.ellipse(0, 0, 40 + ph * 200, (40 + ph * 200) * 0.36, 0, 0, 2 * Math.PI - 1e-4); ctx.stroke(); ctx.restore(); }
  if (land > 0) K.burst(ctx, lt, t0 + 0.16, { n: 8, r0: 60, r1: 150, size: 8, col: dim ? C.stone : C.ember, seed: 5 });
  const sq = land > 0 ? 1 + 0.12 * Math.exp(-land * 9) * Math.sin(land * 22) : 1;
  ctx.translate(0, lerp(-200, 0, e)); ctx.scale(1 / sq, sq); ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = C.ink;
  const pin = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -60, -110, -120, -110, -200); ctx.arc(0, -200, 110, Math.PI, 0); ctx.bezierCurveTo(110, -120, 30, -60, 0, 0); ctx.closePath(); };
  pin(); ctx.fillStyle = dim ? '#B9B2AA' : C.mari; ctx.fill(); K.hilite(ctx, pin, -110, -310, 220, 310, { top: 0.32, a: 0.3, shade: 0.12 }); pin(); ctx.stroke();
  K.sheen(ctx, pin, -110, -310, 220, 310, lt, { every: 2.2 });
  ctx.beginPath(); ctx.arc(0, -205, 46, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-14, -219, 10, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  ctx.restore();
  if (label) { const le = K.spr(lt - t0 - 0.3, 16, 0.6); if (le > 0) { ctx.save(); ctx.globalAlpha *= clamp(le * 1.5); ctx.translate(0, 110 + (1 - le) * 20); K.label(ctx, label, 0, 20, 56, dim ? C.stone : C.ink, {}); ctx.restore(); } }
}

function filmSlide(ctx, lt, t0, { beamAt = null } = {}) { // 300×300 mount centred at (0,0); projector sits left at x −360
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6);
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0);
  if (beamAt !== null && lt >= beamAt) { const b = easeOut(prog(lt, beamAt, beamAt + 0.3));
    ctx.save(); ctx.globalAlpha *= 0.55 * b; ctx.fillStyle = '#FFE7A8'; ctx.beginPath(); ctx.moveTo(-290, -18); ctx.lineTo(lerp(-290, 0, b), -170); ctx.lineTo(lerp(-290, 0, b), 170); ctx.lineTo(-290, 18); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(-380, 0); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round';
    rr(ctx, -90, -70, 150, 140, 22); ctx.fillStyle = C.stone; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(60, -34, 34, 68); ctx.fillStyle = C.inkLine; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-15, -100, 30, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paperSoft; ctx.fill(); ctx.stroke(); // reel
    ctx.restore(); }
  ctx.translate(0, lerp(60, 0, e)); ctx.rotate(lerp(0.2, 0, e) + 0.02 * Math.sin(lt * 1.2));
  ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
  rr(ctx, -150, -150, 300, 300, 26); ctx.fillStyle = '#F3EEE4'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, -100, -72, 200, 144, 14); ctx.fillStyle = '#E9A23B'; ctx.fill(); ctx.stroke();
  ctx.save(); rr(ctx, -100, -72, 200, 144, 14); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; const sx = ((lt - t0) * 160) % 420 - 210;
  ctx.beginPath(); ctx.moveTo(sx, -80); ctx.lineTo(sx + 50, -80); ctx.lineTo(sx - 10, 80); ctx.lineTo(sx - 60, 80); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = C.stone; for (const [x, y, w] of [[-100, -118, 120], [-100, 100, 160], [-100, 122, 90]]) { rr(ctx, x, y, w, 10, 5); ctx.fill(); }
  ctx.restore();
}

function coinCell(ctx, lt, t0, { swapAt = null, label = '' } = {}) { // cover twists open at t0+0.25, lifts; old cell out, new in at swapAt
  if (lt < t0) return; const ts = swapAt ?? t0 + 1.0, tw = easeInOut(prog(lt, t0 + 0.25, t0 + 0.65)), lift = easeOut(prog(lt, t0 + 0.65, t0 + 0.95));
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0);
  const cell = (x, y, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    for (const [r, c] of [[130, METAL_D], [118, METAL]]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = c; ctx.fill(); }
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 2 * Math.PI - 1e-4); ctx.stroke();
    font(ctx, 90, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', 0, -40);
    if (label) { font(ctx, 52, 'head'); ctx.fillText(label, 0, 40); } ctx.textAlign = 'left'; ctx.restore(); };
  const out = easeInOut(prog(lt, ts - 0.45, ts - 0.1)), inn = easeOut(prog(lt, ts, ts + 0.3));
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paperLine; ctx.fill(); ctx.stroke(); // socket
  if (lt < ts) cell(lerp(0, 260, out), 0, 1 - out * 0.7); else cell(0, lerp(-300, 0, inn), clamp((lt - ts) / 0.1));
  if (lift < 1) { ctx.save(); ctx.translate(lerp(0, -40, lift), lerp(0, -330, lift)); ctx.rotate(-tw * Math.PI / 2); ctx.globalAlpha *= 1 - lift; // twist cover with slot + arrows
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.stroke();
    rr(ctx, -80, -16, 160, 32, 16); ctx.fillStyle = C.ink; ctx.fill();
    ctx.lineWidth = 7; for (const a of [0.6, 0.6 + Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, 110, a, a + 0.9); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}

function trackerDisc(ctx, lt, t0) { // generic round tracker (no logo), r 140
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.6);
  ctx.save(); ctx.globalAlpha = fadeIn(lt, t0); ctx.translate(0, 2 * Math.sin(lt * 2)); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.beginPath(); ctx.arc(0, 0, 140, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = METAL; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 112, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-35, -40, 40, 18, -0.6, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(21,19,18,0.06)'; ctx.fill();
  ctx.restore();
}

function photoStack(ctx, lt, t0, { n = 12 } = {}) { // n mini photos (120×100) land one by one into a fanned pile
  const cols = ['#E9A23B', '#7FB8E6', '#E5484D', '#6CC08B', '#B79BE8', '#F2C94C'];
  for (let i = 0; i < n; i++) { const ti = t0 + i * 0.07; if (lt < ti) break; const e = easeOut(prog(lt, ti, ti + 0.2));
    const a = (i - (n - 1) / 2) * 0.07, x = (i - (n - 1) / 2) * 24;
    ctx.save(); ctx.translate(x, lerp(-120, 0, e)); ctx.rotate(a); ctx.globalAlpha = clamp(e * 2);
    rr(ctx, -70, -60, 140, 120, 10); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(ctx, -56, -46, 112, 76, 6); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-56, 30); ctx.lineTo(-20, -6); ctx.lineTo(10, 18); ctx.lineTo(30, 2); ctx.lineTo(56, 30); ctx.closePath(); ctx.fillStyle = 'rgba(21,19,18,0.25)'; ctx.fill();
    ctx.restore(); }
}

Object.assign(K, { keyRing, trackerPing, filmSlide, coinCell, trackerDisc, photoStack });

function simCard(ctx, lt, t0, { crossAt = null, label = '' } = {}) { // SIM card ~300×380 centred; gold chip contacts; crossAt = red ✕ slams over it
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(60, 0, e)); ctx.rotate(-0.08 + 0.02 * Math.sin(lt * 1.3)); ctx.lineJoin = 'round';
  const body = () => { ctx.beginPath(); ctx.moveTo(-150, -190); ctx.lineTo(80, -190); ctx.lineTo(150, -120); ctx.lineTo(150, 190); ctx.lineTo(-150, 190); ctx.closePath(); };
  ctx.save(); ctx.translate(10, 14); body(); ctx.fillStyle = 'rgba(21,19,18,0.16)'; ctx.fill(); ctx.restore();
  body(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); K.hilite(ctx, body, -150, -190, 300, 380, { top: 0.3, a: 0.0, shade: 0.06 }); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; body(); ctx.stroke();
  ctx.save(); ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(21,19,18,0.25)'; rr(ctx, -120, -160, 240, 320, 18); ctx.stroke(); ctx.restore(); // nano break-out line
  const chip = () => rr(ctx, -85, -70, 170, 140, 22); chip(); ctx.fillStyle = '#E8B84A'; ctx.fill(); K.hilite(ctx, chip, -85, -70, 170, 140, { top: 0.35, a: 0.35, shade: 0.12 });
  ctx.strokeStyle = '#8A6516'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-85, -24); ctx.lineTo(-20, -24); ctx.moveTo(-85, 24); ctx.lineTo(-20, 24); ctx.moveTo(20, -24); ctx.lineTo(85, -24); ctx.moveTo(20, 24); ctx.lineTo(85, 24);
  ctx.moveTo(-20, -70); ctx.lineTo(-20, 70); ctx.moveTo(20, -70); ctx.lineTo(20, 70); ctx.stroke(); chip(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  K.sheen(ctx, chip, -85, -70, 170, 140, lt, { every: 2.0 });
  ctx.restore();
  if (crossAt != null && lt >= crossAt) { K.burst(ctx, lt, crossAt + 0.1, { n: 12, r0: 140, r1: 270, size: 12, col: C.wreck, seed: 9 }); ctx.save(); ctx.translate(0, 0); K.crossMark(ctx, lt, crossAt); ctx.restore(); }
  if (label) { const le = K.spr(lt - t0 - 0.25, 16, 0.6); if (le > 0) { ctx.save(); ctx.globalAlpha *= clamp(le * 1.5); K.label(ctx, label, 0, 290 + (1 - le) * 20, 60, C.ink, {}); ctx.restore(); } }
}

function crowdFind(ctx, lt, t0, { passAt = null, empty = false, waitAt = null, label = '' } = {}) {
  // street map card ~900×700 centred (own drawing: blocks, roads, park); lost tag = grey dot at (−120, 40).
  // passAt: a walking person with a phone crosses the street left→right in 2.2 s; when it passes the tag, a Bluetooth
  // arc links them, the dot turns marigold and a map pin drops on it ("location updated"). empty: no people, trees only;
  // waitAt: a clock badge ticks next to the frozen grey dot, "?" bobs over it.
  if (lt < t0) return; const e = K.spr(lt - t0, 14, 0.6); ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.translate(0, lerp(60, 0, e)); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const Wd = 900, Hd = 700, card = () => rr(ctx, -Wd / 2, -Hd / 2, Wd, Hd, 46);
  ctx.save(); ctx.translate(12, 16); card(); ctx.fillStyle = 'rgba(21,19,18,0.14)'; ctx.fill(); ctx.restore();
  card(); ctx.fillStyle = empty ? '#E9E4DA' : '#E8EEE4'; ctx.fill();
  ctx.save(); card(); ctx.clip();
  ctx.fillStyle = empty ? '#DCCFB4' : '#CFE3C4'; ctx.fillRect(160, -330, 260, 220);              // park / field
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-460, -10, 920, 100); ctx.fillRect(40, -360, 90, 720); // roads
  ctx.strokeStyle = '#E5DCCB'; ctx.lineWidth = 6; ctx.setLineDash([26, 22]); ctx.beginPath(); ctx.moveTo(-460, 40); ctx.lineTo(460, 40); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = empty ? '#D8D0C2' : '#D9DEE6'; for (const [x, y, w, h] of [[-420, -320, 200, 140], [-190, -320, 190, 260], [-420, -150, 200, 110], [-420, 130, 220, 200], [-170, 130, 180, 200], [170, 130, 250, 200], [170, -90, 250, 50]]) { rr(ctx, x, y, w, h, 16); ctx.fill(); }
  if (empty) for (const [x, y] of [[250, -230], [330, -180], [-300, 230], [260, 230], [-90, 230]]) { ctx.fillStyle = '#8FAF7A'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore(); card(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const tx = -120, ty = 40; let found = false, px = null;
  if (passAt != null && !empty && lt >= passAt) { const u = prog(lt, passAt, passAt + 2.2); px = lerp(-520, 520, u); found = px > tx - 40; }
  const fAt = passAt != null ? passAt + 2.2 * ((tx - 40 + 520) / 1040) : 1e9;
  // tag dot
  ctx.save(); ctx.translate(tx, ty); const pulse = found ? 1 + 0.08 * Math.sin((lt - fAt) * 8) : 1; ctx.scale(pulse, pulse);
  if (found) for (let k = 0; k < 2; k++) { const ph = ((lt - fAt) * 0.9 + k / 2) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * 0.8; ctx.strokeStyle = C.ember; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 30 + ph * 110, 0, 2 * Math.PI - 1e-4); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = found ? C.mari : '#A79F96'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(-9, -9, 7, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.restore();
  if (found) { const pe = K.spr(lt - fAt - 0.15, 15, 0.55); if (pe > 0) { ctx.save(); ctx.translate(tx, ty - 34 + lerp(-120, 0, pe)); ctx.globalAlpha *= clamp(pe * 2); ctx.scale(0.42, 0.42); ctx.lineWidth = 14; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -60, -110, -120, -110, -200); ctx.arc(0, -200, 110, Math.PI, 0); ctx.bezierCurveTo(110, -120, 30, -60, 0, 0); ctx.closePath(); ctx.fillStyle = C.mari; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -205, 46, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke(); ctx.restore(); } }
  // walker with phone
  if (px != null && Math.abs(px) < 470) { const bob = Math.abs(Math.sin(lt * 9)) * 8, sw = Math.sin(lt * 9) * 0.5; ctx.save(); ctx.translate(px, 40 - bob);
    if (Math.abs(px - tx) < 170) { ctx.save(); ctx.strokeStyle = C.ember; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -lt * 80; ctx.beginPath(); ctx.moveTo(18, -120); ctx.quadraticCurveTo((tx - px) / 2, -170, tx - px, 0); ctx.stroke(); ctx.restore(); }
    ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(-22 * sw - 4, 0); ctx.moveTo(0, -60); ctx.lineTo(22 * sw + 4, 0); ctx.stroke();      // legs
    rr(ctx, -26, -150, 52, 100, 22); ctx.fillStyle = '#5B6CFF'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();                                                                    // body
    ctx.beginPath(); ctx.arc(0, -180, 28, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#F2C6A0'; ctx.fill(); ctx.stroke();                                                       // head
    rr(ctx, 14, -148, 26, 44, 7); ctx.fillStyle = C.ink; ctx.fill(); rr(ctx, 18, -144, 18, 34, 4); ctx.fillStyle = '#8FD3FF'; ctx.fill();                                   // phone
    ctx.restore(); }
  if (empty && waitAt != null && lt >= waitAt) { const we = K.spr(lt - waitAt, 15, 0.6); ctx.save(); ctx.translate(tx + 130, ty - 120); ctx.scale(we, we);
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    const a = (lt - waitAt) * 2.4; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 38, -Math.cos(a) * 38); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke(); ctx.restore();
    const b = Math.sin((lt - waitAt) * 4) * 8; ctx.save(); ctx.globalAlpha *= clamp((lt - waitAt) * 3); K.label(ctx, '?', tx, ty - 60 + b, 84, C.ink, {}); ctx.restore(); }
  ctx.restore();
  if (label) { const le = K.spr(lt - t0 - 0.25, 16, 0.6); if (le > 0) { ctx.save(); ctx.globalAlpha *= clamp(le * 1.5); K.label(ctx, label, 0, 430 + (1 - le) * 20, 60, C.ink, {}); ctx.restore(); } }
}

Object.assign(K, { simCard, crowdFind });
};
