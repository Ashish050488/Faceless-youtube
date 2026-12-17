// Poster template (PRODUCTION_SPEC §9): frame 1, cover.jpg (1080×1920) and thumbnail.jpg (1280×720) are ONE poster.
//   node render/kit/poster.js <work_dir> <cues_kit.json> <out_dir>
//     → cover.jpg, thumbnail.jpg (variant A, uploaded), cover_b.jpg, thumbnail_b.jpg (variant B, logged), <work>/poster.json
// cues.thumb: { "img": "cut_hero", "thumbImg": "cut_wide" (optional, wider asset for 16:9), "bg": "blush", "tilt": -4,
//               "a": { "words": "SOLD OUT?", "num": "$1,349", "emotion": "x" },     // A = number-led
//               "b": { "words": "TOO LATE?", "num": "$1,049", "emotion": "arrow", "img": "cut_other" (optional) } } // B = object/twist-led
//   per variant, optional: "coverEmotionAt": [u, v] — emotion object offset from the product centre (product widths/heights), cover only
//   emotion: tap (fingerTap on the screen) · x (crossMark) · q (questionStamp) · arrow (arrowPointer at the product) · tag (priceTag with the number) · ear (earWaves: sound arcs into an ear) · sweater (knit sweater, pilled left / clean right) · hourglass (hourglassBadge: drained limit ring + hourglass) · magnet (horseshoe magnet + red ? + field arcs) · loupe (magnifier with a red ?!)
//   old keys still work: { img, bg, big → num, word → words, tag → emotion "tag" }.
// render.js draws the same cover composition as layer {"type": "poster"} in scene 0, so frame 1 = cover.
const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { C, clamp, lerp, rr, font } = L;
const BG = { paper: C.paper, cool: '#EEF0F4', lav: '#ECE8FB', blush: '#FBE7E2', sand: '#EFE3CC', mari: C.mari, sky: '#CFE8FF', mint: '#D7F5E3' };
const SIZE = { cover: [1080, 1920], thumb: [1280, 720] };

function variant(th, v) { // normalise old + new schema
  const base = th.a || { words: th.word || '', num: th.big || '', emotion: th.tag ? 'tag' : (th.emotion || 'q') };
  return v === 'b' && th.b ? { ...base, ...th.b } : base;
}
function capOf(ctx) { const m = ctx.measureText('H'); return m.actualBoundingBoxAscent; }
// greedy word wrap at font px; returns lines or null if a single word is wider than maxW
function wrap(ctx, words, maxW) {
  const out = []; let cur = '';
  for (const w of words.split(/\s+/).filter(Boolean)) { const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW) cur = t; else { if (!cur) return null; out.push(cur); cur = w; if (ctx.measureText(w).width > maxW) return null; } }
  if (cur) out.push(cur); return out;
}
function fitWords(ctx, text, maxW, pxStart, pxMin, maxLines = 3) {
  for (let px = pxStart; px >= 40; px -= 4) { font(ctx, px, 'logo'); const lines = wrap(ctx, text, maxW); if (lines && lines.length <= maxLines) return { px, lines, cap: capOf(ctx), short: px < pxMin }; }
  font(ctx, 40, 'logo'); return { px: 40, lines: [text], cap: capOf(ctx), short: true };
}
function strokeText(ctx, t, x, y, fill, halo) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(10, ctx.measureText('H').actualBoundingBoxAscent * 0.12); ctx.strokeStyle = halo; ctx.strokeText(t, x, y); ctx.fillStyle = fill; ctx.fillText(t, x, y); }

// draw one poster; returns metrics. lt: time for gentle motion (0 for stills). Draws its own background unless bg === false.
// intro (render.js, PRODUCTION_SPEC §10): `omit` = parts to skip ('product', 'words', 'num', 'emotion', 'mark'); `out` 0→1
// springs the number block + emotion object away. M.geo returns where the product and words sit, for the morph.
function draw(ctx, fmt, th, v, IMG, K, { lt = 9, bg = true, omit = [], out = 0 } = {}) {
  const [W, H] = SIZE[fmt], p = variant(th, v), imN = p.img || (fmt === 'thumb' && th.thumbImg ? th.thumbImg : th.img), im = IMG[imN]; if (!im) throw new Error('poster: missing asset ' + imN);
  ctx.save();
  const bgc = BG[th.bg] || th.bg || C.paper, darkBg = bgc === C.mari, halo = bgc;
  if (bg) { ctx.fillStyle = bgc; ctx.fillRect(0, 0, W, H); }
  const M = { fmt, variant: v, W, H, words: p.words, num: p.num, emotion: p.emotion };
  const tilt = (th.tilt ?? -4) * Math.PI / 180 + 0.004 * Math.sin(lt * 1.1);
  // ---- product (whole, never cropped): cover ≥ 60 % height, thumb ≥ 55 % width (as far as the aspect allows)
  let pw, ph, cx, cy; const sn = Math.abs(Math.sin(tilt)), cs = Math.abs(Math.cos(tilt)), ext = () => [(pw * cs + ph * sn) / 2, (pw * sn + ph * cs) / 2]; // half extents of the tilted product
  // safe space (owner 2026-11-30: nothing touches an edge): cover = the Short's margins (54 sides / 54 bottom), thumbnail ≥ 24 px every side
  if (fmt === 'cover') { const wide = im.width > im.height * 1.1, maxW = W - 2 * 54 - (wide ? 16 : 90), maxH = H * 0.64; /* − room for the tilt */ ph = maxH; pw = ph * im.width / im.height; if (pw > maxW) { pw = maxW; ph = pw * im.height / im.width; }
    if (pw > im.width) { ph *= im.width / pw; pw = im.width; } // never upscale past the asset's native size (owner: no upscaled store images)
    let [ex, ey] = ext(); if (ex > W / 2 - 54 - 6) { const k = (W / 2 - 60) / ex; pw *= k; ph *= k; [ex, ey] = ext(); } cx = W / 2;
    // owner 2026-12-07: a wide product pinned to the bottom left a big empty band under the words. Centre it in the free
    // space between the words/number block (~36 % of the height) and the bottom margin; tall products still fill down to it.
    let freeTop = H * 0.36; if (p.words) { const f = fitWords(ctx, p.words.toUpperCase(), W - 2 * 54 - 44, 340, 318); font(ctx, f.px, 'logo');
      freeTop = 186 + f.cap + (f.lines.length - 1) * f.cap * 1.18 + 10 + f.cap * 0.25 + 30; // bottom of the words
      if (p.num && p.emotion !== 'tag') freeTop += 200 * 0.73 * 1.55 + 6; } // + the number block (≤ 200 px font)
    const low = H - 54 - 10 - ey; cy = Math.min(low, Math.max(freeTop + ey, (freeTop + H - 54) / 2)); }
  else { const SF = 24, maxW = W * 0.56; pw = maxW; ph = pw * im.height / im.width; let [ex, ey] = ext();
    const k = Math.min(1, (H - 2 * SF) / (2 * ey)); pw *= k; ph *= k; [ex, ey] = ext(); cx = W - SF - 4 - ex; cy = clamp(H / 2 + 10, SF + 4 + ey, H - SF - 4 - ey); }
  M.geo = { img: imN, cx, cy, pw, ph, tilt, words: null };
  if (!omit.includes('product')) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.shadowColor = 'rgba(21,19,18,0.38)'; ctx.shadowBlur = fmt === 'cover' ? 70 : 40; ctx.shadowOffsetY = fmt === 'cover' ? 36 : 20;
  ctx.drawImage(im, -pw / 2, -ph / 2, pw, ph); ctx.restore(); }
  Object.assign(M, { productW: +(pw / W).toFixed(3), productH: +(ph / H).toFixed(3) });
  // ---- words (huge, ink; halo in the background colour so they read over the product)
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = fmt === 'cover' ? 'center' : 'left';
  const ink = darkBg ? C.ink : C.ink;
  let y;
  if (fmt === 'cover') {
    const f = fitWords(ctx, p.words.toUpperCase(), W - 2 * 54 - 44, 340, 318); /* − halo stroke */ font(ctx, f.px, 'logo'); const lh = f.cap * 1.18; y = 186 + f.cap;
    M.geo.words = { lines: f.lines, px: f.px, cap: f.cap, x: W / 2, y0: y, lh, align: 'center', halo };
    for (const line of f.lines) { if (!omit.includes('words')) strokeText(ctx, line, W / 2, y, ink, halo); y += lh; }
    M.wordsCap = Math.round(f.cap); y += 10 - lh + f.cap * 0.25;
  } else {
    const colW = W - pw - 40 - 54 - 10, f = fitWords(ctx, p.words.toUpperCase(), Math.max(colW, 720), 190, 152, 2); font(ctx, f.px, 'logo'); const lh = f.cap * 1.2; y = 52 + f.cap;
    M.geo.words = { lines: f.lines, px: f.px, cap: f.cap, x: 54, y0: y, lh, align: 'left', halo };
    for (const line of f.lines) { if (!omit.includes('words')) strokeText(ctx, line, 54, y, ink, halo); y += lh; }
    M.wordsCap = Math.round(f.cap); y += f.cap * 0.1 - lh + f.cap * 0.35;
  }
  // ---- number: accent block (ember, white text) — the biggest thing after the product
  const gone = e => omit.includes(e) || out >= 1, outS = out < 0.25 ? 1 + 0.12 * Math.sin(out / 0.25 * Math.PI) : 1 - (u => u * u * (3 - 2 * u))((out - 0.25) / 0.75); // anticipation bump, then shrinks away
  if (p.num && p.emotion !== 'tag' && !gone('num')) {
    let px = fmt === 'cover' ? 200 : 170; font(ctx, px, 'logo'); while (ctx.measureText(p.num).width + 0.64 * px > (fmt === 'cover' ? W - 2 * 54 - 20 : W * 0.74) && px > 80) { px -= 4; font(ctx, px, 'logo'); } const tw = ctx.measureText(p.num).width, cap = capOf(ctx), padX = px * 0.32, bh = cap * 1.55;
    const bx = fmt === 'cover' ? W / 2 - tw / 2 - padX : 54, by = y + 6;
    ctx.save(); ctx.translate(bx + (tw + 2 * padX) / 2, by + bh / 2); ctx.rotate((fmt === 'cover' ? -0.035 : -0.03) - out * 0.5); if (out > 0) ctx.scale(Math.max(0.001, outS), Math.max(0.001, outS)); ctx.shadowColor = 'rgba(21,19,18,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rr(ctx, -(tw + 2 * padX) / 2, -bh / 2, tw + 2 * padX, bh, 26); ctx.fillStyle = C.ember; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(p.num, 0, cap / 2); ctx.restore();
    M.numCap = Math.round(cap);
  }
  // ---- ONE emotion object
  const eAt = fmt === 'cover' && p.coverEmotionAt ? p.coverEmotionAt : null, eR = (p.emotion === 'loupe' ? 195 : 175) * (fmt === 'cover' ? 1 : 0.63); // sow050: coverEmotionAt [u, v] = offset from the product centre in product widths/heights; the loupe handle needs more room
  const ex = Math.min(W - 54 - eR, cx + pw * (eAt ? eAt[0] : fmt === 'cover' ? 0.36 : 0.30)), ey = cy + ph * (eAt ? eAt[1] : fmt === 'cover' ? 0.18 : 0.02), es = fmt === 'cover' ? 1.0 : 0.62;
  if (!gone('emotion')) { ctx.save(); ctx.translate(ex, ey); ctx.scale(es, es); if (out > 0) { ctx.rotate(out * 0.6); ctx.scale(Math.max(0.001, outS), Math.max(0.001, outS)); }
  if (p.emotion === 'x') K.crossMark(ctx, lt, 0);
  else if (p.emotion === 'arrow') K.arrowPointer(ctx, lt, 0, Math.PI * 1.22) // from the lower right, pointing back at the product;
  else if (p.emotion === 'tag') { ctx.scale(1.25, 1.25); K.priceTag(ctx, 0, -160, lt, -9, p.num || '?'); font(ctx, 110, 'head'); M.numCap = Math.round(capOf(ctx) * es * 1.25); }
  else if (p.emotion === 'ear') K.earWaves(ctx, lt, 0);
  else if (p.emotion === 'sweater') K.sweater(ctx, lt, -10, { size: 190, split: true }); // pilled left half / clean right half (sow042)
  else if (p.emotion === 'magnet') K.magnetQ(ctx, lt, -10); // sow043
  else if (p.emotion === 'loupe') K.loupeQ(ctx, lt, -10); // sow047: magnifier with a red ?!
  else if (p.emotion === 'hourglass') K.hourglassBadge(ctx, lt, -10); // sow048: limit ring + hourglass
  else if (p.emotion === 'tap') { ctx.translate(-pw * 0.42, -ph * 0.05); K.fingerTap(ctx, lt, 0); }
  else K.questionStamp(ctx, lt, 0);
  ctx.restore(); }
  // our tiny mark
  if (bg && IMG.wm_light && !omit.includes('mark')) { const h = fmt === 'cover' ? 54 : 40, w = h * IMG.wm_light.width / IMG.wm_light.height; ctx.globalAlpha = 0.9; ctx.drawImage(IMG.wm_light, W - 54 - w, fmt === 'cover' ? 120 - h : 24, w, h); ctx.globalAlpha = 1; }
  ctx.restore(); return M;
}
module.exports = { draw, variant, SIZE };

if (require.main === module) (async () => {
  const [work, cuesPath, outDir] = process.argv.slice(2);
  L.registerFonts(path.join(__dirname, '..', 'fonts'));
  const th = JSON.parse(fs.readFileSync(cuesPath)).thumb; if (!th) throw new Error('cues.kit.json has no "thumb"');
  const IMG = {}; for (const n of [th.img, th.thumbImg, th.b && th.b.img].filter(Boolean)) IMG[n] = await L.loadImage(path.join(work, 'assets', n + '.png'));
  try { IMG.wm_light = await L.loadImage(path.join(work, 'wm_light.png')); } catch (e) {}
  const K = require('./core')({ FPS: 30, IMG, MAP: null });
  const metrics = [];
  for (const v of th.b ? ['a', 'b'] : ['a']) for (const fmt of ['cover', 'thumb']) {
    const [W, H] = SIZE[fmt], cv = createCanvas(W, H), ctx = cv.getContext('2d');
    const m = draw(ctx, fmt, th, v, IMG, K, { lt: 9 });
    { // safe space: gap from the poster's content (no background, no tiny mark) to each edge, in px
      const c2 = createCanvas(W, H), x2 = c2.getContext('2d'); draw(x2, fmt, th, v, IMG, K, { lt: 9, bg: false, omit: ['mark'] });
      const d = x2.getImageData(0, 0, W, H).data; let l = W, t = H, r = -1, b = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
      m.gap = { left: l, top: t, right: W - 1 - r, bottom: H - 1 - b }; }
    metrics.push(m);
    const name = (fmt === 'cover' ? 'cover' : 'thumbnail') + (v === 'b' ? '_b' : '') + '.jpg';
    fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, name), cv.toBuffer('image/jpeg', 92));
  }
  fs.writeFileSync(path.join(work, 'poster.json'), JSON.stringify(metrics, null, 1));
  console.log('poster', metrics.map(m => `${m.variant}/${m.fmt}: words cap ${m.wordsCap}px, num cap ${m.numCap ?? '-'}px, product ${Math.round(100 * (m.fmt === 'cover' ? m.productH : m.productW))}%`).join(' · '));
})().catch(e => { console.error(e.message || e); process.exit(1); });
