// kit component group 'transitions' (PRODUCTION_SPEC §10): scene-to-scene moves, 8–14 frames, eased, whoosh on the
// same frame. A scene picks one with "transition": "<name>" (render.js auto-picks when it is missing; "cut" / "xfade"
// keep the old hard cut / crossfade). Vertical / scale / mask moves only — no sideways pans (§2).
//   K.TRANSITION.draw(name, ctx, p, A, B, o)
//     p 0→1 over the transition; A(ctx, cam) / B(ctx, cam) draw the outgoing / incoming scene incl. its background;
//     cam = { z, zx, zy, tx, ty, dy } → translate(tx, ty) · scale(z) · translate(−zx, −zy), then each layer moves dy × its
//     parallax depth (text 1.25, objects 1.1, product 1, photo 0.85).
//     o = { a, b } hero rects {x0, y0, w, h} of A and B (first product, else first object), accent colour.
const L = require('../../lib');
const { C, W, H, clamp, lerp, easeOut, easeInOut } = L;
module.exports = (K, env) => {
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInQ = t => { t = clamp(t); return t * t * t * t; };
const easeInOutQ = t => { t = clamp(t); return t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2; };
const ctr = r => [r.x0 + r.w / 2, r.y0 + r.h / 2];
const ID = { z: 1, zx: W / 2, zy: H / 2, tx: W / 2, ty: H / 2, dy: 0 };
const cam = o => ({ ...ID, ...o });

const T = {
  // hero object stays put: both scenes are mapped so A's hero and B's hero sit on the same spot, then ease to B's layout
  matchCut(ctx, p, A, B, o) {
    const e = easeInOut(p), [ax, ay] = ctr(o.a), [bx, by] = ctr(o.b), k = clamp(o.a.w / Math.max(1, o.b.w), 0.4, 2.5);
    const cx = lerp(ax, bx, e), cy = lerp(ay, by, e);
    A(ctx, cam({ zx: ax, zy: ay, tx: cx, ty: cy, z: lerp(1, 1 / k, e) }));
    ctx.save(); ctx.globalAlpha = sm(0.12, 0.6, p); B(ctx, cam({ zx: bx, zy: by, tx: cx, ty: cy, z: lerp(k, 1, e) })); ctx.restore();
  },
  // push into A's hero; B emerges from the same point, settling from 1.3× to 1×
  zoomThrough(ctx, p, A, B, o) {
    const [fx, fy] = ctr(o.a);
    A(ctx, cam({ zx: fx, zy: fy, tx: fx, ty: fy, z: 1 + 3 * easeInQ(p) }));
    ctx.save(); ctx.globalAlpha = sm(0.4, 0.78, p); B(ctx, cam({ zx: fx, zy: fy, tx: fx, ty: fy, z: lerp(1.3, 1, easeOut(sm(0.4, 1, p))) })); ctx.restore();
  },
  // A whips up and out, B follows from below; layers move at their parallax depth (motion blur from sub-frames)
  whipVertical(ctx, p, A, B) {
    const e = easeInOutQ(p);
    A(ctx, cam({ dy: -H * e }));
    ctx.save(); ctx.beginPath(); ctx.rect(0, H * (1 - e), W, H * e + 1); ctx.clip(); B(ctx, cam({ dy: H * (1 - e) })); ctx.restore();
  },
  // accent circle grows out of A's hero, B is revealed inside a second circle that trails it (a ring sweeps out)
  maskWipe(ctx, p, A, B, o) {
    const [cx, cy] = ctr(o.a), R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
    const r1 = R * easeInOut(sm(0, 0.62, p)), r2 = R * easeInOut(sm(0.28, 1, p));
    A(ctx, cam({}));
    if (r1 > 0.5) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r1, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = o.accent || C.mari; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
    if (r2 > 0.5) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r2, 0, Math.PI * 2 - 1e-4); ctx.clip(); B(ctx, cam({ zx: cx, zy: cy, tx: cx, ty: cy, z: lerp(1.12, 1, easeOut(sm(0.28, 1, p))) })); ctx.restore(); }
  },
  // A's hero turns into a marigold shape that flows (position, size, corner radius) onto B's hero, then dissolves into it
  objectMorph(ctx, p, A, B, o) {
    const e = easeInOut(sm(0.2, 0.85, p)), a = o.a, b = o.b;
    if (p < 0.5) A(ctx, cam({})); else B(ctx, cam({ zx: ctr(b)[0], zy: ctr(b)[1], tx: ctr(b)[0], ty: ctr(b)[1], z: lerp(1.05, 1, sm(0.5, 1, p)) }));
    const pad = 24, x = lerp(a.x0, b.x0, e) - pad, y = lerp(a.y0, b.y0, e) - pad, w = lerp(a.w, b.w, e) + 2 * pad, h = lerp(a.h, b.h, e) + 2 * pad;
    const alpha = sm(0, 0.25, p) * (1 - sm(0.7, 1, p)), bulge = 1 + 0.08 * Math.sin(Math.PI * e), r = Math.min(w, h) * (0.12 + 0.38 * Math.sin(Math.PI * e));
    if (alpha > 0.01) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x + w / 2, y + h / 2); ctx.scale(bulge, 1 / bulge); L.rr(ctx, -w / 2, -h / 2, w, h, r);
      ctx.fillStyle = o.accent || C.mari; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
  },
  // A splits at the middle: top half slides up, bottom half down, B settles underneath
  splitReveal(ctx, p, A, B) {
    const e = easeInOutQ(p), d = H / 2 * e;
    B(ctx, cam({ z: lerp(1.1, 1, easeOut(p)) }));
    for (const [y0, dir] of [[0, -1], [H / 2, 1]]) { ctx.save(); ctx.beginPath(); ctx.rect(0, y0 + dir * d, W, H / 2); ctx.clip(); ctx.translate(0, dir * d); A(ctx, cam({}));
      ctx.fillStyle = C.ink; ctx.fillRect(0, dir < 0 ? H / 2 - 8 : H / 2, W, 8); ctx.restore(); }
  },
  // light band sweeps down the frame, white flash on the swap (THE CATCH)
  flashSweep(ctx, p, A, B) {
    if (p < 0.5) A(ctx, cam({ z: 1 + 0.04 * sm(0, 0.5, p) })); else B(ctx, cam({ z: lerp(1.05, 1, sm(0.5, 1, p)) }));
    const y = lerp(-0.45 * H, 1.45 * H, easeInOut(p)); ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-0.35);
    const g = ctx.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(-W * 1.5, -170, W * 3, 340); ctx.restore();
    const f = 0.75 * Math.exp(-Math.abs(p - 0.5) * 9); if (f > 0.02) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${f.toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  },
  // a jagged crack draws out from A's hero, then the frame breaks along it: top piece lifts up + tilts, bottom drops +
  // tilts the other way, B settles underneath (2026-12-09: "split in half" / broken / flaw beats; vertical moves only)
  crackSplit(ctx, p, A, B, o) {
    const [cx, cy] = ctr(o.a), n = 10, tilt = -0.16, pts = [];
    for (let i = 0; i <= n; i++) { const x = -60 + (W + 120) * i / n, j = i === 0 || i === n ? 0 : (i % 2 ? -1 : 1) * (22 + ((i * 37) % 3) * 12);
      pts.push([x, cy + (x - cx) * tilt + j]); }
    const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
    const piece = top => { line(); const y = top ? -H : 2 * H; ctx.lineTo(W + 60, y); ctx.lineTo(-60, y); ctx.closePath(); };
    const grow = easeOut(sm(0, 0.32, p)), sep = easeInOutQ(sm(0.3, 1, p)), d = H * 0.64 * sep, sh = (1 - sep) * grow;
    const jit = sh > 0 ? 6 * sh * Math.sin(p * 90) : 0;                                   // the impact shudder before the break
    if (sep > 0) B(ctx, cam({ z: lerp(1.12, 1, easeOut(sm(0.3, 1, p))) }));
    for (const top of sep > 0 ? [true, false] : [null]) {
      ctx.save();
      if (top !== null) { const dir = top ? -1 : 1; ctx.translate(cx, cy + dir * d); ctx.rotate(dir * 0.05 * sep); ctx.translate(-cx, -cy); piece(top); ctx.clip(); }
      A(ctx, cam({ tx: W / 2 + jit, z: 1 + 0.02 * grow }));
      ctx.save(); ctx.beginPath(); ctx.rect(cx - (W + 60) * grow, 0, 2 * (W + 60) * grow, H); ctx.clip();   // crack draws out from the hero
      line(); ctx.lineJoin = 'miter'; ctx.lineWidth = 22; ctx.strokeStyle = o.accent || C.mari; ctx.globalAlpha = 1 - sep; ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      ctx.restore(); }
    if (sep > 0 && sep < 1) { ctx.save(); ctx.fillStyle = C.ink;                          // a few shards fly off the seam
      for (let k = 0; k < 7; k++) { const [x0, y0] = pts[1 + (k % (n - 1))], dx = ((k * 53) % 9 - 4) * 26 * sep, dy = (k % 2 ? -1 : 1) * (60 + k * 22) * sep;
        ctx.globalAlpha = 1 - sep; ctx.beginPath(); ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x0 + dx + 18, y0 + dy + 6); ctx.lineTo(x0 + dx + 6, y0 + dy + 20); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
  },
  // 2026-12-16 (competitor outliers "what's inside" cutaways, 5–7× own median): a marigold scan bar runs down the frame;
  // below it A, above it B; a lavender x-ray band with an ink grid trails the bar, and two brackets clamp A's hero as the
  // bar crosses it. For "what's inside" / teardown / spec-reveal beats; never auto-picked. Vertical move only.
  xrayScan(ctx, p, A, B, o) {
    const e = easeInOut(p), y = lerp(-60, H + 60, e), band = 240, a = o.a, accent = o.accent || C.mari;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H - y + 1); ctx.clip(); A(ctx, cam({ z: 1 + 0.03 * e })); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Math.max(0, y)); ctx.clip(); B(ctx, cam({ z: lerp(1.08, 1, easeOut(p)) }));
    const y0 = Math.max(0, y - band);                                                       // x-ray band: lavender wash + ink grid, fades upward
    const g = ctx.createLinearGradient(0, y - band, 0, y); g.addColorStop(0, 'rgba(236,232,251,0)'); g.addColorStop(1, 'rgba(236,232,251,0.85)');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, y - y0);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    for (let gx = 0; gx <= W; gx += 40) { ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx, y); ctx.stroke(); }
    for (let gy = y - (y % 40); gy > y0; gy -= 40) { ctx.globalAlpha = 0.18 * (1 - (y - gy) / band); ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.restore();
    if (y > -20 && y < H + 20) { ctx.save();                                                 // the bar: glow, ink-cased marigold, edge ticks
      ctx.globalAlpha = 0.35; ctx.fillStyle = accent; ctx.fillRect(0, y - 26, W, 52); ctx.globalAlpha = 1;
      ctx.fillStyle = C.ink; ctx.fillRect(0, y - 11, W, 22); ctx.fillStyle = accent; ctx.fillRect(0, y - 6, W, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(0, y - 6, W, 3);
      for (let k = 0; k < 8; k++) { const tx = 20 + k * 6; ctx.fillStyle = C.ink; ctx.fillRect(tx, y - 30, 3, 60); ctx.fillRect(W - tx - 3, y - 30, 3, 60); }
      if (y > a.y0 - 40 && y < a.y0 + a.h + 40) { const k = sm(a.y0 - 40, a.y0 + 30, y) * (1 - sm(a.y0 + a.h - 30, a.y0 + a.h + 40, y)), pad = lerp(90, 18, k);
        ctx.globalAlpha = k; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
        for (const [x, d] of [[Math.max(30, a.x0 - pad), 1], [Math.min(W - 30, a.x0 + a.w + pad), -1]]) {
          ctx.beginPath(); ctx.moveTo(x + d * 36, y - 54); ctx.lineTo(x, y - 54); ctx.lineTo(x, y + 54); ctx.lineTo(x + d * 36, y + 54); ctx.stroke();
          ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); } }
      ctx.restore(); }
  },
};
const FRAMES = { matchCut: 12, zoomThrough: 12, whipVertical: 10, maskWipe: 14, objectMorph: 14, splitReveal: 12, flashSweep: 10, crackSplit: 14, xrayScan: 14 };
const SFX = { matchCut: [['move', 0.35]], zoomThrough: [['whoosh', 0.5]], whipVertical: [['whoosh', 0.55]], maskWipe: [['wipe', 0.45]], objectMorph: [['zip', 0.3], ['move', 0.3]], splitReveal: [['swish', 0.5], ['whoosh', 0.3]], flashSweep: [['whoosh', 0.45], ['shimmer', 0.45]], crackSplit: [['scratch', 0.5], ['thud', 0.6]], xrayScan: [['zip', 0.45], ['shimmer', 0.4]] };
const BLUR = { whipVertical: 5, zoomThrough: 5, splitReveal: 4, matchCut: 3, maskWipe: 3, objectMorph: 3, flashSweep: 3, crackSplit: 4, xrayScan: 3 }; // motion-blur sub-frames
function draw(name, ctx, p, A, B, o) { const f = T[name]; if (!f) throw new Error('unknown transition ' + name + ' (have: ' + Object.keys(T).join(', ') + ')'); f(ctx, clamp(p), A, B, o); }
K.TRANSITION = { names: Object.keys(T), draw, FRAMES, SFX, BLUR };
};
