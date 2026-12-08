// kit component group 'voice': always-listening / voice-AI explainers (sow041). render.js places them with x, y, s.
// squareWatch (generic unbranded rounded-square smartwatch; also watchOutline `shape: "square"`), convoBuffer (what an
// always-listening wearable keeps: rolling "last N seconds" buffer, all-day summary, who gets alerted), earWaves
// (ear + marigold sound arcs; poster emotion `ear`). No brand logos, no real words: speech = wavy lines.
const L = require('../../lib');
const { C, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const GREY = '#B9B2AA', FACE = '#211E1C';
const txt = (ctx, t, x, y, px, col, a = 1) => { ctx.save(); ctx.globalAlpha *= a; font(ctx, px, 'head'); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); ctx.restore(); };
const wavy = (ctx, x0, x1, y, amp, ph, lw, col, p = 1) => K.stroked(ctx, () => { ctx.moveTo(x0, y); for (let x = x0; x <= x1; x += 6) ctx.lineTo(x, y + amp * Math.sin((x - x0) / 18 + ph)); }, (x1 - x0) * 1.2, p, { lw, col });

// squareWatch: case w × h (h = size), centre (0,0); crown + side button on the right; `face(ctx, fw, fh)` draws inside the screen (clipped)
function squareWatch(ctx, lt, t0, { size = 300, face = null, crownGlow = 0, strap = true } = {}) {
  const h = size, w = size * 0.84, r = size * 0.2, fw = w * 0.82, fh = h * 0.84;
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink;
  if (strap) for (const sy of [-1, 1]) { // strap with 3 stitch lines, darker toward the case
    ctx.beginPath(); ctx.moveTo(-w * 0.36, sy * h * 0.4); ctx.lineTo(-w * 0.33, sy * h * 0.86); ctx.lineTo(w * 0.33, sy * h * 0.86); ctx.lineTo(w * 0.36, sy * h * 0.4); ctx.closePath();
    ctx.fillStyle = '#D9D3CC'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-w * 0.28, sy * h * (0.5 + k * 0.1)); ctx.lineTo(w * 0.28, sy * h * (0.5 + k * 0.1)); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(21,19,18,0.3)'; ctx.stroke(); } ctx.strokeStyle = C.ink; }
  // crown (marigold glow ring while `crownGlow` > 0) + side button
  const cx = w / 2 + 8, cy = -h * 0.17;
  if (crownGlow > 0) { ctx.save(); ctx.globalAlpha *= 0.45 * crownGlow; ctx.beginPath(); ctx.arc(cx + 10, cy, 42 + 10 * Math.sin(lt * 9), 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
  rr(ctx, cx - 14, cy - 30, 36, 60, 12); ctx.fillStyle = crownGlow > 0.5 ? C.mari : '#B9B2AA'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + 10, cy + k * 10); ctx.lineTo(cx + 20, cy + k * 10); ctx.lineWidth = 2.5; ctx.stroke(); } // crown ridges
  rr(ctx, cx - 14, h * 0.08, 22, 70, 9); ctx.fillStyle = '#B9B2AA'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  // case: drop shadow, body, highlight, bezel
  const body = () => { ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, r); };
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; body(); ctx.fillStyle = '#CFC8C0'; ctx.fill(); ctx.restore();
  body(); ctx.lineWidth = 8; ctx.stroke(); K.hilite(ctx, body, -w / 2, -h / 2, w, h, { a: 0.3, shade: 0.08 });
  const scr = () => { ctx.beginPath(); rr(ctx, -fw / 2, -fh / 2, fw, fh, r * 0.72); };
  scr(); ctx.fillStyle = FACE; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.save(); scr(); ctx.clip(); if (face) face(ctx, fw, fh);
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(-fw / 2, -fh / 2); ctx.lineTo(fw * 0.1, -fh / 2); ctx.lineTo(-fw / 2, fh * 0.15); ctx.closePath(); ctx.fill(); // glass glint
  ctx.restore(); K.sheen(ctx, scr, -fw / 2, -fh / 2, fw, fh, lt, { every: 3.2, a: 0.22, phase: 0.7 });
  ctx.restore();
}
// live mic bars on a watch face (listening)
const micBars = (ctx, fw, lt, a = 1, frozen = null) => { ctx.save(); ctx.globalAlpha *= a; for (let i = 0; i < 7; i++) { const tt = frozen ?? lt, hgt = 18 + 46 * Math.abs(Math.sin(tt * 6 + i * 1.3)) * (1 - Math.abs(i - 3) / 5);
  rr(ctx, -fw * 0.33 + i * fw * 0.11 - 7, -hgt / 2, 14, hgt, 7); ctx.fillStyle = C.mari; ctx.fill(); } ctx.restore(); };
// small bust (head + shoulders), centre of the head at (0,0)
function bust(ctx, r, col, lit = 0) {
  ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round';
  if (lit > 0) { ctx.save(); ctx.globalAlpha *= 0.4 * lit; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-r * 1.55, r * 2.6); ctx.quadraticCurveTo(-r * 1.5, r * 1.15, 0, r * 1.15); ctx.quadraticCurveTo(r * 1.5, r * 1.15, r * 1.55, r * 2.6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  K.hilite(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, Math.PI * 2 - 1e-4); }, -r, -r, 2 * r, 2 * r, { a: 0.28, shade: 0.06 });
  ctx.restore();
}
// bell glyph (0,0 = centre); `cross` 0–1 draws a wreck-red slash over it
function bell(ctx, s, col, cross = 0, ring = 0, lt = 0) {
  ctx.save(); ctx.scale(s, s); ctx.rotate(ring * 0.25 * Math.sin(lt * 26) * Math.exp(-ring * 0)); ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(-44, 30); ctx.quadraticCurveTo(-36, 18, -34, -6); ctx.quadraticCurveTo(-30, -44, 0, -46); ctx.quadraticCurveTo(30, -44, 34, -6); ctx.quadraticCurveTo(36, 18, 44, 30); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 40, 11, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2 - 1e-4); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (cross > 0) { ctx.save(); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; const e = easeOut(cross); ctx.beginPath(); ctx.moveTo(-56, -56); ctx.lineTo(-56 + 112 * e, -56 + 112 * e); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.wreck; ctx.stroke(); ctx.restore(); }
}
// convoBuffer — mode 'rewind' (rolling `seconds` buffer under a watch; `captureAt`: crown tap → buffer becomes a text card on the face)
// · 'recap' (`summaryAt`: day ring sun → moon sweeps while bubbles funnel into the watch → one "RECAP" card with 3 bullets)
// · 'alert' (`alertAt`: bell pops over the wearer, wearer lights marigold; `muteAt`: bystanders get a crossed-out bell; `who` 'both' = everyone rings)
function convoBuffer(ctx, lt, t0, { mode = 'rewind', seconds = 15, captureAt = null, summaryAt = null, alertAt = null, muteAt = null, who = 'wearer', label = '' } = {}) {
  if (lt < t0) return; const a = fadeIn(lt, t0, 0.2), d = lt - t0;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  if (mode === 'rewind') {
    const cap = captureAt === null ? 0 : clamp((lt - captureAt) / 0.35), frozenT = captureAt !== null && lt > captureAt ? captureAt : lt;
    // two talkers' bubbles drift in toward the watch
    for (const [sx, k] of [[-1, 0], [1, 1]]) { const e = K.spr(d - 0.1 - k * 0.25, 13, 0.6); if (e <= 0) continue; ctx.save(); ctx.translate(sx * lerp(500, 390, clamp(e)), -60 + 8 * Math.sin(lt * 1.6 + k)); ctx.scale(0.5, 0.5); ctx.globalAlpha *= clamp(e * 1.5) * (1 - 0.6 * cap);
      K.speechBubble(ctx, lt, t0 + 0.1 + k * 0.25, { wavy: true, w: 420, h: 200, tail: sx < 0 ? 'right' : 'left' }); ctx.restore(); }
    // watch: mic bars while listening, text card after the capture
    const tapT = captureAt ?? 1e9, glow = clamp(1 - Math.abs(lt - tapT + 0.1) / 0.5);
    ctx.save(); ctx.translate(0, -170); squareWatch(ctx, lt, t0, { size: 300, crownGlow: glow, face: (c, fw, fh) => {
      micBars(c, fw, lt, 1 - cap, captureAt !== null && lt > captureAt ? captureAt : null);
      if (cap > 0) { const e = K.spr(lt - captureAt, 16, 0.6); c.save(); c.scale(lerp(0.4, 1, clamp(e)), lerp(0.4, 1, clamp(e))); c.globalAlpha *= clamp(e * 2);
        rr(c, -fw * 0.42, -fh * 0.4, fw * 0.84, fh * 0.8, 22); c.fillStyle = C.paper; c.fill();
        for (let i = 0; i < 4; i++) wavy(c, -fw * 0.32, fw * (i === 3 ? 0.05 : 0.32), -fh * 0.25 + i * fh * 0.165, 5, i, 7, i === 0 ? C.ember : C.stone, easeOut(prog(lt, captureAt + 0.1 + i * 0.08, captureAt + 0.4 + i * 0.08)));
        c.restore(); } } });
    if (captureAt !== null) { ctx.save(); ctx.translate(144, -51); K.burst(ctx, lt, captureAt, { n: 8, r0: 40, r1: 110, size: 7, col: C.mari, seed: 2 }); ctx.restore(); } // crown press: glow ring + specks (no hand: keeps the object compact)
    ctx.restore();
    // rolling buffer bar (y +150): ticks per second, sound line scrolls left, oldest fades at the left edge
    const bw = 820, bh = 120, by = 150, scroll = frozenT * 90;
    const track = () => { ctx.beginPath(); rr(ctx, -bw / 2, by - bh / 2, bw, bh, 30); };
    ctx.save(); ctx.fillStyle = 'rgba(21,19,18,0.12)'; ctx.beginPath(); rr(ctx, -bw / 2 + 8, by - bh / 2 + 12, bw, bh, 30); ctx.fill(); ctx.restore();
    track(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); track(); ctx.clip(); const fl = cap > 0 ? 1 - cap * 0.6 : 1;
    for (let x = -bw / 2 + 20; x < bw / 2 - 16; x += 16) { const u = (x + bw / 2) / bw, hgt = 14 + 62 * Math.abs(Math.sin((x + scroll) / 37) * Math.cos((x + scroll) / 91)), fade = clamp(u * 3.2);
      ctx.globalAlpha = a * fade; rr(ctx, x - 5, by - hgt / 2, 10, hgt, 5); ctx.fillStyle = cap > 0 ? C.mari : (u > 0.85 ? C.ember : C.mari); ctx.fill(); }
    ctx.globalAlpha = a; if (cap > 0) { ctx.fillStyle = `rgba(255,255,255,${0.7 * fl * (1 - cap)})`; ctx.fillRect(-bw / 2, by - bh / 2, bw, bh); }
    ctx.restore(); K.sheen(ctx, track, -bw / 2, by - bh / 2, bw, bh, lt, { every: 2.8, a: 0.35 });
    for (let i = 0; i <= seconds; i++) { const x = -bw / 2 + 30 + (bw - 60) * i / seconds; ctx.beginPath(); ctx.moveTo(x, by + bh / 2 + 10); ctx.lineTo(x, by + bh / 2 + (i % 5 ? 24 : 38)); ctx.lineWidth = i % 5 ? 3 : 5; ctx.strokeStyle = C.ink; ctx.stroke(); }
    // capture: the buffer flies up into the watch as marigold specks
    if (captureAt !== null) { const q = (lt - captureAt) / 0.4; if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const x0 = lerp(-bw * 0.4, bw * 0.4, i / 8), e = easeInOut(q);
      ctx.beginPath(); ctx.arc(lerp(x0, 0, e), lerp(by, -170, e) - Math.sin(e * Math.PI) * 60, 12 * (1 - 0.5 * q), 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); } }
    if (label) txt(ctx, label, 0, by + bh / 2 + 92, 54, C.ink, fadeIn(lt, t0 + 0.2, 0.25));
  } else if (mode === 'recap') {
    const sAt = summaryAt ?? t0 + 2, day = easeInOut(prog(lt, t0 + 0.15, sAt)), R = 330, done = clamp((lt - sAt) / 0.3);
    // day ring around the watch: sun (start) → moon (end), marigold sweep = how much of the day it heard
    ctx.lineWidth = 22; ctx.strokeStyle = C.paperLine; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    ctx.strokeStyle = C.mari; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * day) + 1e-4); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; for (const rr_ of [R - 13, R + 13]) { ctx.beginPath(); ctx.arc(0, 0, rr_, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke(); }
    const ang = Math.PI * (0.75 + 1.5 * day); ctx.beginPath(); ctx.arc(Math.cos(ang) * R, Math.sin(ang) * R, 17, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); // knob
    const sx = Math.cos(Math.PI * 0.75) * R, sy = Math.sin(Math.PI * 0.75) * R; // sun at the start, moon at the end
    ctx.save(); ctx.translate(sx - 36, sy + 40); for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2 + lt * 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(q) * 40, Math.sin(q) * 40); ctx.lineTo(Math.cos(q) * 54, Math.sin(q) * 54); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.mari; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(-sx + 36, sy + 40); ctx.beginPath(); ctx.arc(0, 0, 32, Math.PI * 0.3, Math.PI * 1.7); ctx.arc(14, -6, 26, Math.PI * 1.45, Math.PI * 0.55, true); ctx.closePath(); ctx.fillStyle = day > 0.97 ? C.mari : '#D9D3CC'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    // bubbles spawn around the ring and fly into the watch, one after another
    const n = 9; for (let i = 0; i < n; i++) { const st = lerp(t0 + 0.1, sAt - 0.45, i / (n - 1)), q = (lt - st) / 0.55; if (q <= 0 || q >= 1) continue; const th = Math.PI * (1.25 + 0.5 * Math.sin(i * 2.3)) + i * 0.7, e = easeInOut(q);
      ctx.save(); ctx.translate(Math.cos(th) * lerp(R + 40, 40, e), Math.sin(th) * lerp(R + 40, 40, e) * 0.85); ctx.scale(lerp(0.34, 0.08, e), lerp(0.34, 0.08, e)); ctx.globalAlpha *= clamp(q * 4) * clamp((1 - q) * 3);
      K.speechBubble(ctx, lt, st, { wavy: true, w: 420, h: 200, tail: i % 2 ? 'left' : 'right' }); ctx.restore(); }
    ctx.save(); ctx.scale(0.86, 0.86); squareWatch(ctx, lt, t0, { size: 360, strap: false, face: (c, fw, fh) => {
      micBars(c, fw, lt, 1 - done);
      if (done > 0) { const e = K.spr(lt - sAt, 15, 0.6); c.save(); c.globalAlpha *= clamp(e * 2); c.translate(0, (1 - clamp(e)) * 60);
        rr(c, -fw * 0.44, -fh * 0.42, fw * 0.88, fh * 0.84, 22); c.fillStyle = C.paper; c.fill();
        txt(c, 'RECAP', 0, -fh * 0.27, Math.round(fw * 0.16), C.ember);
        for (let i = 0; i < 3; i++) { const y = -fh * 0.06 + i * fh * 0.15, p = easeOut(prog(lt, sAt + 0.15 + i * 0.12, sAt + 0.45 + i * 0.12)); c.beginPath(); c.arc(-fw * 0.3, y, 7, 0, Math.PI * 2 - 1e-4); c.fillStyle = C.ink; c.globalAlpha *= 1; if (p > 0) c.fill(); wavy(c, -fw * 0.22, fw * (i === 2 ? 0.12 : 0.32), y, 4, i, 6, C.stone, p); }
        c.restore(); } } });
    ctx.restore(); if (summaryAt !== null) K.burst(ctx, lt, sAt, { n: 12, r0: 170, r1: 260, size: 10, col: C.mari, seed: 3 });
    if (label) txt(ctx, label, 0, R + 92, 54, C.ink, fadeIn(lt, t0 + 0.2, 0.25));
  } else { // alert: wearer in the middle, two bystanders
    const al = alertAt === null ? 0 : clamp((lt - alertAt) / 0.25), mu = muteAt === null ? 0 : clamp((lt - muteAt) / 0.3);
    const ppl = [[-300, 40, 0.8, false], [300, 40, 0.8, false], [0, 0, 1, true]];
    for (const [x, y, s, me] of ppl) { const e = K.spr(d - (me ? 0 : 0.15), 13, 0.6); if (e <= 0) continue; ctx.save(); ctx.translate(x, y + (1 - clamp(e)) * 40); ctx.scale(s, s); ctx.globalAlpha *= clamp(e * 1.6);
      const ring = who === 'both' || me; bust(ctx, 70, me ? (al > 0 ? '#FFD27A' : '#E9E4DE') : (ring && al > 0 ? '#FFD27A' : '#D9D3CC'), me ? al : 0);
      if (me) { ctx.save(); ctx.translate(0, 205); squareWatch(ctx, lt, t0, { size: 84, strap: false, face: (c) => { c.beginPath(); c.arc(0, 0, 11 + 3 * Math.sin(lt * 6), 0, Math.PI * 2 - 1e-4); c.fillStyle = C.mari; c.fill(); } }); ctx.restore(); } // the watch on the wearer (chest), mic dot pulsing
      if (ring && alertAt !== null) { const b = K.spr(lt - alertAt, 16, 0.5); if (b > 0) { ctx.save(); ctx.translate(0, -175); ctx.scale(clamp(b, 0, 1.2), clamp(b, 0, 1.2)); bell(ctx, 1, C.mari, 0, 1, lt);
        for (let k = 0; k < 2; k++) { const q = ((lt - alertAt) * 1.1 - k * 0.35) % 1.2; if (q < 0 || q > 1) continue; ctx.globalAlpha *= 1 - q; ctx.lineWidth = 6; ctx.strokeStyle = C.ember;
          for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 0, 70 + 50 * q, sd < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, sd < 0 ? Math.PI * 1.2 : Math.PI * 0.2); ctx.stroke(); } }
        ctx.restore(); } }
      if (!ring && muteAt !== null && mu > 0) { const b = K.spr(lt - muteAt, 16, 0.5); ctx.save(); ctx.translate(0, -175); ctx.scale(clamp(b, 0, 1.15), clamp(b, 0, 1.15)); bell(ctx, 0.9, '#E4DED7', mu, 0, lt); ctx.restore(); K.burst(ctx, lt, muteAt + 0.1, { n: 8, r0: 90, r1: 160, size: 8, col: C.wreck, seed: x }); }
      ctx.restore(); }
    if (label) txt(ctx, label, 0, 330, 54, C.ink, fadeIn(lt, t0 + 0.2, 0.25));
  }
  ctx.restore();
}
// earWaves: flat ear with marigold sound arcs pulsing into it (poster emotion `ear`); ~300 × 300 around (0,0)
function earWaves(ctx, lt, t0) {
  const f = K.pop(lt, t0); if (!f) return; ctx.save(); ctx.scale(f, f); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const ph = ((lt - t0) * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha *= lt - t0 < 0.05 ? 1 : 0.55 + 0.45 * Math.sin(ph * Math.PI); ctx.lineWidth = 16; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.arc(-150, 0, 70 + k * 48, -0.7, 0.7); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); } // arcs come from the left, open toward the ear
  ctx.save(); ctx.translate(60, 0); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.moveTo(-40, -40); ctx.bezierCurveTo(-40, -130, 90, -140, 90, -40); ctx.bezierCurveTo(90, 20, 30, 30, 30, 80); ctx.bezierCurveTo(30, 130, -30, 130, -40, 90);
  ctx.fillStyle = '#F2C9A8'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -40); ctx.bezierCurveTo(-8, -90, 56, -90, 56, -40); ctx.bezierCurveTo(56, -10, 18, 0, 14, 30); ctx.lineWidth = 8; ctx.stroke();
  ctx.restore(); ctx.restore();
}
Object.assign(K, { squareWatch, convoBuffer, earWaves });
};
