// kit component group 'ui': flat 2-D interface pieces (our own drawings, never a brand's real icon), drawn around (0,0);
// render.js places them with x, y, s. speechBubble (rounded bubble + tail; `text` inside, or `wavy` lines = natural
// speech; pops in), appTile (generic rounded app icon with a simple house glyph and a `label` under it).
const L = require('../../lib');
const { C, clamp, lerp, easeOut, prog, rr, font } = L;
module.exports = (K) => {
const { pop, stroked } = K;

function speechBubble(ctx, lt, t0, { text = '', wavy = false, w = 520, h = 200, tail = 'left', fill = C.paper, choices = null } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  const tx = tail === 'right' ? w / 2 - 110 : -w / 2 + 70;
  ctx.save(); ctx.fillStyle = 'rgba(21,19,18,0.12)'; ctx.beginPath(); rr(ctx, -w / 2 + 10, -h / 2 + 14, w, h, 48); ctx.fill(); ctx.restore(); // v2: flat drop shadow
  ctx.beginPath(); rr(ctx, -w / 2, -h / 2, w, h, 48);
  ctx.moveTo(tx, h / 2 - 2); ctx.lineTo(tx + (tail === 'right' ? 70 : -10), h / 2 + 70); ctx.lineTo(tx + 60, h / 2 - 2);
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 44); ctx.fillStyle = fill; ctx.fill(); // hide the tail seam
  if (choices) { // v3 (sow047): two answer buttons (✓ / ✕) pop in; a marigold highlight hops between them like a poll
    const bw = (w - 110) / 2, bh = h - 70, td = lt - t0, sel = Math.floor(Math.max(0, td - 0.5) / 0.7) % 2;
    choices.slice(0, 2).forEach((c, i) => { const e = K.spr(td - 0.12 - i * 0.08, 16, 0.55); if (e <= 0) return; const x = (i ? 1 : -1) * (bw / 2 + 18), k = lerp(0.6, 1, e) * (td > 0.5 && sel === i ? 1 + 0.05 * Math.max(0, Math.sin((td - 0.5) * 9)) : 1);
      ctx.save(); ctx.translate(x, 0); ctx.scale(k, k); const bp = () => { ctx.beginPath(); rr(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2); };
      bp(); ctx.fillStyle = td > 0.5 && sel === i ? C.mari : '#EFE9E2'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); K.hilite(ctx, bp, -bw / 2, -bh / 2, bw, bh, { a: 0.35, shade: 0.06 });
      const ix = -bw / 2 + bh / 2 + 6; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = i ? C.wreck : '#2F9E5B'; ctx.beginPath();
      if (i) { ctx.moveTo(ix - 16, -16); ctx.lineTo(ix + 16, 16); ctx.moveTo(ix + 16, -16); ctx.lineTo(ix - 16, 16); } else { ctx.moveTo(ix - 18, 0); ctx.lineTo(ix - 4, 14); ctx.lineTo(ix + 18, -14); } ctx.stroke();
      let px = 64; font(ctx, px, 'head'); while (ctx.measureText(c).width > bw - bh - 30 && px > 30) { px -= 4; font(ctx, px, 'head'); }
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, bh / 2 - 4, 4); ctx.restore(); });
  } else if (wavy) { // three lines of "speech" drawing on, the last shorter
    for (let i = 0; i < 3; i++) { const y = -h / 2 + 52 + i * 48, x0 = -w / 2 + 50, x1 = w / 2 - (i === 2 ? 180 : 50), p = easeOut(prog(lt, t0 + 0.15 + i * 0.12, t0 + 0.45 + i * 0.12));
      stroked(ctx, () => { ctx.moveTo(x0, y); for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, y + 7 * Math.sin((x - x0) / 22 + i)); }, (x1 - x0) * 1.15, p, { lw: 10, col: i === 0 ? C.ember : C.stone }); }
  } else if (text) { // v2: typing dots for 0.22 s, then the words spring in one by one (60 ms stagger)
    const body = () => { ctx.beginPath(); rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 44); };
    K.hilite(ctx, body, -w / 2, -h / 2, w, h, { a: 0.5, shade: 0.05 });
    const td = lt - t0; if (td < 0.22) { for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(td * 28 - i * 1.1)); ctx.beginPath(); ctx.arc((i - 1) * 46, 4 - b * 10, 13, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = C.stone; ctx.fill(); } }
    else { let px = 84; font(ctx, px, 'head'); while (ctx.measureText(text).width > w - 70 && px > 30) { px -= 4; font(ctx, px, 'head'); }
      const words = text.split(' '), sp = ctx.measureText(' ').width, tot = ctx.measureText(text).width; let x = -tot / 2;
      ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      words.forEach((wd, i) => { const ww = ctx.measureText(wd).width, e = K.spr(td - 0.22 - i * 0.06, 18, 0.55); if (e > 0) { ctx.save(); ctx.translate(x + ww / 2, 4 + (1 - e) * 18); ctx.scale(lerp(0.6, 1, e), lerp(0.6, 1, e)); ctx.globalAlpha *= clamp(e * 1.6); ctx.fillText(wd, -ww / 2, 0); ctx.restore(); } x += ww + sp; }); }
    K.sheen(ctx, body, -w / 2, -h / 2, w, h, lt, { every: 3.4, a: 0.35 });
  }
  ctx.restore();
}
function appTile(ctx, lt, t0, { label = '', col = '#4C8DF6' } = {}) {
  const f = pop(lt, t0); if (!f) return;
  ctx.save(); ctx.scale(f, f);
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rr(ctx, -120, -120, 240, 240, 58); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(ctx, -120, -120, 240, 240, 58); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // simple house glyph (generic, not a brand icon)
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(0, -62); ctx.lineTo(70, 0); ctx.lineTo(70, 66); ctx.lineTo(-70, 66); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, -20, 18, 40, 48, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  if (label) { font(ctx, 52, 'head'); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, 0, 200); }
  ctx.restore();
}
// rankBadge: round numbered list badge (#1/#2/#3), Ø = 2r. Pops in with a slam + burst at t0, ring + number, gold
// (marigold) or plain (paper) face; `pulseAt` = one pulse + rotating dashed ring; `dim` greys it out (waiting).
function rankBadge(ctx, lt, t0, { n = 1, r = 90, gold = true, pulseAt = null, dim = false } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 17, 0.5), pu = pulseAt != null && lt > pulseAt ? 0.12 * Math.exp(-(lt - pulseAt) * 5) * Math.sin((lt - pulseAt) * 16) : 0;
  const sc = lerp(1.6, 1, e) + pu + 0.012 * Math.sin(lt * 2.4);
  ctx.save(); ctx.globalAlpha = clamp((lt - t0) / 0.1) * (dim ? 0.45 : 1); ctx.scale(sc, sc); ctx.rotate(lerp(-0.4, 0, e) + 0.03 * Math.sin(lt * 1.7));
  ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.22)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = gold && !dim ? C.mari : C.paper; ctx.fill(); ctx.restore();
  const disc = () => { ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, 2 * Math.PI - 1e-4); };
  K.hilite(ctx, disc, -r, -r, 2 * r, 2 * r, { top: 0.42, a: 0.3, shade: 0.08 });
  ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI - 1e-4); ctx.stroke();
  ctx.save(); ctx.rotate(lt * 0.6); ctx.setLineDash([10, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(21,19,18,0.45)'; ctx.beginPath(); ctx.arc(0, 0, r - 18, 0, 2 * Math.PI - 1e-4); ctx.stroke(); ctx.restore();
  font(ctx, Math.round(r * 0.5), 'head'); const hw = ctx.measureText('#').width;
  font(ctx, Math.round(r * 1.15), 'logo'); const nw = ctx.measureText(String(n)).width;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const x0 = -(hw + nw) / 2;
  font(ctx, Math.round(r * 0.5), 'head'); ctx.fillStyle = C.ink; ctx.fillText('#', x0, -r * 0.12);
  font(ctx, Math.round(r * 1.15), 'logo'); ctx.fillStyle = 'rgba(21,19,18,0.18)'; ctx.fillText(String(n), x0 + hw + 4, r * 0.1); ctx.fillStyle = C.ink; ctx.fillText(String(n), x0 + hw, r * 0.06);
  K.sheen(ctx, disc, -r, -r, 2 * r, 2 * r, lt, { every: 2.7, phase: n * 0.7 });
  ctx.restore(); K.burst(ctx, lt, t0 + 0.08, { n: 9, r0: r * 1.05, r1: r * 1.9, size: 8, seed: n });
}
// progressPips (2026-12-02 improvement job): open-loop progress row, e.g. 1 · 2 · 3 · ? — tells the viewer how much is
// still coming. Measured: 24–34 % of remaining viewers leave between 10 % and 20 % of our Shorts (just after the hook),
// so the promise of the payoff must be ON SCREEN, not only spoken. n pips (radius r, centre spacing gap) on a rail; pip i
// fills (marigold, spring + burst, rail draws on to it) at fills[i]; the next unfilled pip breathes a ring; the `last`
// pip ('?' = catch/verdict) is ember-outlined and wobbles until it fills. labels[] (≤ 4 chars) sit inside the pips.
// Repeat the layer in each scene with fills already passed as negative times (at: -1 = no re-entrance).
function progressPips(ctx, lt, t0, { n = 4, r = 46, gap = 150, fills = [], last = '?', labels = null } = {}) {
  if (lt < t0) return; const e = K.spr(lt - t0, 15, 0.55), x0 = -(n - 1) * gap / 2;
  const fillE = (i) => fills[i] == null || lt < fills[i] ? 0 : K.spr(lt - fills[i], 17, 0.5);
  const done = fills.filter((f) => f != null && lt >= f).length;
  ctx.save(); ctx.globalAlpha = clamp((lt - t0) / 0.12); ctx.translate(0, lerp(36, 0, e));
  ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(21,19,18,0.16)'; // rail (empty)
  ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + (-2 * x0) * easeOut(prog(lt, t0 + 0.05, t0 + 0.4)), 0); ctx.stroke(); // rail draws on
  let reach = 0; for (let i = 1; i < n; i++) { const p = fills[i] == null || lt < fills[i] ? 0 : easeOut(prog(lt, fills[i] - 0.18, fills[i])); reach += p; if (p < 1) break; }
  if (reach > 0) { ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + reach * gap, 0); ctx.stroke(); } // filled rail
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, f = fillE(i), isLast = last && i === n - 1, next = i === done && !f;
    const wob = isLast && !f ? 0.12 * Math.sin(lt * 5.2) : 0, pe = K.spr(lt - t0 - i * 0.07, 16, 0.55); // 70 ms stagger
    const sc = pe * (1 + 0.35 * Math.max(0, f > 0 && f < 1.2 ? Math.sin(Math.min(f, 1) * Math.PI) : 0)) * (1 + 0.012 * Math.sin(lt * 2.4 + i));
    ctx.save(); ctx.translate(x, 0); ctx.rotate(wob); ctx.scale(sc, sc);
    if (next) { const b = (lt * 1.3) % 1; ctx.strokeStyle = `rgba(255,178,36,${0.7 * (1 - b)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r + 6 + b * 22, 0, 2 * Math.PI - 1e-4); ctx.stroke(); }
    ctx.save(); ctx.shadowColor = 'rgba(21,19,18,0.2)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    const disc = () => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI - 1e-4); };
    disc(); ctx.fillStyle = f > 0.02 ? C.mari : C.paper; ctx.fill(); ctx.restore();
    if (f > 0.02) K.hilite(ctx, disc, -r, -r, 2 * r, 2 * r, { top: 0.45, a: 0.32, shade: 0.1 });
    ctx.lineWidth = 6; ctx.strokeStyle = isLast && !f ? C.ember : C.ink; disc(); ctx.stroke();
    const txt = labels && labels[i] != null ? String(labels[i]) : isLast ? last : String(i + 1);
    font(ctx, Math.round(r * (txt.length > 2 ? 0.7 : 1.0)), 'head'); // r 46 → 46 px digits (≥ 30 px at 720 w); 3–4-char labels need r ≥ 64 ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = isLast && !f ? '#A3360A' : f > 0.02 ? C.ink : '#5E5750'; ctx.fillText(txt, 0, r * 0.06); // waiting digits: warm grey, ≥ 4.5:1 on paper (sow034)
    if (f > 0.02 && r >= 60) K.sheen(ctx, disc, -r, -r, 2 * r, 2 * r, lt, { every: 3.1, phase: i * 0.9, a: 0.22 }); // the 120 px band washes out small pips
    ctx.restore(); if (fills[i] != null && lt >= fills[i]) { ctx.save(); ctx.translate(x, 0); K.burst(ctx, lt, fills[i] + 0.05, { n: 7, r0: r * 1.05, r1: r * 1.9, size: 5, seed: i + 3 }); ctx.restore(); }
  }
  ctx.restore();
}
// pollingDots (sow047): report-rate comparison. Rails (one per `rows` item: {name, hz, gap px between reports, at,
//   col}) with a small mouse at the left and a receiver at the right; report dots stream along each rail at the same
//   speed, so a rail with gap/8 carries 8 reports for every 1 on the other. Each arrival flashes the receiver. The row
//   name sits above its rail (left), the rate on the right in ember. (0,0) = centre; rows `rowGap` apart.
function pollingDots(ctx, lt, t0, { w = 900, rows = [], rowGap = 230, speed = 420 } = {}) {
  const n = rows.length, y0 = -(n - 1) * rowGap / 2, xL = -w / 2 + 70, xR = w / 2 - 70;
  rows.forEach((r, i) => { const ta = r.at ?? t0; if (lt < ta) return; const e = K.spr(lt - ta, 15, 0.55), y = y0 + i * rowGap, col = r.col || C.mari;
    ctx.save(); ctx.translate(0, y + (1 - e) * 30); ctx.globalAlpha *= clamp(e * 1.6);
    font(ctx, 44, 'head'); ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(r.name || '', -w / 2, -52);
    ctx.fillStyle = r.hzCol === 'ink' ? C.ink : C.ember; ctx.textAlign = 'right'; ctx.fillText(r.hz || '', w / 2, -52);
    const rp = () => { ctx.beginPath(); rr(ctx, xL, -20, xR - xL, 40, 20); };
    rp(); ctx.fillStyle = '#E9E4DE'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rp(); ctx.clip(); const g = r.gap || 240, off = ((lt - ta) * speed) % g;
    for (let x = xL - g + off; x < xR + g; x += g) { if (x < xL || x > xR) continue; ctx.beginPath(); ctx.arc(x, 0, 12, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = col; ctx.fillRect(x - 40, -6, 28, 12); ctx.restore(); }
    ctx.restore();
    // mouse (left) + receiver (right) with arrival flash
    ctx.save(); ctx.translate(xL - 34, 0); ctx.beginPath(); ctx.ellipse(0, 0, 30, 44, 0, 0, Math.PI * 2 - 1e-4); ctx.fillStyle = '#2A2624'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -10); ctx.lineWidth = 3; ctx.strokeStyle = '#8C847C'; ctx.stroke(); ctx.restore();
    const since = ((lt - ta) * speed - (xR - xL)) % g, fl = since >= 0 && since < 60 ? 1 - since / 60 : 0;
    ctx.save(); ctx.translate(xR + 34, 0); rr(ctx, -26, -34, 52, 68, 10); ctx.fillStyle = fl > 0 ? `rgba(255,178,36,${0.4 + 0.6 * fl})` : '#5E5750'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(-12, -18, 24, 8); ctx.fillRect(-12, 0, 24, 8); ctx.restore();
    ctx.restore(); });
}
Object.assign(K, { speechBubble, appTile, rankBadge, progressPips, pollingDots });
// houseOutline (sow048): flat house frame for "homes" beats, (0,0) = centre of the wall box, `w` wide (walls ~0.62 w tall,
// roof +0.42 w above). Roof with tiles + chimney puffing smoke, walls with a light inner panel (room for other layers drawn on
// top with overlap: true), floor line, door + knob. Roof draws on, walls spring up; `tickAt` = green ✓ badge slams on the roof
// peak (burst); `label` pill under the floor.
function houseOutline(ctx, lt, t0, { w = 860, tickAt = null, label = '' } = {}) {
  const e = K.spr(lt - t0, 14, 0.55); if (e <= 0) return; const TAU = Math.PI * 2 - 1e-4, hw = w / 2, wh = w * 0.62, top = -wh / 2, rh = w * 0.42;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha *= clamp(e * 1.5); ctx.translate(0, (1 - e) * 40);
  ctx.fillStyle = 'rgba(21,19,18,0.12)'; ctx.beginPath(); ctx.ellipse(0, wh / 2 + 16, hw + 40, 22, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 3; i++) { const ph = ((lt - t0) * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= 0.5 * (1 - ph); ctx.fillStyle = '#D9D3CC'; ctx.beginPath(); ctx.arc(hw * 0.55 + Math.sin(ph * 5) * 12, top - rh * 0.78 - ph * 110, 14 + ph * 18, 0, TAU); ctx.fill(); ctx.restore(); }
  rr(ctx, hw * 0.45, top - rh * 0.72, w * 0.1, rh * 0.5, 6); ctx.fillStyle = '#C9775A'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); // chimney
  const roof = () => { ctx.beginPath(); ctx.moveTo(-hw - 50, top + 6); ctx.lineTo(0, top - rh); ctx.lineTo(hw + 50, top + 6); ctx.closePath(); };
  roof(); ctx.fillStyle = C.wreck; ctx.fill(); ctx.save(); roof(); ctx.clip(); ctx.strokeStyle = 'rgba(21,19,18,0.18)'; ctx.lineWidth = 4;
  for (let y = top - rh + 40; y < top; y += 34) { ctx.beginPath(); ctx.moveTo(-hw - 60, y); ctx.lineTo(hw + 60, y); ctx.stroke(); } ctx.restore();
  K.hilite(ctx, roof, -hw - 50, top - rh, w + 100, rh, { a: 0.16, shade: 0.1 });
  K.stroked(ctx, () => { ctx.moveTo(-hw - 50, top + 6); ctx.lineTo(0, top - rh); ctx.lineTo(hw + 50, top + 6); ctx.closePath(); }, w * 2.6, prog(lt, t0, t0 + 0.4), { lw: 10 });
  const wall = () => { ctx.beginPath(); rr(ctx, -hw, top + 6, w, wh - 6, 10); };
  wall(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(ctx, -hw + 28, top + 34, w - 56, wh - 62, 18); ctx.fillStyle = '#F4EFE6'; ctx.fill(); // inner panel
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-hw - 70, wh / 2); ctx.lineTo(hw + 70, wh / 2); ctx.stroke(); // floor
  if (tickAt != null && lt >= tickAt) { const te = K.spr(lt - tickAt, 16, 0.5); ctx.save(); ctx.translate(0, top - rh * 0.42); ctx.scale(lerp(1.6, 1, te), lerp(1.6, 1, te));
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.fillStyle = '#2E9E5B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    K.stroked(ctx, () => { ctx.moveTo(-26, 2); ctx.lineTo(-6, 22); ctx.lineTo(28, -20); }, 100, prog(lt, tickAt + 0.05, tickAt + 0.3), { lw: 13, col: '#FFFFFF' }); ctx.restore();
    ctx.save(); ctx.translate(0, top - rh * 0.42); K.burst(ctx, lt, tickAt, { n: 10, r0: 70, r1: 150, size: 8, col: '#2E9E5B', seed: 2 }); ctx.restore(); }
  if (label) { font(ctx, 52, 'head'); const tw = ctx.measureText(label).width + 60; rr(ctx, -tw / 2, wh / 2 + 44, tw, 84, 42); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, wh / 2 + 88); }
  ctx.restore();
}
Object.assign(K, { houseOutline });

// shieldLock (sow049): generic security shield (no brand mark) ~ `w` wide (default 360, height 1.2 w): white face with an ink rim,
// inner marigold rim, flat highlight, sheen; the outline draws on from `at`, the face fills, then at `lockAt` a padlock drops onto it
// with a burst and a green ✓ pops at the lower right; `label` pill under it. Use for business security / management / "for offices".
function shieldLock(ctx, lt, t0, { w = 360, lockAt = null, label = '' } = {}) {
  if (lt < t0) return; const h = w * 1.2, p = clamp((lt - t0) / 0.4), f = clamp((lt - t0 - 0.25) / 0.25);
  const path = () => { ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.bezierCurveTo(w * 0.28, -h * 0.36, w * 0.42, -h * 0.4, w / 2, -h * 0.42); ctx.bezierCurveTo(w * 0.52, h * 0.05, w * 0.36, h * 0.32, 0, h / 2);
    ctx.bezierCurveTo(-w * 0.36, h * 0.32, -w * 0.52, h * 0.05, -w / 2, -h * 0.42); ctx.bezierCurveTo(-w * 0.42, -h * 0.4, -w * 0.28, -h * 0.36, 0, -h / 2); ctx.closePath(); };
  ctx.save(); ctx.globalAlpha *= f; ctx.shadowColor = 'rgba(21,19,18,0.25)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12; path(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  if (f > 0) { ctx.save(); ctx.globalAlpha *= f; K.hilite(ctx, path, -w / 2, -h / 2, w, h, { a: 0.12 }); ctx.translate(0, h * 0.02); ctx.scale(0.84, 0.84); path(); ctx.lineWidth = 10; ctx.strokeStyle = C.mari; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.setLineDash([3.2 * w * p, 4 * w]); path(); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  if (f >= 1) K.sheen(ctx, path, -w / 2, -h / 2, w, h, lt, { every: 3, a: 0.3, phase: 0.5 - t0 });
  if (lockAt !== null && lt >= lockAt) { const e = K.spr(lt - lockAt, 13, 0.45), sw = 0.22 * Math.exp(-(lt - lockAt) * 4) * Math.sin((lt - lockAt) * 14);
    ctx.save(); ctx.translate(0, lerp(-h, 0, clamp(e)) + h * 0.06); ctx.rotate(sw); ctx.globalAlpha *= clamp(e * 3); K.padlock(ctx, w / 300); ctx.restore();
    if (lt - lockAt < 0.45) { ctx.save(); ctx.translate(0, h * 0.06); K.burst(ctx, lt, lockAt + 0.12, { n: 10, r0: w * 0.25, r1: w * 0.7, size: 8, col: C.ink, seed: 5 }); ctx.restore(); }
    const tk = lockAt + 0.3; if (lt >= tk) { const te = K.spr(lt - tk, 16, 0.5); ctx.save(); ctx.translate(w * 0.36, h * 0.3); ctx.scale(te, te); ctx.beginPath(); ctx.arc(0, 0, w * 0.13, 0, 2 * Math.PI - 1e-4); ctx.fillStyle = '#2FA36B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w * 0.06, 0); ctx.lineTo(-w * 0.015, w * 0.045); ctx.lineTo(w * 0.065, -w * 0.045); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.restore(); } }
  if (label && lt >= t0 + 0.3) { const e = K.spr(lt - t0 - 0.3, 16, 0.55); font(ctx, 54, 'head'); const tw = ctx.measureText(label).width + 60, th = 84;
    ctx.save(); ctx.translate(0, h / 2 + 80 + (1 - e) * 18); ctx.globalAlpha *= clamp(e * 1.6); K.pill2(ctx, -tw / 2, -th / 2, tw, th, C.ink, { lt, t0 }); font(ctx, 54, 'head'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.restore(); }
}
Object.assign(K, { shieldLock });
};
