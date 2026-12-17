// kit component group 'tvtest' (sow050): TV picture tests and firmware strings. Drawn around (0,0) at 1080 scale;
// render.js places them with x, y, s.
// testPattern — our OWN generic test pattern on a generic unbranded thin-bezel TV (never a lab's real image): a white
//   square glides across a black screen. `judder` 0/1 (or `judderAt`, cleared again by `fixAt`): the square moves in
//   uneven held steps (25 → 60 cadence 3-2-3-2-2) with fading ghost copies; smooth = a soft blur trail. `greyAt`: the
//   black turns very dark grey. `scanAt`: a marigold detector line sweeps down, then brackets lock on the square.
//   `matchAt`: green tick badge + "MATCH"; `missAt`: badge flips to a red cross. `content: 'movie'` (or `movieAt`):
//   a drawn landscape pans instead of the square (real content). `label` pill under the stand.
// firmwareLine — dark code card (title bar with 3 dots, line-number gutter, mono text) that types `lines` char by char
//   with a blinking cursor from `typeAt`; `%u` tokens tint marigold; at `hiliteAt` a marigold box draws round every
//   `hl` substring (staggered, burst) and the text inside turns marigold. `wrap` px: if the longest line only fits below that
//   size, lines soft-wrap at spaces (editor style: one line number, ↪ on continuation rows) so the text stays big.
const fs = require('fs');
const { GlobalFonts } = require('@napi-rs/canvas');
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
for (const f of ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'])
  if (fs.existsSync(f)) { GlobalFonts.registerFromPath(f, 'SoWMono'); break; }
module.exports = (K) => {
const fadeIn = (lt, t0, d = 0.15) => clamp((lt - t0) / d);
const GREEN = '#1F7A45';
const CAD = [3, 2, 3, 2, 2], UNIT = 1 / 18; // judder: hold n ticks of UNIT s per frame (exaggerated 25 → 60 pulldown, readable on a phone)
function heldTime(tau) { // time of the frame currently held (uneven cadence)
  const per = CAD.reduce((a, b) => a + b, 0) * UNIT, k = Math.floor(tau / per), r = tau - k * per; let acc = 0, prev = 0;
  for (const c of CAD) { acc += c * UNIT; if (r < acc) return k * per + prev; prev = acc; } return k * per + prev;
}
function badge(ctx, lt, at, ok, x, y) {
  const e = K.spr(lt - at, 15, 0.5); if (e <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
  ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = ok ? GREEN : C.wreck; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 58, 0, 2 * Math.PI - 1e-4); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-60, -60, 120, 40); ctx.restore();
  const p = prog(lt, at + 0.05, at + 0.3);
  if (ok) K.stroked(ctx, () => { ctx.moveTo(-26, 2); ctx.lineTo(-6, 24); ctx.lineTo(28, -20); }, 100, p, { lw: 13, col: '#FFFFFF' });
  else { K.stroked(ctx, () => { ctx.moveTo(-22, -22); ctx.lineTo(22, 22); }, 64, p, { lw: 13, col: '#FFFFFF' }); K.stroked(ctx, () => { ctx.moveTo(22, -22); ctx.lineTo(-22, 22); }, 64, prog(lt, at + 0.15, at + 0.4), { lw: 13, col: '#FFFFFF' }); }
  ctx.restore(); K.burst(ctx, lt, at, { n: 10, r0: 60, r1: 130, size: 8, col: ok ? GREEN : C.wreck, seed: x });
  const w = ok ? 'MATCH' : 'NO MATCH', te = K.spr(lt - at - 0.2, 16, 0.55); if (te <= 0) return;
  ctx.save(); ctx.translate(x, y + 96 + (1 - te) * 14); ctx.globalAlpha *= clamp(te * 1.6); font(ctx, 38, 'head'); const tw = ctx.measureText(w).width + 36;
  rr(ctx, -tw / 2, -27, tw, 54, 27); ctx.fillStyle = ok ? GREEN : C.wreck; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = ok ? '#FFFFFF' : C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w, 0, 2); ctx.restore();
}
function landscape(ctx, sw, sh, pan) { // our own drawn movie frame: night sky, moon, two mountain ranges, trees — pans with `pan` px
  ctx.fillStyle = '#22304F'; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  ctx.fillStyle = '#F3E6C4'; ctx.beginPath(); ctx.arc(sw * 0.22 - (pan * 0.15) % sw, -sh * 0.22, sh * 0.1, 0, 2 * Math.PI - 1e-4); ctx.fill();
  const tile = sw * 0.9;
  for (const [cA, amp, base, sp] of [['#3C4C72', 0.3, 0.12, 0.4], ['#5B4A6E', 0.22, 0.26, 1]]) { ctx.fillStyle = cA; const o = (pan * sp) % tile;
    ctx.beginPath(); ctx.moveTo(-sw / 2 - tile, sh / 2);
    for (let x = -sw / 2 - tile - o; x < sw / 2 + tile; x += tile / 4) { ctx.lineTo(x, sh * base); ctx.lineTo(x + tile / 8, sh * (base - amp * (0.6 + 0.4 * Math.abs(Math.sin(x * 0.013))))); }
    ctx.lineTo(sw / 2 + tile, sh / 2); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#1A2238'; ctx.fillRect(-sw / 2, sh * 0.36, sw, sh * 0.2);
  const tt = sw * 0.36, o = (pan * 1.4) % tt; for (let x = -sw / 2 - tt - o; x < sw / 2 + tt; x += tt) { ctx.beginPath(); ctx.moveTo(x, sh * 0.38); ctx.lineTo(x + 26, sh * 0.1); ctx.lineTo(x + 52, sh * 0.38); ctx.closePath(); ctx.fill(); ctx.fillRect(x + 22, sh * 0.36, 8, 20); }
}
function testPattern(ctx, lt, t0, { w = 820, judder = 0, judderAt = null, fixAt = null, greyAt = null, scanAt = null, matchAt = null, missAt = null, content = 'square', movieAt = null, label = '', stand = true } = {}) {
  const f = K.pop(lt, t0); if (!f) return; const h = w * 0.5625, b = 10, sw = w - 2 * b, sh = h - 2 * b, tau = lt - t0;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.scale(f, f); ctx.lineJoin = 'round';
  if (stand) { ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.fillStyle = '#3A3634';
    ctx.beginPath(); ctx.moveTo(-w * 0.04, h / 2); ctx.lineTo(-w * 0.03, h / 2 + 46); ctx.lineTo(w * 0.03, h / 2 + 46); ctx.lineTo(w * 0.04, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    rr(ctx, -w * 0.2, h / 2 + 40, w * 0.4, 18, 9); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, h / 2 + 66, w * 0.3, 10, 0, 0, 2 * Math.PI - 1e-4); ctx.fill(); ctx.restore(); }
  ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = '#1B1918'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  // screen
  ctx.save(); rr(ctx, -sw / 2, -sh / 2, sw, sh, 6); ctx.clip();
  const g = greyAt === null ? 0 : easeOut(prog(lt, greyAt, greyAt + 0.35)), gv = Math.round(lerp(6, 58, g));
  ctx.fillStyle = `rgb(${gv},${gv},${gv})`; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  let j = judder ? 1 : 0; if (judderAt !== null && lt >= judderAt) j = 1; if (fixAt !== null && lt >= fixAt) j = 0;
  const movie = content === 'movie' || (movieAt !== null && lt >= movieAt), P = 2.4, sq = sh * 0.26;
  const tq = j ? heldTime(tau) : tau, xOf = t => -sw / 2 - sq + ((t / P) % 1) * (sw + 2 * sq);
  if (movie) { const mt = movieAt !== null ? Math.max(0, tq - (movieAt - t0)) : tq; landscape(ctx, sw, sh, mt * 160);
    const mo = movieAt !== null ? 1 - clamp((lt - movieAt) / 0.25) : 0; if (mo > 0) { ctx.globalAlpha *= mo; ctx.fillStyle = `rgb(${gv},${gv},${gv})`; ctx.fillRect(-sw / 2, -sh / 2, sw, sh); ctx.globalAlpha /= mo; } }
  else {
    const drawSq = (x, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - sq / 2, -sq / 2, sq, sq); ctx.restore(); };
    if (j) { const per = UNIT * 3; drawSq(xOf(tq - per * 2), 0.14); drawSq(xOf(tq - per), 0.3); } // strobing ghosts
    else for (let k = 4; k >= 1; k--) drawSq(xOf(tau - k * 0.018), 0.07); // soft blur trail
    drawSq(xOf(tq), 1);
    if (scanAt !== null && lt > scanAt + 0.55 && (missAt === null || lt < missAt)) { const x = xOf(tq), e = K.spr(lt - scanAt - 0.55, 16, 0.55), r = sq / 2 + lerp(60, 14, e), c = 26; // brackets lock on
      ctx.save(); ctx.globalAlpha *= clamp(e * 1.5); ctx.strokeStyle = C.mari; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + sx * r, sy * (r - c)); ctx.lineTo(x + sx * r, sy * r); ctx.lineTo(x + sx * (r - c), sy * r); ctx.stroke(); } ctx.restore(); }
  }
  if (scanAt !== null && lt >= scanAt && lt < scanAt + 0.6) { const u = easeOut(prog(lt, scanAt, scanAt + 0.55)), y = -sh / 2 + u * sh; // detector scan line
    const gr = ctx.createLinearGradient(0, y - 70, 0, y); gr.addColorStop(0, 'rgba(255,178,36,0)'); gr.addColorStop(1, 'rgba(255,178,36,0.35)'); ctx.fillStyle = gr; ctx.fillRect(-sw / 2, y - 70, sw, 70);
    ctx.fillStyle = C.mari; ctx.fillRect(-sw / 2, y - 3, sw, 6); }
  const sw_ = ((lt - t0) * 0.4) % 1.8 - 0.4; ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(-sw / 2 + sw_ * sw, -sh / 2); ctx.lineTo(-sw / 2 + sw_ * sw + 110, -sh / 2); ctx.lineTo(-sw / 2 + sw_ * sw - 40, sh / 2); ctx.lineTo(-sw / 2 + sw_ * sw - 150, sh / 2); ctx.closePath(); ctx.fill(); // glass sweep
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; rr(ctx, -w / 2 + 4, -h / 2 + 3, w - 8, 3, 2); ctx.fill(); // bezel highlight
  ctx.restore();
  if (matchAt !== null && lt >= matchAt) { const miss = missAt !== null && lt >= missAt; badge(ctx, lt, miss ? missAt : matchAt, !miss, w / 2 - 110, -h / 2 + 90); }
  if (label && lt >= t0 + 0.25) { const e = K.spr(lt - t0 - 0.25, 16, 0.55); font(ctx, 46, 'head'); const tw = ctx.measureText(label).width + 56;
    ctx.save(); ctx.translate(0, h / 2 + (stand ? 130 : 70) + (1 - e) * 16); ctx.globalAlpha *= clamp(e * 1.6); K.pill2(ctx, -tw / 2, -36, tw, 72, C.ink, { lt, t0 }); font(ctx, 46, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); }
}
function firmwareLine(ctx, lt, t0, { w = 920, lines = [], typeAt = null, cps = 32, hl = [], hiliteAt = null, title = 'firmware strings', label = '', wrap = 0 } = {}) {
  const f = K.pop(lt, t0); if (!f) return; typeAt = typeAt ?? t0 + 0.2;
  const gut = 64, padX = 28, room = w - gut - padX * 2; let px = 46; const mono = q => `700 ${q}px SoWMono, "DejaVu Sans Mono", monospace`;
  for (; px > 28; px -= 2) { ctx.font = mono(px); if (Math.max(...lines.map(s => ctx.measureText(s).width)) <= room) break; }
  let rows = lines.map((s, i) => ({ s, num: i + 1, line: i, off: 0 }));
  if (wrap && px < wrap) { px = wrap; ctx.font = mono(px); rows = []; // soft wrap (editor style): continuation rows get no line number and a ↪ mark
    lines.forEach((s, i) => { let off = 0; while (off < s.length) { let e = s.length; while (e > off && ctx.measureText(s.slice(off, e)).width > room - px) { const sp = s.lastIndexOf(' ', e - 1); e = sp > off ? sp : e - 1; }
      if (e < s.length && s[e] === ' ') e++; rows.push({ s: s.slice(off, e), num: off === 0 ? i + 1 : null, line: i, off }); off = e; } }); }
  const lh = px * 1.55, top = 70, h = top + rows.length * lh + 40;
  ctx.save(); ctx.globalAlpha *= fadeIn(lt, t0); ctx.scale(f, f); ctx.translate(0, -h / 2);
  ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  rr(ctx, -w / 2, 0, w, h, 26); ctx.fillStyle = '#1E1B1A'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(ctx, -w / 2, 0, w, h, 26); ctx.clip(); ctx.fillStyle = '#2A2624'; ctx.fillRect(-w / 2, 0, w, 54); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(-w / 2, 54, gut + padX - 10, h);
  K.sheen(ctx, () => { ctx.beginPath(); ctx.rect(-w / 2, 0, w, h); }, -w / 2, 0, w, h, lt, { every: 3.2, a: 0.08 }); ctx.restore();
  [C.wreck, C.mari, C.stone].forEach((c, i) => { ctx.beginPath(); ctx.arc(-w / 2 + 34 + i * 30, 27, 9, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = c; ctx.fill(); });
  ctx.font = '600 28px "Inter"'; ctx.fillStyle = '#C9C1B8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 40, 28);
  const typed = Math.max(0, Math.floor((lt - typeAt) * cps)); let left = typed, cur = null;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const boxes = [];
  rows.forEach((r, i) => { const s = r.s, y = top + (i + 1) * lh - lh * 0.3, x0 = -w / 2 + gut + padX, n = Math.min(s.length, left); left -= n;
    ctx.font = mono(Math.round(px * 0.72)); ctx.fillStyle = '#A39A92'; ctx.textAlign = 'right'; ctx.fillText(r.num ? String(r.num) : '↪', -w / 2 + gut, y); ctx.textAlign = 'left';
    ctx.font = mono(px);
    const full = lines[r.line], marks = []; for (const k of hl) { let p = full.indexOf(k); while (p >= 0) { const a = p - r.off, b2 = p + k.length - r.off; if (b2 > 0 && a < s.length) marks.push([Math.max(0, a), Math.min(s.length, b2)]); p = full.indexOf(k, p + 1); } }
    const on = hiliteAt !== null && lt >= hiliteAt;
    const colAt = c => { const ch = s[c], inHl = on && marks.some(([a, b2]) => c >= a && c < b2), tok = /%u/.test(s.slice(Math.max(0, c - 1), c + 2)) && (ch === '%' || ch === 'u'); return inHl ? C.mari : tok ? '#FFCF73' : '#F3EEE6'; };
    let x = x0; for (let c = 0; c < n;) { const cc = colAt(c); let e2 = c + 1; while (e2 < n && colAt(e2) === cc) e2++; const run = s.slice(c, e2); // runs of one colour (one fillText each)
      ctx.fillStyle = cc; ctx.fillText(run, x, y); x += ctx.measureText(run).width; c = e2; }
    if (n < s.length && cur === null) cur = [x, y]; else if (n === s.length && i === rows.length - 1 && left === 0 && cur === null) cur = [x, y];
    for (const [a, b2] of marks) if (n >= b2) { const xa = x0 + ctx.measureText(s.slice(0, a)).width, xb = x0 + ctx.measureText(s.slice(0, b2)).width; boxes.push([xa - 10, y - px * 0.95, xb - xa + 20, px * 1.3]); }
  });
  if (cur && Math.floor((lt - t0) * 2.4) % 2 === 0) { ctx.fillStyle = C.mari; ctx.fillRect(cur[0] + 2, cur[1] - px * 0.82, px * 0.5, px * 0.98); }
  if (hiliteAt !== null) boxes.forEach(([x, y, bw, bh], i) => { const at = hiliteAt + i * 0.12; if (lt < at) return; const p = prog(lt, at, at + 0.3);
    ctx.save(); ctx.globalAlpha *= 0.22 * p; rr(ctx, x, y, bw, bh, 12); ctx.fillStyle = C.mari; ctx.fill(); ctx.restore();
    const per = 2 * (bw + bh); ctx.save(); ctx.setLineDash([per * p, per + 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.mari; rr(ctx, x, y, bw, bh, 12); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(x + bw, y); K.burst(ctx, lt, at + 0.25, { n: 8, r0: 10, r1: 70, size: 7, col: C.mari, seed: i + 3 }); ctx.restore(); });
  ctx.restore();
  if (label && lt >= t0 + 0.3) { const e = K.spr(lt - t0 - 0.3, 16, 0.55); font(ctx, 44, 'head'); const tw = ctx.measureText(label).width + 56;
    ctx.save(); ctx.translate(0, h / 2 + 70 + (1 - e) * 16); ctx.globalAlpha *= clamp(e * 1.6); K.pill2(ctx, -tw / 2, -34, tw, 68, C.ink, { lt, t0 }); font(ctx, 44, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); }
}
Object.assign(K, { testPattern, firmwareLine });
};
