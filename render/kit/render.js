// Spec or Wreck render kit — data-driven Short renderer (PRODUCTION_SPEC §8). No per-video code.
//   node render/kit/render.js <work_dir> <cues_kit.json> [--stills cues|t1,t2] [--check] [--fps 30]
// work_dir: words.json (meta/align_words.py), voice_seconds.txt, assets/*, wm_light.png, wm_dark.png
// Writes: frames.mp4, sfx.json, timeline.json, events.json, counters.json; --check writes check.json (no video).
// Schema: render/kit/README.md
const { createCanvas } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const L = require('../lib');
const { LONG, C, W, H, clamp, lerp, easeOut, easeInOut, prog, rr, font } = L;
const makeKit = require('./core');
const { resolvePlan } = require('./plan');

const [work, cuesPath] = process.argv.slice(2, 4);
const args = process.argv.slice(4);
const FPS = args.includes('--fps') ? Number(args[args.indexOf('--fps') + 1]) : 30, FR = 1 / FPS;
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;
const CHECK = args.includes('--check');
L.registerFonts(path.join(__dirname, '..', 'fonts'));
const cues = JSON.parse(fs.readFileSync(cuesPath));
const words = JSON.parse(fs.readFileSync(path.join(work, 'words.json')));
// plan: cues.plan (path relative to the cues file) or <work>/plan.json; events → absolute seconds (written to cues.json)
const planPath = cues.plan ? path.resolve(path.dirname(cuesPath), cues.plan) : path.join(work, 'plan.json');
const PLAN = fs.existsSync(planPath) ? JSON.parse(fs.readFileSync(planPath)) : [];
const CUE = resolvePlan(words, PLAN);
const CX = W / 2;
const DURATION = Number(fs.readFileSync(path.join(work, 'voice_seconds.txt'), 'utf8'));
const END = Math.round(DURATION * FPS) / FPS; // frame-aligned end: the loop back's last frame is the exact, unblurred poster (sow048 fix)
const BG = Object.assign({ paper: C.paper, cool: '#EEF0F4', lav: '#ECE8FB', blush: '#FBE7E2', sand: '#EFE3CC', mari: C.mari, sky: '#CFE8FF', mint: '#D7F5E3' }, cues.palette || {});
const COLS = { ink: C.ink, ember: C.ember, mari: C.mari, wreck: C.wreck, stone: C.stone, paper: C.paper };
const col = c => COLS[c] || c || C.ink;

// ---------- words / time refs ----------
const nw = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function wIdx(token, from) { for (let i = from; i < words.length; i++) if (nw(words[i].w).startsWith(nw(token))) return i; throw new Error(`word "${token}" not found after index ${from}`); }
// at: number (s into scene) | "word" | ["word", nth, offset] | {w, n, d, end}
function tref(sc, at, dflt = 0) {
  if (at === undefined || at === null) return dflt;
  if (typeof at === 'number') return at;
  let w = at, n = 0, d = 0, end = false;
  if (Array.isArray(at)) [w, n = 0, d = 0] = at; else if (typeof at === 'object') ({ w, n = 0, d = 0, end = false } = at);
  if (typeof w === 'string' && w[0] === '@') { if (!(w.slice(1) in CUE)) throw new Error('unknown cue ' + w); return CUE[w.slice(1)] - sc.start + d; }
  let i = sc.w0; for (let k = 0; k <= n; k++) i = wIdx(w, k === 0 ? i : i + 1);
  return (end ? words[i].end : words[i].start) - sc.start + d;
}

// ---------- assets ----------
const IMG = {}, CLIPS = {}, CLIPIMG = {}; let MAP = null, COUNTRIES = null; // CLIPS: name → frame paths; CLIPIMG: name → {index: image} (lazy, evicted)
async function loadAssets() {
  const d = path.join(work, 'assets');
  for (const f of fs.readdirSync(d)) { if (/\.(png|jpg)$/.test(f)) IMG[f.replace(/\.\w+$/, '')] = await L.loadImage(path.join(d, f)); if (f.endsWith('.json') && f.startsWith('map')) MAP = JSON.parse(fs.readFileSync(path.join(d, f))); if (f === 'countries.json') COUNTRIES = JSON.parse(fs.readFileSync(path.join(d, f))); }
  const cd = path.join(work, 'clips'); // official product-page clips: <work>/clips/<name>/NNN.jpg at 30 fps (≤ 3 s, muted; PRODUCTION_SPEC §1)
  if (fs.existsSync(cd)) for (const n of fs.readdirSync(cd)) { CLIPS[n] = fs.readdirSync(path.join(cd, n)).sort().filter(f => /\.(jpg|png)$/.test(f)).map(f => path.join(cd, n, f));
    CLIPIMG[n] = { 0: await L.loadImage(CLIPS[n][0]) }; CLIPIMG[n][CLIPS[n].length - 1] = await L.loadImage(CLIPS[n][CLIPS[n].length - 1]); }
  IMG.wm_light = await L.loadImage(path.join(work, 'wm_light.png')); IMG.wm_dark = await L.loadImage(path.join(work, 'wm_dark.png'));
}
let K = null; const POSTER = require('./poster');

// ---------- layer renderers (component name → draw) ----------
// each gets (ctx, layer, lt, sc, R) where R holds rects of earlier product layers by id
const SFX_DEFAULT = { connector: [['at', 'pop', 0.4], ['flipAt', 'thud', 0.8]], speaker: [['at', 'pop', 0.4], ['flipAt', 'thud', 0.9]], cable: [['at', 'pop', 0.4]], usbc: [['at', 'pop', 0.4], ['flipAt', 'whoosh', 0.4]], lockScrews: [['at', 'clunk', 0.6]], number: [['land', 'tick', 0.8]], stamp: [['at', 'thud', 1.0]], priceTag: [['at', 'thud', 0.5], ['at+0.15', 'swing', 0.5]], callout: [['at', 'pop', 0.4]],
  battery: [['at', 'blip', 0.3]], calipers: [['at+0.4', 'clamp', 0.7]], calipersV: [['at+0.4', 'clamp', 0.7]], map: [['pins', 'pin', 0.5]], hourglass: [['flipAt', 'flip', 0.7]],
  wordmark: [['snapAt', 'click', 1.0]], loupe: [['at', 'whoosh', 0.3]], dialScale: [['at', 'tick', 0.5]], scale: [['levelAt', 'clunk', 0.6]], sun: [['at', 'shimmer', 0.35]],
  toggle: [['flipAt', 'switch', 0.7]], ecg: [['at', 'beep', 0.4]], waterDrop: [['at+0.35', 'drip', 0.7]], calendar: [['at', 'flip', 0.6]], bars: [['bars', 'blip', 0.45]], clock: [['at', 'tick', 0.5]],
  playIcon: [['at', 'pop', 0.4]], motionLines: [['at', 'swish', 0.5]], slider: [['at', 'down', 0.5]], headline: [], label: [], product: [], clip: [],
  chipDie: [['fillAt', 'blip', 0.45], ['delidAt', 'click', 0.6], ['crackAt', 'scratch', 0.6]], ramStick: [['at', 'clunk', 0.5], ['litAt', 'zip', 0.45], ['lockAt', 'clunk', 0.9]], fan: [['at', 'whoosh', 0.35], ['spinAt', 'whoosh', 0.45]], gauge: [['at', 'tick', 0.5]], usbPort: [['at', 'pop', 0.4], ['crossAt', 'scratch', 0.6]], audioJack: [['at', 'pop', 0.4], ['crossAt', 'scratch', 0.6]],
  ruler: [['at', 'swish', 0.4], ['markAt', 'zip', 0.45]], reviewCard: [['at', 'pop', 0.35], ['tickAt', 'tick', 0.6], ['doubtAt', 'thud', 0.6]], thermometer: [['at', 'blip', 0.35]], miniPc: [['at', 'pop', 0.4], ['ledAt', 'shimmer', 0.4], ['clusterAt', 'zip', 0.5]], slash: [['at', 'swish', 0.6]],
  consoleTower: [['at', 'pop', 0.4]], ssd: [['at', 'swish', 0.45], ['hotAt', 'hiss', 0.4], ['peelAt', 'zip', 0.45], ['fakeAt', 'thud', 0.6]], coreGrid: [['fillAt', 'zip', 0.5], ['offAt', 'blip', 0.5]], gpuCard: [['at', 'pop', 0.4], ['spinAt', 'whoosh', 0.45], ['glowAt', 'shimmer', 0.4], ['xrayAt', 'zip', 0.45], ['sagAt', 'clunk', 0.5]], crossMark: [['at', 'thud', 0.7]], keyRing: [['at', 'swing', 0.5]], trackerPing: [['at', 'pin', 0.5]], filmSlide: [['at', 'pop', 0.4], ['beamAt', 'click', 0.6]], coinCell: [['at+0.25', 'click', 0.6], ['swapAt', 'clunk', 0.6]], trackerDisc: [['at', 'pop', 0.4]], photoStack: [['at', 'zip', 0.5]], speechBubble: [['at', 'pop', 0.45]], appTile: [['at', 'pop', 0.4]], questionStamp: [['at', 'thud', 0.7]], arrowPointer: [['at', 'swish', 0.5]], poster: [], disc: [['at', 'pop', 0.35]], gameCase: [['at', 'thud', 0.5], ['openAt', 'click', 0.7]], dvdStack: [['at', 'zip', 0.5]], downloadBar: [['fillAt', 'zip', 0.5]] };
Object.assign(SFX_DEFAULT, { colorSwatchRow: [['at', 'pop', 0.35], ['ringAt', 'pin', 0.5], ['priceAt', 'pop', 0.4]], bundleBox: [['at', 'pop', 0.4], ['closeAt', 'thud', 0.7], ['lockAt', 'click', 0.8]] });
Object.assign(SFX_DEFAULT, { billStack: [['at', 'clunk', 0.5], ['plusAt', 'thud', 0.7]], finePrint: [['at', 'pop', 0.4], ['zoomAt', 'whoosh', 0.45]] });
Object.assign(SFX_DEFAULT, { countryShape: [['at', 'pop', 0.45], ['priceAt', 'pin', 0.6]], ventGrid: [['at', 'pop', 0.4], ['litAt', 'whoosh', 0.4]], paramCloud: [['at', 'shimmer', 0.4]] });
Object.assign(SFX_DEFAULT, { miniLedStack: [['at', 'whoosh', 0.35], ['litAt', 'shimmer', 0.35]], oledStack: [['at', 'whoosh', 0.35], ['layer2At', 'clunk', 0.6], ['crackAt', 'thud', 0.8]], starScreen: [['at', 'pop', 0.35], ['bloomAt', 'shimmer', 0.35], ['offAt', 'switch', 0.5]], fingerTap: [['at+0.3', 'tick', 0.5]], chapterCard: [['at', 'whoosh', 0.5]], scoreTable: [['rows', 'blip', 0.4]], frameStrip: [['at', 'zip', 0.45], ['unevenAt', 'scratch', 0.5]], pixelGrid: [['at', 'blip', 0.4], ['quarterAt', 'pop', 0.5]], monitorOutline: [['at', 'pop', 0.4]], phoneOutline: [['at', 'pop', 0.4]], watchOutline: [['at', 'pop', 0.4]], lightBeam: [['at', 'click', 0.6]], mountainSunrise: [['at', 'whoosh', 0.3], ['riseAt', 'shimmer', 0.4]], rotorSpin: [['at', 'pop', 0.4], ['spinAt', 'whoosh', 0.5]], ln2Pot: [['at', 'clunk', 0.5], ['pourAt', 'hiss', 0.7]], aioPump: [['at', 'pop', 0.4], ['squeezeAt', 'clunk', 0.6], ['crackAt', 'thud', 0.8], ['leakAt', 'drip', 0.7], ['swapAt+0.45', 'click', 0.7]], serialPlate: [['at', 'clunk', 0.5], ['scrambleAt', 'zip', 0.5]], sleepMoon: [['at', 'shimmer', 0.35], ['dotsAt', 'zip', 0.45]], dualTileChip: [['at', 'pop', 0.4], ['joinAt', 'clunk', 0.6], ['linkAt', 'zip', 0.45]], sharedPool: [['at', 'pop', 0.4], ['fillAt', 'blip', 0.4], ['mergeAt', 'whoosh', 0.45]] });
Object.assign(SFX_DEFAULT, { tyreGauge: [['at', 'pop', 0.35], ['moveAt', 'whoosh', 0.45]], carSocket: [['at', 'pop', 0.35], ['plugAt', 'click', 0.8]], tyreNail: [['at', 'pop', 0.35], ['nailAt', 'thud', 0.8], ['leakAt', 'hiss', 0.5]] });
Object.assign(SFX_DEFAULT, { satelliteOrbit: [['at', 'whoosh', 0.35], ['deployAt', 'clunk', 0.55], ['sunAt', 'shimmer', 0.4]], serverRack: [['at', 'clunk', 0.5], ['shrinkAt', 'zip', 0.5], ['cutAt', 'cut', 0.6], ['midplaneAt', 'click', 0.5]], radiatorUnfold: [['at', 'pop', 0.35], ['unfoldAt', 'clunk', 0.6], ['flowAt', 'blip', 0.35], ['heatAt', 'hiss', 0.45]] });
Object.assign(SFX_DEFAULT, { focusFrame: [['at', 'beep', 0.45]], viewfinderPhone: [['at', 'pop', 0.4]], customsGate: [['at', 'pop', 0.35], ['dropAt', 'clunk', 0.8]] });
Object.assign(SFX_DEFAULT, { tabletOutline: [['at', 'pop', 0.4], ['ramAt', 'whoosh', 0.4], ['ramAt+0.3', 'blip', 0.4], ['ramAt+0.84', 'blip', 0.5], ['ssdAt', 'click', 0.6], ['ssdAt+0.3', 'zip', 0.5], ['ssdAt+1.0', 'zip', 0.5], ['ssdAt+1.6', 'click', 0.7], ['failAt', 'pop', 0.5], ['failAt+0.95', 'thud', 0.9], ['folioAt', 'whoosh', 0.45], ['folioAt+1.0', 'click', 0.7]] });
Object.assign(SFX_DEFAULT, { laptopOutline: [['at', 'pop', 0.4], ['chargeAt', 'click', 0.6], ['markAt', 'pop', 0.5]], priceTag: [['at', 'thud', 0.5], ['at+0.15', 'swing', 0.5], ['revealAt', 'thud', 0.9]] });
Object.assign(SFX_DEFAULT, { convoBuffer: [['at', 'pop', 0.35], ['captureAt', 'click', 0.7], ['summaryAt', 'shimmer', 0.5], ['alertAt', 'beep', 0.6], ['muteAt', 'thud', 0.55]], earWaves: [['at', 'pop', 0.4]], countryShape: [['at', 'pop', 0.45], ['priceAt', 'pin', 0.6], ['hlAt', 'blip', 0.45], ['pinAt', 'pin', 0.6]] });
Object.assign(SFX_DEFAULT, { splashTest: [['at', 'pop', 0.35], ['okAt', 'blip', 0.5], ['dunkAt', 'whoosh', 0.5], ['dunkAt+0.6', 'thud', 0.7]], magSnap: [['at', 'pop', 0.35], ['snapAt', 'clunk', 0.8], ['caseAt', 'whoosh', 0.4]], magnetQ: [['at', 'pop', 0.4]], thinSide: [['at', 'pop', 0.35], ['clampAt', 'clamp', 0.7]], dropTest: [['at', 'pop', 0.35], ['dropAt', 'whoosh', 0.45], ['dropAt+0.55', 'thud', 0.8]] });
Object.assign(SFX_DEFAULT, { sweater: [['at', 'pop', 0.4], ['shaveAt', 'swish', 0.6]], bladeWheel: [['at', 'pop', 0.35], ['countAt', 'tick', 0.5], ['spinAt', 'zip', 0.6]] });
Object.assign(SFX_DEFAULT, { progressPips: [['at', 'pop', 0.3], ['fills', 'click', 0.45]], rankBadge: [['at', 'pop', 0.5]], retractCable: [['at', 'pop', 0.35], ['pullAt', 'zip', 0.55], ['backAt', 'swish', 0.55]], aaCell: [['at', 'pop', 0.35], ['plugAt', 'click', 0.7], ['fillAt', 'shimmer', 0.4]], phoneOutline: [['at', 'pop', 0.35], ['alertAt', 'beep', 0.55], ['markAt', 'thud', 0.6]] });
Object.assign(SFX_DEFAULT, { dacDongle: [['at', 'pop', 0.35], ['goldAt', 'shimmer', 0.5], ['glowAt', 'blip', 0.35], ['splitAt', 'zip', 0.5]], wiredHeadphones: [['at', 'pop', 0.35], ['plugAt', 'click', 0.8], ['heartAt', 'pop', 0.5]] });
Object.assign(SFX_DEFAULT, { simCard: [['at', 'pop', 0.35], ['crossAt', 'thud', 0.6]], crowdFind: [['at', 'pop', 0.35], ['passAt', 'swish', 0.4], ['waitAt', 'tick', 0.5]] });
Object.assign(SFX_DEFAULT, { earbudsCase: [['at', 'pop', 0.35], ['openAt', 'click', 0.7], ['liftAt', 'swish', 0.45], ['micsAt', 'blip', 0.4]], dbMeter: [['at', 'pop', 0.3], ['fillAt', 'zip', 0.5], ['toAt', 'zip', 0.5], ['crossAt', 'thud', 0.6]] });
Object.assign(SFX_DEFAULT, { tokenStream: [['at', 'pop', 0.35], ['startAt', 'tick', 0.4]], hbmPipe: [['at', 'pop', 0.35], ['widenAt', 'whoosh', 0.45], ['narrowAt', 'clunk', 0.5], ['hlAt', 'shimmer', 0.4]], chefFridge: [['at', 'pop', 0.35], ['walkAt', 'swish', 0.4], ['moveAt', 'zip', 0.55], ['waitAt', 'tick', 0.4]], prefillDecodeSplit: [['at', 'pop', 0.35], ['linkAt', 'zip', 0.45], ['promptAt', 'swish', 0.45], ['handAt', 'whoosh', 0.5], ['tokensAt', 'blip', 0.4]] });
Object.assign(SFX_DEFAULT, { gamepad: [['at', 'pop', 0.4], ['pressAt', 'click', 0.6]], soldOutShelf: [['at', 'pop', 0.35], ['emptyAt', 'pop', 0.4], ['soldAt', 'thud', 0.8]] });
Object.assign(SFX_DEFAULT, { latencyPipeline: [['at', 'pop', 0.4], ['queueAt', 'zip', 0.45], ['drawAt', 'zip', 0.4], ['latestAt', 'swish', 0.5], ['warpAt', 'click', 0.6], ['jitAt', 'blip', 0.4], ['oldAt', 'tick', 0.4]], frameWarpShift: [['at', 'pop', 0.4], ['shiftAt', 'whoosh', 0.5], ['fillAt', 'zip', 0.45]], inpaintFill: [['at', 'pop', 0.4], ['fillAt', 'shimmer', 0.5]], vrHeadset: [['at', 'pop', 0.4], ['turnAt', 'swish', 0.45]] });
Object.assign(SFX_DEFAULT, { shieldLock: [['at', 'swish', 0.4], ['lockAt', 'clunk', 0.8]] });
Object.assign(SFX_DEFAULT, { testPattern: [['at', 'pop', 0.4], ['scanAt', 'zip', 0.45], ['matchAt', 'beep', 0.45], ['missAt', 'thud', 0.6], ['greyAt', 'switch', 0.45]], firmwareLine: [['at', 'pop', 0.35], ['typeAt', 'tick', 0.35], ['hiliteAt', 'swish', 0.5]] });
Object.assign(SFX_DEFAULT, { homepodMini: [['at', 'pop', 0.4], ['listenAt', 'shimmer', 0.4], ['limitAt', 'drain', 0.6], ['resumeAt', 'rise', 0.5]], houseOutline: [['at', 'pop', 0.4], ['tickAt', 'blip', 0.5]] });
Object.assign(SFX_DEFAULT, { keyboardFull: [['at', 'pop', 0.4], ['waveAt', 'tick', 0.45], ['linkAt', 'blip', 0.4]], mouseFold: [['at', 'pop', 0.35], ['foldAt', 'click', 0.75], ['unfoldAt', 'click', 0.7]], speakerCube: [['at', 'pop', 0.4], ['pulseAt', 'thud', 0.5], ['rgbOffAt', 'scratch', 0.5]] });
Object.assign(SFX_DEFAULT, { mmoMouse: [['at', 'pop', 0.35], ['buttonsAt', 'tick', 0.5], ['weightsAt', 'clunk', 0.6], ['dockAt', 'click', 0.75], ['handAt', 'swish', 0.4]], cursorSweep: [['at', 'pop', 0.35], ['moveAt', 'whoosh', 0.55]], pollingDots: [['at', 'pop', 0.35]] });
const DRAWERS = {
  product(ctx, l, lt, sc, R) {
    const im = IMG[l.img]; if (!im) throw new Error('missing asset ' + l.img);
    if (l.card || l.crop) { if (CHECK) { flag(sc, `product ${l.img}: ${l.card ? 'card: true' : 'crop'} is banned (PRODUCTION_SPEC §10) — whole cut-out or fullbleed`); l = { ...l, card: false, crop: null }; } }
    const t = l.move ? easeInOut(prog(lt, tref(sc, l.move.at), tref(sc, l.move.at) + (l.move.dur || 0.4))) : 0;
    const x = l.move ? lerp(l.x, l.move.x ?? l.x, t) : l.x, y = l.move ? lerp(l.y, l.move.y ?? l.y, t) : l.y, w = l.move ? lerp(l.w, l.move.w ?? l.w, t) : l.w;
    const dim = l.dim ? (l.dim.to ?? 0.5) * easeInOut(prog(lt, tref(sc, l.dim.at), tref(sc, l.dim.at) + 0.4)) : 0;
    const alpha = l.fade ? 1 - (1 - (l.fade.to ?? 0.4)) * clamp((lt - tref(sc, l.fade.at, 0)) / (2 * FR)) : (l.alpha ?? 1);
    const hh = w * im.height / im.width, room = { down: (H - BOTTOM - EDGE) - (y + hh / 2), up: (y - hh / 2) - TOP };
    const r = K.product(ctx, im, x, y, w, { room, lt: lt + (l.ltOffset || 0), t0: 0, seed: l.seed ?? 0.5, push: l.push ? lt / sc.dur : 0, dim, alpha, shadow: l.shadow !== false, card: !!l.card, crop: l.crop || null });
    if (CHECK && (r.x0 < 5 || r.y0 < 5 || r.x0 + r.w > W - 5 || r.y0 + r.h > H - 5)) flag(sc, `product ${l.img} within 5 px of / cut by the frame edge (whole product must show, ≥ 5 px gap every side)`);
    if (l.id) R[l.id] = r; return r;
  },
  fullbleed(ctx, l, lt, sc, R) { // photo (img) or official clip (clip) edge to edge; scrims behind this scene's text (auto)
    const im = l.clip ? clipFrame(l, lt, sc) : IMG[l.img]; if (!im) throw new Error('missing asset ' + (l.img || l.clip));
    const scrims = l.scrim === false ? [] : Array.isArray(l.scrim) ? l.scrim : autoScrims(sc, lt);
    const r = K.fullbleed(ctx, im, { pp: lt / sc.dur, fit: l.fit || 'cover', anchor: l.anchor || 'center', focus: l.focus || [0.5, 0.5], push: l.push ?? 0.025, keep: l.keep || null, scrims, scrimCol: BG[sc.bg] || sc.bg || C.paper, scrimA: l.scrimA ?? 0.84, dy: l.dy || 0 });
    if (CHECK && r.keep && (r.keep.x0 < MARGIN - 1 || r.keep.y0 < TOP - 1 || r.keep.x1 > W - MARGIN + 1 || r.keep.y1 > H - BOTTOM + 1)) flag(sc, `fullbleed ${l.img || l.clip}: product (keep box) inside the safe space (${MARGIN} sides / ${TOP} top / ${BOTTOM} bottom) or cut — use fit "width", move focus, anchor or dy`);
    if (CHECK && r.upscale > 2.05) WARN.push({ scene: sc.i, issue: `fullbleed ${l.img || l.clip} upscaled ${r.upscale.toFixed(1)}× — soft; find a bigger source or use fit "width"` });
    if (l.id) R[l.id] = r; return r;
  },
  headline(ctx, l, lt, sc) {
    if (l.until !== undefined && lt >= tref(sc, l.until)) return;
    K.headline(ctx, l.text, lt, false, { t0: tref(sc, l.at, 0.05), y: l.y ?? 300, x: l.x ?? CX, maxW: l.maxW, col: l.col ? col(l.col) : null, acc: l.acc || [], strike: l.strike !== undefined ? tref(sc, l.strike) : -1 });
  },
  label(ctx, l, lt, sc) { const t0 = tref(sc, l.at, 0); if (lt < t0) return; const e = K.spr(lt - t0, 16, 0.58); ctx.save(); ctx.translate(l.x, l.y + (1 - e) * 26); ctx.scale(lerp(0.9, 1, e), lerp(0.9, 1, e)); K.label(ctx, l.text, 0, 0, l.px || 72, col(l.col || 'ember'), { a: clamp(e * 1.5), align: l.align || 'center', room: l.align === 'left' ? W - 54 - l.x : l.align === 'right' ? l.x - 54 : 2 * Math.min(l.x - 54, W - 54 - l.x) }); ctx.restore(); },
  number(ctx, l, lt, sc) {
    if (l.until !== undefined && lt >= tref(sc, l.until)) return;
    K.counter(ctx, l.value, l.from || 0, lt, tref(sc, l.at, 0), l.x ?? CX, l.y ?? 470, l.px || 158, col(l.col || 'ember'), { prefix: l.prefix || '', unit: l.unit || '', comma: l.comma ?? true, dec: l.dec || 0, dark: false });
  },
  priceTag(ctx, l, lt, sc) { ctx.save(); ctx.translate(l.x, l.y); ctx.scale(l.s || 1, l.s || 1); K.priceTag(ctx, 0, 0, lt, tref(sc, l.at), l.text, { dark: false, reveal: l.reveal || null, revealAt: l.revealAt !== undefined ? tref(sc, l.revealAt) : null, swing: l.swing ?? 1 }); ctx.restore(); },
  callout(ctx, l, lt, sc, R) { const t0 = tref(sc, l.at); const [x, y] = anchorXY(l, R); K.stroked(ctx, () => ctx.arc(x, y, l.r || 70, -Math.PI / 2, Math.PI * 1.5 - 1e-4), 2 * Math.PI * (l.r || 70), prog(lt, t0, t0 + K.DRAW), { lw: 9, col: col(l.col || 'ember') }); if (lt > t0 + K.DRAW) { const ph = ((lt - t0 - K.DRAW) % 1.6) / 1.6, r = (l.r || 70) * (1 + 0.4 * ph); ctx.save(); ctx.globalAlpha = 0.42 * (1 - ph); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI - 1e-4); ctx.lineWidth = 6; ctx.strokeStyle = col(l.col || 'ember'); ctx.stroke(); ctx.restore(); } }, // v2 (sow033): echo ring pulses out every 1.6 s after the draw-on
  battery(ctx, l, lt, sc) { ctx.save(); ctx.translate(l.x, l.y); ctx.scale(l.scale || 1, l.scale || 1); K.battery(ctx, 0, 0, lt, l.segs ?? l.max ?? 7, l.at !== undefined ? tref(sc, l.at) : -9, false, { max: l.max || 7, drainTo: l.drainTo ?? -1, tDrain: l.drainAt !== undefined ? tref(sc, l.drainAt) : 1e9, bolt: !!l.bolt, label: l.label || '', labelTo: l.labelTo || '', unknown: !!l.unknown, dots: l.dots !== false && !l.label }); ctx.restore(); },
  calipers(ctx, l, lt, sc) { K.calipers(ctx, l.xL, l.xR, l.y, lt, tref(sc, l.at, 0.05), false); if (l.label && lt > tref(sc, l.at, 0.05) + 0.5) K.label(ctx, l.label, (l.xL + l.xR) / 2, l.y - 300, 64, C.ember); },
  calipersV(ctx, l, lt, sc, R) { // vertical clamp on a product's thickness: { of: productId, u: 0..1 along width, label }
    const r = R[l.of], t0 = tref(sc, l.at, 0.05), xr = r.x0 + r.w * (l.u ?? 0.86), top = r.y0, bot = r.y0 + r.h;
    const p = prog(lt, t0, t0 + K.DRAW), c = easeOut(prog(lt, t0 + K.DRAW, t0 + K.DRAW + 0.35)), gap = lerp(90, 0, c);
    K.stroked(ctx, () => { ctx.moveTo(xr + 120, top - 160); ctx.lineTo(xr + 120, bot + 160); }, 400, p, { lw: 12, col: C.ink });
    K.stroked(ctx, () => { ctx.moveTo(xr + 120, top - 130 - gap); ctx.lineTo(xr - 40, top - 130 - gap); ctx.lineTo(xr - 40, top - gap); }, 300, p, { lw: 12, col: C.ink });
    K.stroked(ctx, () => { ctx.moveTo(xr + 120, bot + 130 + gap); ctx.lineTo(xr - 40, bot + 130 + gap); ctx.lineTo(xr - 40, bot + gap); }, 300, p, { lw: 12, col: C.ink });
    if (c >= 1 && l.label) K.label(ctx, l.label, xr - 190, top - 190, 70, C.ember);
  },
  scale(ctx, l, lt, sc) { sc_(ctx, l, () => K.scale(ctx, 0, 0, lt, tref(sc, l.at, 0.05), tref(sc, l.levelAt, 0.4), false, { weight: l.weight ?? '25' })); }, // s = scale
  dialScale(ctx, l, lt, sc, R) { const top = l.under ? R[l.under].y0 + R[l.under].h + (l.gap ?? 8) : l.top; K.dialScale(ctx, l.x ?? CX, top, l.w || 720, lt, tref(sc, l.at, 0), l.value, { kg: l.kg || 1000 }); },
  sun(ctx, l, lt, sc) { const t0 = tref(sc, l.at, 0.05); let g = l.grow ?? 1; if (l.growAt) { const ta = tref(sc, l.growAt.at); g = lt < ta ? (l.growAt.from ?? 0.3) : lerp(l.growAt.from ?? 0.3, l.growAt.to ?? 1, easeOut(prog(lt, ta, ta + 0.35))); } K.sun(ctx, l.x, l.y, l.r || 44, lt, t0, g); },
  map(ctx, l, lt, sc) { if (!MAP) throw new Error('map layer needs assets/map*.json (kit/make_map.py)'); K.worldMap(ctx, l.x ?? CX, l.y ?? 770, l.w || 900, lt, tref(sc, l.at, 0), (l.pins || []).map(p => tref(sc, p))); },
  countryShape(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.countryShape(ctx, lt, tref(sc, l.at, 0.05), { iso: l.iso, h: l.h || 520, fill: l.fill ? col(l.fill) : C.mari, label: l.label || '', price: l.price || '', priceAt: o('priceAt'), side: l.side || 1, hl: l.hl || '', hlAt: o('hlAt'), pinAt: o('pinAt'), pinLabel: l.pinLabel || '', pinSide: l.pinSide || -1 })); },
  bars(ctx, l, lt, sc) { K.bars(ctx, l.x ?? CX, l.base, lt, l.items.map(b => ({ ...b, col: col(b.col || 'mari'), t0: tref(sc, b.at, 0.1) })), l.h || 520, l.bracket ? { ...l.bracket, at: tref(sc, l.bracket.at) } : null); },
  stamp(ctx, l, lt, sc) { const t0 = tref(sc, l.at, 0.1); K.stamp(ctx, l.text, l.x ?? CX, l.y ?? 600, prog(lt, t0, t0 + 0.22), col(l.col || 'wreck'), l.px || 112, { since: lt >= t0 + 0.22 ? lt - t0 - 0.22 : -1 }); if (l.flash !== false && !CHECK && lt >= t0 + 0.22 && lt < t0 + 0.22 + FR) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, W, H); } },
  clock(ctx, l, lt, sc) { K.clockRing(ctx, l.x, l.y, l.r || 86, lt, tref(sc, l.at, 0), l.hours, { ticks: l.ticks || 0, hands: !!l.hands, handsAt: l.handsAt !== undefined ? tref(sc, l.handsAt) : null, label: l.label || '' }); },
  hourglass(ctx, l, lt, sc) { K.hourglass(ctx, l.x, l.y, lt, tref(sc, l.at, 0.05), tref(sc, l.flipAt), false); },
  toggle(ctx, l, lt, sc) { K.toggle(ctx, l.x, l.y, lt, tref(sc, l.flipAt), false, { label: l.label || '', words: l.words || null, s: l.s || 1, invert: !!l.invert }); },
  ecg(ctx, l, lt, sc) { K.ecg(ctx, l.x, l.y, lt, tref(sc, l.at, 0.05), false); },
  waterDrop(ctx, l, lt, sc) { K.waterDrop(ctx, l.x, l.y, lt, tref(sc, l.at), false); },
  waves(ctx, l, lt, sc) { if (lt > tref(sc, l.at) - 0.1) K.waves(ctx, l.x, l.y, lt, tref(sc, l.at), false); },
  pulseFlame(ctx, l, lt, sc) { K.pulseFlame(ctx, l.x, l.y, lt, tref(sc, l.at), tref(sc, l.flameAt), false); },
  zoneBar(ctx, l, lt, sc) { K.zoneBar(ctx, l.x, l.y, lt, tref(sc, l.at), false); },
  calendar(ctx, l, lt, sc) { sc_(ctx, l, () => K.calendar(ctx, 0, 0, lt, tref(sc, l.at), l.month, l.year, l.from)); },
  slider(ctx, l, lt, sc) { K.slider(ctx, l.x ?? CX, l.y, l.w || 560, lt, tref(sc, l.at), l.from ?? 0.9, l.to ?? 0.2, { steps: l.steps || 0, words: l.words || null, icons: l.icons || '', readout: !!l.readout }); },
  wordmark(ctx, l, lt, sc) { // k snaps upright at snapAt (SPEC); with `score` (VERDICT.md, 0–100): < 55 = WRECK, the k falls instead, and "SPEC SCORE n" rolls in under the logo
    const ts = l.snapAt !== undefined ? tref(sc, l.snapAt) : 1e9, wreck = l.score !== undefined && l.score < 55, y = l.y ?? 640, px = l.px || 108;
    const up = lt < ts ? 1 : wreck ? 1 + 2.2 * easeOut(prog(lt, ts, ts + 0.35)) : clamp(1 - K.spr(lt - ts, 18, 0.45), -0.15, 1);
    K.wordmark(ctx, l.x ?? CX, y, px, up, false, 1);
    if (l.score === undefined) return; const t0 = l.scoreAt !== undefined ? tref(sc, l.scoreAt) : ts - 0.35; if (lt < t0 - 0.05) return;
    K.label(ctx, 'SPEC SCORE', l.x ?? CX, y + px * 1.05, Math.round(px * 0.5), C.ink, { a: easeOut(prog(lt, t0, t0 + 0.25)), align: 'center' });
    K.counter(ctx, l.score, 0, lt, t0, l.x ?? CX, y + px * 2.45, Math.round(px * 1.35), wreck ? C.wreck : C.ember, { comma: false, dark: false });
  },
  loupe(ctx, l, lt, sc, R) { const r = R[l.of], im = IMG[l.img]; K.loupe(ctx, im, l.u * im.width, l.v * im.height, (l.zoom || 0.12) * im.width, l.x ?? CX, l.y ?? 720, l.r || 210, lt, tref(sc, l.at)); },
  motionLines(ctx, l, lt, sc, R) { if (l.screen) K.setScreen(l.screen); K.motionLines(ctx, R[l.of], lt, tref(sc, l.at)); },
  screenDim(ctx, l, lt, sc, R) { if (l.screen) K.setScreen(l.screen); const t0 = tref(sc, l.at); K.screenDim(ctx, R[l.of], (l.to ?? 0.5) * easeInOut(prog(lt, t0, t0 + 0.5))); },
  playIcon(ctx, l, lt, sc, R) { if (l.screen) K.setScreen(l.screen); K.playIcon(ctx, R[l.of], lt, tref(sc, l.at)); },
  connector(ctx, l, lt, sc) { sc_(ctx, l, () => K.connector(ctx, 0, 0, lt, tref(sc, l.at, 0.05), tref(sc, l.flipAt))); },
  speaker(ctx, l, lt, sc) { sc_(ctx, l, () => K.speaker(ctx, 0, 0, lt, tref(sc, l.at, 0.05), tref(sc, l.flipAt))); },
  cable(ctx, l, lt, sc) { sc_(ctx, l, () => K.cable(ctx, 0, 0, lt, tref(sc, l.at, 0.05), l.mode || 'hinge')); },
  usbc(ctx, l, lt, sc) { sc_(ctx, l, () => K.usbc(ctx, 0, 0, lt, tref(sc, l.at, 0.05), tref(sc, l.flipAt))); },
  lockScrews(ctx, l, lt, sc) { sc_(ctx, l, () => K.lockScrews(ctx, 0, 0, lt, tref(sc, l.at, 0.05))); },
  chipDie(ctx, l, lt, sc) { sc_(ctx, l, () => K.chipDie(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.fillAt ?? l.at, 0.2), { n: l.n, cols: l.cols, mode: l.mode, delidAt: l.delidAt === undefined ? null : tref(sc, l.delidAt), crackAt: l.crackAt === undefined ? null : tref(sc, l.crackAt) })); },
  ramStick(ctx, l, lt, sc) { sc_(ctx, l, () => K.ramStick(ctx, lt, tref(sc, l.at, 0.05), l.n || 4, { soldered: !!l.soldered, chips: l.chips || 8, litAt: l.litAt !== undefined ? tref(sc, l.litAt) : null, lockAt: l.lockAt !== undefined ? tref(sc, l.lockAt) : null, slot: l.slot !== false, label: l.label || '' })); },
  fan(ctx, l, lt, sc) { sc_(ctx, l, () => K.fan(ctx, lt, tref(sc, l.at, 0.05), { spinAt: l.spinAt === undefined ? undefined : tref(sc, l.spinAt), ring: !!l.ring, label: l.label || '' })); },
  gauge(ctx, l, lt, sc) { sc_(ctx, l, () => K.gauge(ctx, lt, tref(sc, l.at, 0.05), l.value / l.max, l.mark !== undefined ? l.mark / l.max : undefined, l.col ? col(l.col) : null, { steps: l.steps || 0, stepEvery: l.stepEvery || 0.32, ghost: l.ghost !== undefined ? l.ghost / l.max : null, ghostLabel: l.ghostLabel || '', ghostAt: l.ghostAt !== undefined ? tref(sc, l.ghostAt) : null, max: l.max, unit: l.unit || '', ends: !!l.ends })); },
  usbPort(ctx, l, lt, sc) { sc_(ctx, l, () => K.usbPort(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.crossAt))); },
  audioJack(ctx, l, lt, sc) { sc_(ctx, l, () => K.audioJack(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.crossAt))); },
  ruler(ctx, l, lt, sc) { sc_(ctx, l, () => K.ruler(ctx, lt, tref(sc, l.at, 0.05), l.w || 600, l.n || 15, { unit: l.unit || 'cm', vertical: !!l.vertical, mark: l.mark ?? null, markAt: l.markAt !== undefined ? tref(sc, l.markAt) : null, label: l.label || '' })); },
  reviewCard(ctx, l, lt, sc) { sc_(ctx, l, () => K.reviewCard(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.tickAt ?? l.at, 0.4), { stars: l.stars || 0, doubtAt: l.doubtAt !== undefined ? tref(sc, l.doubtAt) : null, label: l.label || '' })); },
  thermometer(ctx, l, lt, sc) { sc_(ctx, l, () => K.thermometer(ctx, lt, tref(sc, l.at, 0.05), l.level ?? 0.3)); },
  miniPc(ctx, l, lt, sc) { sc_(ctx, l, () => K.miniPc(ctx, lt, tref(sc, l.at, 0.05), { slim: !!l.slim, stack: l.stack || 0, every: l.every || 0.24, ledAt: l.ledAt !== undefined ? tref(sc, l.ledAt) : null, clusterAt: l.clusterAt !== undefined ? tref(sc, l.clusterAt) : null, label: l.label || '' })); },
  slash(ctx, l, lt, sc) { sc_(ctx, l, () => K.slash(ctx, lt, tref(sc, l.at), l.len || 300)); },
  consoleTower(ctx, l, lt, sc) { sc_(ctx, l, () => K.consoleTower(ctx, lt, tref(sc, l.at, 0.05), !!l.dark)); },
  dualTileChip(ctx, l, lt, sc) { sc_(ctx, l, () => K.dualTileChip(ctx, lt, tref(sc, l.at, 0.05), { joinAt: l.joinAt === undefined ? undefined : tref(sc, l.joinAt), linkAt: l.linkAt === undefined ? undefined : tref(sc, l.linkAt), fillAt: l.fillAt === undefined ? undefined : tref(sc, l.fillAt), labels: l.labels, cpu: l.cpu })); },
  sharedPool(ctx, l, lt, sc) { sc_(ctx, l, () => K.sharedPool(ctx, lt, tref(sc, l.at, 0.05), { level: l.level, fillAt: l.fillAt === undefined ? undefined : tref(sc, l.fillAt), label: l.label, split: l.split, mergeAt: l.mergeAt === undefined ? undefined : tref(sc, l.mergeAt), pipe: l.pipe, pipeAt: l.pipeAt === undefined ? undefined : tref(sc, l.pipeAt), names: l.names })); },
  coreGrid(ctx, l, lt, sc) { sc_(ctx, l, () => K.coreGrid(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.fillAt ?? l.at, 0.2), { cols: l.cols, rows: l.rows, w: l.w, h: l.h, keep: l.keep || 0, offAt: l.offAt !== undefined ? tref(sc, l.offAt) : null })); },
  gpuCard(ctx, l, lt, sc) { sc_(ctx, l, () => K.gpuCard(ctx, lt, tref(sc, l.at, 0.05), { label: l.label || '', spinAt: l.spinAt === undefined ? undefined : tref(sc, l.spinAt), glowAt: l.glowAt === undefined ? undefined : tref(sc, l.glowAt), plug: l.plug !== false, xrayAt: l.xrayAt === undefined ? undefined : tref(sc, l.xrayAt), sagAt: l.sagAt === undefined ? undefined : tref(sc, l.sagAt) })); },
  ssd(ctx, l, lt, sc) { sc_(ctx, l, () => K.ssd(ctx, lt, tref(sc, l.at, 0.05), { hotAt: l.hotAt === undefined ? undefined : tref(sc, l.hotAt), label: l.label || '', peelAt: l.peelAt === undefined ? undefined : tref(sc, l.peelAt), fakeAt: l.fakeAt === undefined ? undefined : tref(sc, l.fakeAt) })); },
  disc(ctx, l, lt, sc) { sc_(ctx, l, () => K.disc(ctx, lt, tref(sc, l.at, 0.05), l.r || 130)); },
  gameCase(ctx, l, lt, sc) { sc_(ctx, l, () => K.gameCase(ctx, lt, tref(sc, l.at, 0.05), l.openAt !== undefined ? tref(sc, l.openAt) : 1e9, l.cover ? IMG[l.cover] : null)); },
  dvdStack(ctx, l, lt, sc) { sc_(ctx, l, () => K.dvdStack(ctx, lt, tref(sc, l.at, 0.05), l.n || 45)); },
  downloadBar(ctx, l, lt, sc) { sc_(ctx, l, () => K.downloadBar(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.fillAt ?? l.at, 0.2), l.to ?? 1, l.w || 760)); },
  clip(ctx, l, lt, sc, R) { // official clip (≤ 3 s, muted): full-bleed by default (= fullbleed with clip), or mode "cutout" = PNG frames with alpha as a moving cut-out
    if (l.mode !== 'cutout') return DRAWERS.fullbleed(ctx, { ...l, clip: l.name, img: undefined }, lt, sc, R);
    const r = K.product(ctx, clipFrame(l, lt, sc), l.x ?? CX, l.y ?? 900, l.w || 700, { lt, t0: tref(sc, l.show ?? l.at, 0), seed: l.seed ?? 0.3 }); if (l.id) R[l.id] = r; return r;
  },
  miniLedStack(ctx, l, lt, sc) { sc_(ctx, l, () => K.miniLedStack(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, labels: l.labels !== false, litAt: l.litAt !== undefined ? tref(sc, l.litAt) : null })); },
  oledStack(ctx, l, lt, sc) { sc_(ctx, l, () => K.oledStack(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, layers: l.layers || 1, layer2At: l.layer2At !== undefined ? tref(sc, l.layer2At) : null, touch: !!l.touch, crackAt: l.crackAt !== undefined ? tref(sc, l.crackAt) : null, labels: l.labels !== false, offAt: l.offAt !== undefined ? tref(sc, l.offAt) : null })); },
  starScreen(ctx, l, lt, sc) { sc_(ctx, l, () => K.starScreen(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 820, bloomAt: l.bloomAt !== undefined ? tref(sc, l.bloomAt) : null, offAt: l.offAt !== undefined ? tref(sc, l.offAt) : null, zones: !!l.zones })); },
  fingerTap(ctx, l, lt, sc) { sc_(ctx, l, () => K.fingerTap(ctx, lt, tref(sc, l.at, 0.05), { tapAt: l.tapAt !== undefined ? tref(sc, l.tapAt) : null })); },
  chapterCard(ctx, l, lt, sc) { sc_(ctx, l, () => K.chapterCard(ctx, lt, tref(sc, l.at, 0), { n: l.n, title: l.title, hold: l.hold ?? 1.5 })); },
  scoreTable(ctx, l, lt, sc) { sc_(ctx, l, () => K.scoreTable(ctx, lt, l.rows.map(r => ({ ...r, at: tref(sc, r.at) })), { w: l.w || 1100, total: l.total ?? null, totalAt: l.totalAt !== undefined ? tref(sc, l.totalAt) : null })); },
  keyRing(ctx, l, lt, sc) { sc_(ctx, l, () => K.keyRing(ctx, lt, tref(sc, l.at, 0.05), { lostAt: l.lostAt !== undefined ? tref(sc, l.lostAt) : null, tag: !!l.tag })); },
  trackerPing(ctx, l, lt, sc) { sc_(ctx, l, () => K.trackerPing(ctx, lt, tref(sc, l.at, 0.05), { label: l.label || '', dim: !!l.dim })); },
  simCard(ctx, l, lt, sc) { sc_(ctx, l, () => K.simCard(ctx, lt, tref(sc, l.at, 0.05), { crossAt: l.crossAt !== undefined ? tref(sc, l.crossAt) : null, label: l.label || '' })); },
  crowdFind(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.crowdFind(ctx, lt, tref(sc, l.at, 0.05), { passAt: o('passAt'), empty: !!l.empty, waitAt: o('waitAt'), label: l.label || '' })); },
  filmSlide(ctx, l, lt, sc) { sc_(ctx, l, () => K.filmSlide(ctx, lt, tref(sc, l.at, 0.05), { beamAt: l.beamAt !== undefined ? tref(sc, l.beamAt) : null })); },
  coinCell(ctx, l, lt, sc) { sc_(ctx, l, () => K.coinCell(ctx, lt, tref(sc, l.at, 0.05), { swapAt: l.swapAt !== undefined ? tref(sc, l.swapAt) : null, label: l.label || '' })); },
  trackerDisc(ctx, l, lt, sc) { sc_(ctx, l, () => K.trackerDisc(ctx, lt, tref(sc, l.at, 0.05))); },
  frameStrip(ctx, l, lt, sc) { sc_(ctx, l, () => K.frameStrip(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, hz: l.hz || 1100, label: l.label || '', n: l.n || 4, k: l.k || 0.32, hzTo: l.hzTo ?? null, slowAt: l.slowAt !== undefined ? tref(sc, l.slowAt) : null, labelTo: l.labelTo ?? null, mark: l.mark || '', markAt: l.markAt !== undefined ? tref(sc, l.markAt) : null, uneven: l.uneven || null, unevenAt: l.unevenAt !== undefined ? tref(sc, l.unevenAt) : null })); },
  tabletOutline(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.tabletOutline(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 620, view: l.view || 'front', screen: l.screen || '', label: l.label || '', folioAt: o('folioAt'), standFail: !!l.standFail, failAt: o('failAt'), ramAt: o('ramAt'), ram: l.ram || 64, ssdAt: o('ssdAt'), flat: !!l.flat })); },
  laptopOutline(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.laptopOutline(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 560, label: l.label || '', screen: l.screen || '', chargeAt: o('chargeAt'), cable: l.cable || null, mark: l.mark || '', markAt: o('markAt') })); },
  pixelGrid(ctx, l, lt, sc) { sc_(ctx, l, () => K.pixelGrid(ctx, lt, tref(sc, l.at, 0.05), { size: l.size || 340, gap: l.gap ?? 120, quarterAt: l.quarterAt !== undefined ? tref(sc, l.quarterAt) : null, labels: l.labels || ['2560×1440', '1280×720'] })); },
  monitorOutline(ctx, l, lt, sc) { sc_(ctx, l, () => K.monitorOutline(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 420, label: l.label || '' })); },
  focusFrame(ctx, l, lt, sc) { sc_(ctx, l, () => K.focusFrame(ctx, lt, tref(sc, l.at, 0.05), { size: l.size || 220, moveAt: l.moveAt !== undefined ? tref(sc, l.moveAt) : null, dx: l.dx || 0, dy: l.dy || 0, exposure: l.exposure !== false })); },
  viewfinderPhone(ctx, l, lt, sc) { sc_(ctx, l, () => K.viewfinderPhone(ctx, lt, tref(sc, l.at, 0.05), { h: l.h || 900 })); },
  tyreGauge(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.tyreGauge(ctx, lt, tref(sc, l.at, 0.05), { r: l.r || 220, max: l.max || 150, low: l.low ?? 25, from: l.from ?? 0, value: l.value ?? 0, moveAt: o('moveAt'), dur: l.dur || 0.9, readout: !!l.readout, unit: l.unit || 'PSI', label: l.label || '', ticks: l.ticks || [0, 150] })); },
  carSocket(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.carSocket(ctx, lt, tref(sc, l.at, 0.05), { plugAt: o('plugAt'), label: l.label || '' })); },
  tyreNail(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.tyreNail(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 820, nailAt: o('nailAt'), leakAt: o('leakAt'), inAt: o('inAt'), label: l.label || '' })); },
  satelliteOrbit(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.satelliteOrbit(ctx, lt, tref(sc, l.at, 0.05), { deployAt: o('deployAt'), sunAt: o('sunAt'), orbit: l.orbit !== false, globe: !!l.globe, chip: !!l.chip, parked: !!l.parked, label: l.label || '', dark: !!l.dark })); },
  serverRack(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.serverRack(ctx, lt, tref(sc, l.at, 0.05), { h: l.h || 860, w: l.w || 340, trays: l.trays || 9, shrinkAt: o('shrinkAt'), shrinkTo: l.shrinkTo || 1 / 3, gap: l.gap || 420, labels: l.labels || [], cables: !!l.cables, cutAt: o('cutAt'), midplaneAt: o('midplaneAt'), dark: !!l.dark })); },
  radiatorUnfold(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.radiatorUnfold(ctx, lt, tref(sc, l.at, 0.05), { n: l.n || 3, unfoldAt: o('unfoldAt'), flowAt: o('flowAt'), heatAt: o('heatAt'), label: l.label || '', dark: !!l.dark })); },
  customsGate(ctx, l, lt, sc) { sc_(ctx, l, () => K.customsGate(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 760, dropAt: l.dropAt !== undefined ? tref(sc, l.dropAt) : null, label: l.label || '' })); },
  phoneOutline(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.phoneOutline(ctx, lt, tref(sc, l.at, 0.05), { h: l.h || 560, label: l.label || '', size: l.size || '', screen: l.screen || '', mark: l.mark || '', markAt: o('markAt'), alertAt: o('alertAt'), alert: l.alert || '', buzzAt: o('buzzAt') ?? o('alertAt'), cam: l.cam || 'punch', chargeAt: o('chargeAt'), rec: l.rec || '', fillAt: o('fillAt'), chat: l.chat || '', hlAt: o('hlAt') })); },
  ventGrid(ctx, l, lt, sc) { sc_(ctx, l, () => K.ventGrid(ctx, lt, tref(sc, l.at, 0.05), tref(sc, l.litAt ?? l.at, 0.3), { cols: l.cols, rows: l.rows, size: l.size, label: l.label || '', dur: l.dur })); },
  tokenStream(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.tokenStream(ctx, lt, tref(sc, l.at, 0.05), { words: l.words, every: l.every, w: l.w, h: l.h, label: l.label || '', prompt: l.prompt !== false, startAt: o('startAt') })); },
  hbmPipe(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.hbmPipe(ctx, lt, tref(sc, l.at, 0.05), { labels: l.labels, width: l.width, widenAt: o('widenAt'), widenTo: l.widenTo, narrowAt: o('narrowAt'), narrowTo: l.narrowTo, hlAt: o('hlAt'), label: l.label || '', stackLabel: l.stackLabel || 'HBM' })); },
  chefFridge(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.chefFridge(ctx, lt, tref(sc, l.at, 0.05), { dist: l.dist, walkAt: o('walkAt'), trip: l.trip, moveAt: o('moveAt'), waitAt: o('waitAt'), counter: l.counter !== false })); },
  prefillDecodeSplit(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.prefillDecodeSplit(ctx, lt, tref(sc, l.at, 0.05), { linkAt: o('linkAt'), promptAt: o('promptAt'), handAt: o('handAt'), tokensAt: o('tokensAt'), sdk: l.sdk || '', every: l.every })); },
  paramCloud(ctx, l, lt, sc) { sc_(ctx, l, () => K.paramCloud(ctx, lt, tref(sc, l.at, 0.05), { n: l.n, r: l.r, label: l.label || '', dur: l.dur })); },
  watchOutline(ctx, l, lt, sc) { sc_(ctx, l, () => K.watchOutline(ctx, lt, tref(sc, l.at, 0.05), { size: l.size || 420, label: l.label || '', screen: l.screen || '', shape: l.shape || 'round' })); },
  convoBuffer(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.convoBuffer(ctx, lt, tref(sc, l.at, 0.05), { mode: l.mode || 'rewind', seconds: l.seconds || 15, captureAt: o('captureAt'), summaryAt: o('summaryAt'), alertAt: o('alertAt'), muteAt: o('muteAt'), who: l.who || 'wearer', label: l.label || '' })); },
  sweater(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.sweater(ctx, lt, tref(sc, l.at, 0.05), { size: l.size || 520, col: l.col || '#E9A27C', n: l.n || 16, shaveAt: o('shaveAt'), sweep: l.sweep || 0.9, split: !!l.split, clean: !!l.clean, label: l.label || '' })); },
  keyboardFull(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.keyboardFull(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, waveAt: o('waveAt'), mouse: !!l.mouse, receiver: !!l.receiver, linkAt: o('linkAt'), label: l.label || '' })); },
  mouseFold(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.mouseFold(ctx, lt, tref(sc, l.at, 0.05), { len: l.len || 620, foldAt: o('foldAt'), unfoldAt: o('unfoldAt'), label: l.label || '' })); },
  latencyPipeline(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.latencyPipeline(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 1500, steps: (l.steps || []).map(t => tref(sc, t)), queue: l.queue ?? 2, queueTo: l.queueTo ?? null, queueAt: o('queueAt'), oldAt: o('oldAt'), drawAt: o('drawAt'), latestAt: o('latestAt'), warpAt: o('warpAt'), jitAt: o('jitAt'), jit: l.jit || 'JUST IN TIME', hl: (l.hl || []).map(t => tref(sc, t)), frame: l.frame ? IMG[l.frame] : null })); },
  frameWarpShift(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.frameWarpShift(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, img: l.img ? IMG[l.img] : null, shiftAt: o('shiftAt'), dx: l.dx ?? 0.12, tilt: l.tilt || 0, holes: !!l.holes, fillAt: o('fillAt'), cross: !!l.cross, ghost: !!l.ghost, label: l.label || '', old: l.old !== false })); },
  inpaintFill(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.inpaintFill(ctx, lt, tref(sc, l.at, 0.05), { img: l.img ? IMG[l.img] : null, fillAt: o('fillAt'), labels: l.labels || undefined })); },
  vrHeadset(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.vrHeadset(ctx, lt, tref(sc, l.at, 0.05), { turnAt: o('turnAt'), img: l.img ? IMG[l.img] : null, label: l.label || '' })); },
  mmoMouse(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.mmoMouse(ctx, lt, tref(sc, l.at, 0.05), { view: l.view || 'side', len: l.len || 560, buttonsAt: o('buttonsAt'), weightsAt: o('weightsAt'), configs: l.configs || 5, dockAt: o('dockAt'), hand: !!l.hand, handAt: o('handAt'), lenLabel: l.lenLabel || '', counter: l.counter !== false, label: l.label || '' })); },
  cursorSweep(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.cursorSweep(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 860, moveAt: o('moveAt'), dur: l.dur || 1.5, laps: l.laps ?? 33.9, pxLabel: l.pxLabel || '1,920 PX', inLabel: l.inLabel || '1 IN', res: l.res || '1080P' })); },
  pollingDots(ctx, l, lt, sc) { sc_(ctx, l, () => K.pollingDots(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, rowGap: l.rowGap || 230, speed: l.speed || 420, rows: (l.rows || []).map(r => ({ ...r, at: tref(sc, r.at ?? l.at ?? 0.05) })) })); },
  homepodMini(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.homepodMini(ctx, lt, tref(sc, l.at, 0.05), { col: l.col || 'green', listenAt: o('listenAt'), limitAt: o('limitAt'), resumeAt: o('resumeAt'), glow: l.glow ?? 1, cable: l.cable !== false, label: l.label || '' })); },
  testPattern(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.testPattern(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 820, judder: l.judder || 0, judderAt: o('judderAt'), fixAt: o('fixAt'), greyAt: o('greyAt'), scanAt: o('scanAt'), matchAt: o('matchAt'), missAt: o('missAt'), content: l.content || 'square', movieAt: o('movieAt'), label: l.label || '', stand: l.stand !== false })); },
  firmwareLine(ctx, l, lt, sc) { sc_(ctx, l, () => K.firmwareLine(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 920, lines: l.lines || [], typeAt: l.typeAt !== undefined ? tref(sc, l.typeAt) : null, cps: l.cps || 32, hl: l.hl || [], hiliteAt: l.hiliteAt !== undefined ? tref(sc, l.hiliteAt) : null, title: l.title || 'firmware strings', label: l.label || '', wrap: l.wrap || 0 })); },
  shieldLock(ctx, l, lt, sc) { sc_(ctx, l, () => K.shieldLock(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 360, lockAt: l.lockAt !== undefined ? tref(sc, l.lockAt) : null, label: l.label || '' })); },
  houseOutline(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.houseOutline(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 860, tickAt: o('tickAt'), label: l.label || '' })); },
  speakerCube(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.speakerCube(ctx, lt, tref(sc, l.at, 0.05), { pulseAt: o('pulseAt'), rgbOffAt: o('rgbOffAt'), waves: l.waves !== false, label: l.label || '' })); },
  splashTest(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.splashTest(ctx, lt, tref(sc, l.at, 0.05), { okAt: o('okAt'), dunkAt: o('dunkAt'), label: l.label || '' })); },
  magSnap(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.magSnap(ctx, lt, tref(sc, l.at, 0.05), { h: l.h || 620, kind: l.kind || 'ssd', col: l.col || null, snapAt: o('snapAt'), fail: !!l.fail, caseAt: o('caseAt'), tickAt: o('tickAt'), side: l.side || 1, label: l.label || '' })); },
  dropTest(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.dropTest(ctx, lt, tref(sc, l.at, 0.05), { h: l.h || 900, m: l.m || 2, dropAt: o('dropAt'), tickAt: o('tickAt'), label: l.label || '' })); },
  thinSide(ctx, l, lt, sc) { sc_(ctx, l, () => K.thinSide(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 640, t: l.t || 46, clampAt: l.clampAt !== undefined ? tref(sc, l.clampAt) : null, label: l.label || '', mm: l.mm ?? null })); },
  magnetQ(ctx, l, lt, sc) { sc_(ctx, l, () => K.magnetQ(ctx, lt, tref(sc, l.at, 0.05))); },
  bladeWheel(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.bladeWheel(ctx, lt, tref(sc, l.at, 0.05), { size: l.size || 420, n: l.n || 6, countAt: o('countAt'), spinAt: o('spinAt'), label: l.label || '' })); },
  earWaves(ctx, l, lt, sc) { sc_(ctx, l, () => K.earWaves(ctx, lt, tref(sc, l.at, 0.05))); },
  lightBeam(ctx, l, lt, sc) { sc_(ctx, l, () => K.lightBeam(ctx, lt, tref(sc, l.at, 0.05), { len: l.len || 700, angle: l.angle || 0, spread: l.spread || 0.36, level: l.level || 3, steps: l.steps ? l.steps.map(x => tref(sc, x)) : null, flickerAt: l.flickerAt !== undefined ? tref(sc, l.flickerAt) : null, ticks: !!l.ticks })); },
  mountainSunrise(ctx, l, lt, sc) { sc_(ctx, l, () => K.mountainSunrise(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 900, riseAt: l.riseAt !== undefined ? tref(sc, l.riseAt) : null, dur: l.dur || 1.4 })); },
  photoStack(ctx, l, lt, sc) { sc_(ctx, l, () => K.photoStack(ctx, lt, tref(sc, l.at, 0.05), { n: l.n || 12 })); },
  crossMark(ctx, l, lt, sc) { sc_(ctx, l, () => K.crossMark(ctx, lt, tref(sc, l.at, 0.05))); },
  rotorSpin(ctx, l, lt, sc) { sc_(ctx, l, () => K.rotorSpin(ctx, lt, tref(sc, l.at, 0.05), { r: l.r || 200, spinAt: l.spinAt !== undefined ? tref(sc, l.spinAt) : null, label: l.label || '' })); },
  serialPlate(ctx, l, lt, sc) { sc_(ctx, l, () => K.serialPlate(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 700, num: l.num || '___', total: l.total || '???', scrambleAt: l.scrambleAt !== undefined ? tref(sc, l.scrambleAt) : null, dur: l.dur || 1.2, label: l.label || 'LIMITED EDITION' })); },
  billStack(ctx, l, lt, sc) { sc_(ctx, l, () => K.billStack(ctx, lt, tref(sc, l.at, 0.05), { n: l.n || 3, label: l.label || '', plus: !!l.plus, plusAt: l.plusAt !== undefined ? tref(sc, l.plusAt) : null, w: l.w || 560, every: l.every || 0.22, arrow: !!l.arrow })); },
  colorSwatchRow(ctx, l, lt, sc) { sc_(ctx, l, () => K.colorSwatchRow(ctx, lt, tref(sc, l.at, 0.05), { colors: l.colors, ring: l.ring ?? -1, ringAt: l.ringAt !== undefined ? tref(sc, l.ringAt) : null, r: l.r || 46, gap: l.gap ?? 44, eq: !!l.eq, price: l.price || '', priceAt: l.priceAt !== undefined ? tref(sc, l.priceAt) : null })); },
  bundleBox(ctx, l, lt, sc) { sc_(ctx, l, () => K.bundleBox(ctx, lt, tref(sc, l.at, 0.05), { w: l.w || 620, h: l.h || 560, items: (l.items || []).map(n => IMG[n]), label: l.label ?? 'BUNDLE ONLY', closeAt: l.closeAt !== undefined ? tref(sc, l.closeAt) : null, lockAt: l.lockAt !== undefined ? tref(sc, l.lockAt) : null })); },
  finePrint(ctx, l, lt, sc) { sc_(ctx, l, () => K.finePrint(ctx, lt, tref(sc, l.at, 0.05), { claim: l.claim || 'UP TO 2×*', note: l.note || '*WITH\nDLSS 4', zoomAt: l.zoomAt !== undefined ? tref(sc, l.zoomAt) : null, w: l.w || 780, h: l.h || 520 })); },
  aioPump(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.aioPump(ctx, lt, tref(sc, l.at, 0.05), { squeezeAt: o('squeezeAt'), crackAt: o('crackAt'), leakAt: o('leakAt'), swapAt: o('swapAt'), cracked: !!l.cracked, col: l.col || 'black', label: l.label || '', arrows: l.arrows !== false })); },
  ln2Pot(ctx, l, lt, sc) { sc_(ctx, l, () => K.ln2Pot(ctx, lt, tref(sc, l.at, 0.05), { pourAt: l.pourAt !== undefined ? tref(sc, l.pourAt) : null, label: l.label || '', frost: l.frost !== false })); },
  questionStamp(ctx, l, lt, sc) { sc_(ctx, l, () => K.questionStamp(ctx, lt, tref(sc, l.at, 0.05))); },
  arrowPointer(ctx, l, lt, sc) { sc_(ctx, l, () => K.arrowPointer(ctx, lt, tref(sc, l.at, 0.05), l.angle || 0)); },
  poster(ctx, l, lt, sc) { if (l.until !== undefined && lt >= tref(sc, l.until)) return; if (LONG) { ctx.save(); ctx.scale(W / 1280, W / 1280); POSTER.draw(ctx, 'thumb', cues.thumb, l.variant || 'a', IMG, K, { lt: lt + 9, bg: false }); ctx.restore(); } else POSTER.draw(ctx, 'cover', cues.thumb, l.variant || 'a', IMG, K, { lt: lt + 9, bg: false }); }, // frame 1 = cover (§9)
  speechBubble(ctx, l, lt, sc) { sc_(ctx, l, () => K.speechBubble(ctx, lt, tref(sc, l.at, 0.05), { choices: l.choices || null, text: l.text || '', wavy: !!l.wavy, w: l.w || 520, h: l.h || 200, tail: l.tail || 'left' })); },
  sleepMoon(ctx, l, lt, sc) { sc_(ctx, l, () => K.sleepMoon(ctx, lt, tref(sc, l.at, 0.05), { n: l.n || 5, dotsAt: tref(sc, l.dotsAt ?? 0.4), labels: l.labels || [], gap: l.gap || 170 })); },
  progressPips(ctx, l, lt, sc) { sc_(ctx, l, () => K.progressPips(ctx, lt, tref(sc, l.at, 0.05), { n: l.n ?? 4, r: l.r || 46, gap: l.gap || 150, fills: (l.fills || []).map((f) => f == null ? null : tref(sc, f)), last: l.last ?? '?', labels: l.labels || null })); },
  rankBadge(ctx, l, lt, sc) { sc_(ctx, l, () => K.rankBadge(ctx, lt, tref(sc, l.at, 0.05), { n: l.n ?? 1, r: l.r || 90, gold: l.gold !== false, pulseAt: l.pulseAt !== undefined ? tref(sc, l.pulseAt) : null, dim: !!l.dim })); },
  retractCable(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.retractCable(ctx, lt, tref(sc, l.at, 0.05), { pullAt: o('pullAt'), backAt: o('backAt'), len: l.len || 400, cm: l.cm ?? 100, scale: l.scale !== false, label: l.label || '' })); },
  dacDongle(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.dacDongle(ctx, lt, tref(sc, l.at, 0.05), { gold: !!l.gold, goldAt: o('goldAt'), glowAt: o('glowAt'), wavesAt: o('wavesAt'), dense: l.dense || 1, mode: l.mode || '', splitAt: o('splitAt'), label: l.label || '', flip: !!l.flip })); },
  earbudsCase(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.earbudsCase(ctx, lt, tref(sc, l.at, 0.05), { openAt: o('openAt'), liftAt: o('liftAt'), micsAt: o('micsAt'), mics: l.mics || 0, label: l.label || '', col: l.col || '#FFFFFF', dark: !!l.dark })); },
  gamepad(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.gamepad(ctx, lt, tref(sc, l.at, 0.05), { col: l.col || 'white', pressAt: o('pressAt'), label: l.label || '' })); },
  soldOutShelf(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.soldOutShelf(ctx, lt, tref(sc, l.at, 0.05), { n: l.n || 4, w: l.w || 840, emptyAt: o('emptyAt'), every: l.every || 0.18, soldAt: o('soldAt'), label: l.label || 'SOLD OUT' })); },
  dbMeter(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.dbMeter(ctx, lt, tref(sc, l.at, 0.05), { value: l.value || 0, max: l.max || 40, fillAt: o('fillAt'), toValue: l.toValue ?? null, toAt: o('toAt'), ghost: l.ghost ?? null, ghostAt: o('ghostAt'), cross: !!l.cross, crossAt: o('crossAt'), label: l.label || '', unit: l.unit || 'dB', ends: !!l.ends })); },
  wiredHeadphones(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.wiredHeadphones(ctx, lt, tref(sc, l.at, 0.05), { plug: l.plug || [380, 420], plugAt: o('plugAt'), heartAt: o('heartAt'), label: l.label || '' })); },
  aaCell(ctx, l, lt, sc) { const o = k => l[k] !== undefined ? tref(sc, l[k]) : null; sc_(ctx, l, () => K.aaCell(ctx, lt, tref(sc, l.at, 0.05), { plugAt: o('plugAt'), fillAt: o('fillAt'), to: l.to ?? 1, label: l.label || '', pct: l.pct !== false })); },
  appTile(ctx, l, lt, sc) { sc_(ctx, l, () => K.appTile(ctx, lt, tref(sc, l.at, 0.05), { label: l.label || '' })); },
  pill(ctx, l, lt, sc) { const t0 = tref(sc, l.at, 0); if (lt < t0) return; const e = K.spr(lt - t0, 16, 0.55), k = lerp(0.7, 1, e); ctx.save(); ctx.globalAlpha *= clamp(e * 1.6); ctx.translate(l.x, l.y + (1 - e) * 20); ctx.scale(k, k); K.pill2(ctx, -l.w / 2, -l.h / 2, l.w, l.h, col(l.fill || 'ink'), { lt, t0 }); K.label(ctx, l.text, 0, (l.px || 64) * 0.35, l.px || 64, col(l.col || 'mari'), { room: l.w - 44 }); ctx.restore(); }, // v2: springs in (0.7 → 1, rises), text shrinks to fit the pill
};
function sc_(ctx, l, fn) { ctx.save(); ctx.translate(l.x ?? CX, l.y); ctx.scale(l.s || 1, l.s || 1); fn(); ctx.restore(); } // repair.js diagrams: x, y, s (scale)
const clipIdx = (l, lt, sc) => { const n = l.clip || l.name, fr = CLIPS[n]; if (!fr || !fr.length) throw new Error('missing clip ' + n + ' (render/tools/clip_frames.sh)'); return clamp(Math.floor((lt - tref(sc, l.at, 0)) * FPS * (l.rate || 1)), 0, fr.length - 1); };
function clipFrame(l, lt, sc) { const n = l.clip || l.name, i = clipIdx(l, lt, sc), c = CLIPIMG[n]; if (c[i]) return c[i]; // holds frame 0 before `at`, last frame after
  let b = 0; for (const k in c) if (Math.abs(k - i) < Math.abs(b - i)) b = +k; return c[b]; } // not prefetched (hero probe): nearest loaded frame
async function prefetch(t) { // load the clip frames needed around t, drop the rest (keeps memory flat: ~8 MB per 1080p frame)
  const s = sceneAt(t), need = {};
  for (const sc of [S[s.i - 1], s, S[s.i + 1]].filter(Boolean)) for (const l of sc.layers || []) { const n = l.clip || (l.type === 'clip' ? l.name : null); if (!n) continue;
    for (const dt of [-FR, 0, FR]) { const i = clipIdx(l, t + dt - sc.start, sc); (need[n] = need[n] || new Set()).add(i); } }
  for (const n in need) for (const i of need[n]) if (!CLIPIMG[n][i]) CLIPIMG[n][i] = await L.loadImage(CLIPS[n][i]);
  for (const n in CLIPIMG) for (const k of Object.keys(CLIPIMG[n])) if (+k !== 0 && +k !== CLIPS[n].length - 1 && !(need[n] && need[n].has(+k))) delete CLIPIMG[n][k];
}
function flag(sc, issue) { if (RECORD) ISSUES.push({ t: +CUR_T.toFixed(2), scene: sc.i, issue }); }
// scrim bands behind the scene's text layers visible at lt (headline, number, label, pill, stamp)
function autoScrims(sc, lt) {
  const out = [];
  for (const l of sc.layers || []) { if (l.show !== undefined && lt < tref(sc, l.show)) continue; if (l.hide !== undefined && lt >= tref(sc, l.hide)) continue;
    if (l.type === 'headline') { if (l.until !== undefined && lt >= tref(sc, l.until)) continue; const m = K.headline(dummy, l.text, 9, false, { t0: 0, y: l.y ?? 300, maxW: l.maxW }); if (m) out.push([(l.y ?? 300) - 30, m.bottom + 20]); }
    else if (l.type === 'number') { const px = l.px || 158; out.push([(l.y ?? 470) - px * 0.85, (l.y ?? 470) + px * 0.2]); }
    else if (l.type === 'label') { const px = l.px || 72; out.push([l.y - px * 0.85, l.y + px * 0.25]); }
    else if (l.type === 'pill') out.push([l.y - l.h / 2 - 10, l.y + l.h / 2 + 10]);
    else if (l.type === 'stamp') { const px = l.px || 112; out.push([(l.y ?? 600) - px * 0.75, (l.y ?? 600) + px * 0.75]); } }
  out.sort((a, b) => a[0] - b[0]); const m = []; for (const b of out) { const p = m[m.length - 1]; if (p && b[0] <= p[1] + 60) p[1] = Math.max(p[1], b[1]); else m.push([...b]); } return m;
}
function anchorXY(l, R) { if (l.of) { const r = R[l.of]; return [r.x0 + r.w * l.u, r.y0 + r.h * l.v]; } return [l.x, l.y]; }

// ---------- timeline ----------
const S = cues.scenes.map((s, i) => ({ ...s, i }));
S.forEach((s, i) => {
  if (s.endcard) { s.w0 = words.length - 1; s.start = words[words.length - 1].end + 0.3; return; }
  const li = words.findIndex(w => w.line === s.line); if (li < 0) throw new Error('no words for line ' + s.line);
  s.w0 = li; if (s.from) { const [fw, fn] = Array.isArray(s.from) ? s.from : [s.from, 0]; for (let k = 0; k <= fn; k++) s.w0 = wIdx(fw, k ? s.w0 + 1 : li); } /* from: "word" or ["word", nth] */ s.start = i === 0 ? 0 : words[s.w0].start - (s.from ? 0.12 : 0.15);
});
S.forEach((s, i) => { s.end = i < S.length - 1 ? S[i + 1].start : DURATION; s.dur = s.end - s.start; });
const LOOP_BACK = LONG ? 0 : 0.35; // long videos hold the end card (no loop back to frame 1)
// SFX: defaults per component + explicit scene sfx
function sfxTimes(s, l, key) {
  if (key === 'land') return [tref(s, l.at, 0) + 0.33];
  if (key === 'pins') return (l.pins || []).map(p => tref(s, p));
  if (key === 'fills') return (l.fills || []).filter(f => f != null).map(f => tref(s, f));
  if (key === 'bars') return l.items.map(b => tref(s, b.at, 0.1));
  if (key === 'rows') return l.rows.map(r => tref(s, r.at) + 0.6);
  const m = key.match(/^(\w+)(?:\+([\d.]+))?$/); if (m[1] !== 'at' && l[m[1]] === undefined) return []; // optional trigger not set: no SFX
  const base = l[m[1]] !== undefined ? tref(s, l[m[1]]) : 0; return [base + Number(m[2] || 0)];
}
const TR_SFX = { matchCut: [['move', 0.35]], zoomThrough: [['whoosh', 0.5]], whipVertical: [['whoosh', 0.55]], maskWipe: [['wipe', 0.45]], objectMorph: [['zip', 0.3], ['move', 0.3]], splitReveal: [['swish', 0.5], ['whoosh', 0.3]], flashSweep: [['whoosh', 0.45], ['shimmer', 0.45]], crackSplit: [['scratch', 0.5], ['thud', 0.6]], xrayScan: [['zip', 0.45], ['shimmer', 0.4]] }; // same as K.TRANSITION.SFX
const EV = [];
S.forEach((s, i) => {
  for (const l of s.layers || []) for (const [key, kind, g] of (l.sfx === false ? [] : SFX_DEFAULT[l.type] || [])) for (const t of sfxTimes(s, l, key)) if (t >= 0 && t < s.dur) EV.push({ t: +(s.start + t).toFixed(3), kind, gain: g });
  for (const e of s.sfx || []) EV.push({ t: +(s.start + tref(s, e.at)).toFixed(3), kind: e.kind, gain: e.gain ?? 0.4 });
  if (s.shake) EV.push({ t: +(s.start + tref(s, s.shake)).toFixed(3), kind: 'thud', gain: 1.0 });
});
if (LOOP_BACK) EV.push({ t: +(DURATION - LOOP_BACK).toFixed(3), kind: 'cut', gain: 0.3 });
for (const e of PLAN) if (e.sfx) EV.push({ t: CUE[e.cue], kind: e.sfx, gain: e.gain ?? 0.5 });
const COUNTERS = [];
S.forEach(s => (s.layers || []).filter(l => l.type === 'number').forEach(l => { const land = tref(s, l.at, 0) + 0.33, end = l.until !== undefined ? tref(s, l.until) : s.dur; COUNTERS.push({ name: `${l.prefix || ''}${l.value}${l.unit ? ' ' + l.unit : ''}`, land: +(s.start + land).toFixed(2), hold: +(Math.min(end, s.dur) - land).toFixed(2) }); }));

// ---------- compositor ----------
const isDarkHex = h => { const c = h.replace('#', ''); const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16); return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 90; };
// ---------- camera + depth (PRODUCTION_SPEC §10) ----------
// cam = { z, zx, zy, tx, ty, dy }: translate(tx, ty) · scale(z) · translate(−zx, −zy) on the whole scene (transitions);
// dy moves each layer by its parallax depth. Every hold also pushes in slowly: products 2.2 %, objects 1.2 %, photos
// by their own `push`; text stays locked (legibility + margins). Layers with `hide` (and headlines / numbers with
// `until`) ease out over the last 0.2 s instead of vanishing.
const TEXT_T = new Set(['headline', 'number', 'label', 'pill', 'stamp', 'wordmark', 'poster', 'chapterCard', 'scoreTable']);
const PAR = l => l.type === 'fullbleed' || l.type === 'clip' ? 0.85 : l.type === 'product' ? 1 : TEXT_T.has(l.type) ? 1.25 : 1.1;
const PUSH = l => l.type === 'fullbleed' || l.type === 'clip' || l.push || l.camera === false ? 0 : (l.type === 'product' || l.of || l.under) ? 0.022 : TEXT_T.has(l.type) ? 0 : 0.012;
const CAM0 = { z: 1, zx: W / 2, zy: H / 2, tx: W / 2, ty: H / 2, dy: 0 }, EXIT = 0.2;
function drawLayer(ctx, s, l, lt, R, cam = CAM0) {
  ctx.save();
  const k = PUSH(l); if (k) { let z = 1 + k * easeInOut(clamp(lt / Math.max(1, s.dur)));
    if (l.type === 'product' && IMG[l.img]) { // push-in clamped so the product never reaches the safe space (owner 2026-11-30)
      const w = Math.max(l.w, l.move?.w ?? 0), h = w * IMG[l.img].height / IMG[l.img].width, cx0 = W / 2, cy0 = H * 0.55, x0 = l.x - w / 2, x1 = l.x + w / 2, y0 = l.y - h / 2, y1 = l.y + h / 2;
      for (const [d, lim] of [[cx0 - x0, cx0 - MARGIN], [x1 - cx0, W - MARGIN - cx0], [cy0 - y0, cy0 - TOP], [y1 - cy0, H - BOTTOM - EDGE - cy0]]) if (d > 0) z = Math.min(z, Math.max(1, lim / d)); } ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.55); }
  if (cam.dy) ctx.translate(0, cam.dy * PAR(l));
  const end = l.hide !== undefined ? tref(s, l.hide) : (l.until !== undefined && (l.type === 'headline' || l.type === 'number')) ? tref(s, l.until) : null;
  if (end !== null && lt > end - EXIT && !CHECK) { const q = easeInOut((lt - (end - EXIT)) / EXIT), ax = l.x ?? CX, ay = (l.y ?? H / 2) + (l.type === 'headline' ? 60 : 0);
    ctx.globalAlpha *= 1 - q; ctx.translate(ax, ay - 24 * q); ctx.scale(1 - 0.12 * q, 1 - 0.12 * q); ctx.translate(-ax, -ay); }
  if (!TEXT_T.has(l.type) && l.type !== 'product' && l.type !== 'fullbleed' && l.type !== 'clip' && !l.of && !l.under && l.alive !== false) { // every 2-D object: spring in, then breathe
    const a0 = l.show !== undefined ? tref(s, l.show) : tref(s, l.at, 0), e = K.spr(lt - a0, 15, 0.6), ax = l.x ?? CX, ay = l.y ?? H / 2, ph = (l.x ?? 0) * 0.01 + (l.y ?? 0) * 0.003;
    const sc = lerp(0.86, 1, e) * (1 + 0.007 * Math.sin(lt * 2.1 + ph)), dy = (1 - e) * 40 + 2.5 * Math.sin(lt * 1.5 + ph);
    if (lt >= a0 - 0.01) { ctx.translate(ax, ay + dy); ctx.scale(sc, sc); ctx.translate(-ax, -ay); }
  }
  const r = DRAWERS[l.type](ctx, l, lt, s, R); ctx.restore(); return r;
}
const visible = (s, l, lt) => !(l.show !== undefined && lt < tref(s, l.show)) && !(l.hide !== undefined && lt >= tref(s, l.hide));
function drawScene(ctx, s, t, noBg = false, cam = CAM0) {
  const lt = t - s.start; ctx.save(); ctx.translate(cam.tx, cam.ty); ctx.scale(cam.z, cam.z); ctx.translate(-cam.zx, -cam.zy);
  if (!noBg) { ctx.fillStyle = BG[s.bg] || s.bg || C.paper; if (cam.dy) ctx.fillRect(-W, cam.dy, 3 * W, H); else ctx.fillRect(-4 * W, -4 * H, 9 * W, 9 * H); }
  if (s.shake !== undefined) { const ts = tref(s, s.shake); if (lt >= ts && lt < ts + 6 * FR) { const k = Math.round((lt - ts) / FR); ctx.translate([3, -3, 2, -2, 1, -1][k] || 0, [-2, 3, -3, 2, -1, 1][k] || 0); } }
  const R = {}; for (const l of s.layers || []) if (visible(s, l, lt)) drawLayer(ctx, s, l, lt, R, cam);
  ctx.restore();
}

// ---------- transitions (components/transitions.js) ----------
// scene.transition: one of K.TRANSITION.names, or "cut" / "xfade" (old behaviour). Missing → auto: a scene with a stamp
// in its first 0.6 s → flashSweep; xfade scenes → matchCut when both scenes show a product, else objectMorph; hard cuts →
// whipVertical / zoomThrough / maskWipe / splitReveal in turn, never the same twice in a row. Window centred on the cut.
const TR_FRAMES = { matchCut: 12, zoomThrough: 12, whipVertical: 10, maskWipe: 14, objectMorph: 14, splitReveal: 12, flashSweep: 10, crackSplit: 14, xrayScan: 14 };
const TRS = [];
(function setupTransitions() {
  const rot = ['whipVertical', 'zoomThrough', 'maskWipe', 'splitReveal'], hasP = s => (s.layers || []).some(l => l.type === 'product' || l.type === 'fullbleed' || l.type === 'clip'); let last = null, k = 0;
  S.forEach((s, i) => { if (!i) return; let n = s.transition;
    if (!n) { const st = (s.layers || []).find(l => l.type === 'stamp'); if (st && tref(s, st.at, 0.1) < 0.6) n = 'flashSweep'; else if (s.xfade) n = hasP(s) && hasP(S[i - 1]) ? 'matchCut' : 'objectMorph'; else { do { n = rot[k++ % rot.length]; } while (n === last); } if (n === last) n = s.xfade ? 'objectMorph' : 'splitReveal'; }
    s.transition = n; last = n; for (const [kind, gain] of (TR_SFX[n] || [[n === 'xfade' ? 'move' : 'cut', 0.3]])) EV.push({ t: +s.start.toFixed(3), kind, gain }); // whoosh on the middle frame
    if (n === 'cut' || n === 'xfade') return;
    if (!TR_FRAMES[n]) throw new Error(`scene ${i}: unknown transition "${n}" (have: ${Object.keys(TR_FRAMES).join(', ')}, cut, xfade)`);
    const d = clamp(Math.round(s.transitionFrames || TR_FRAMES[n]), 8, 14) / FPS; TRS.push({ i, name: n, t0: s.start - d / 2, t1: s.start + d / 2 }); });
})();
const HERO = {};
function heroRect(s, lt) { // first product (or photo) else the first 2-D object's opaque box, else a centre square
  const key = s.i + '|' + lt.toFixed(2); if (HERO[key]) return HERO[key]; const R = {}; let r = null;
  for (const l of s.layers || []) { if (!visible(s, l, lt)) continue; if (l.type === 'product') { r = DRAWERS.product(dummy, l, lt, s, R); break; }
    if (l.type === 'fullbleed' && l.keep) { const k = DRAWERS.fullbleed(dummy, l, lt, s, R).keep; r = { x0: k.x0, y0: k.y0, w: k.x1 - k.x0, h: k.y1 - k.y0 }; break; } }
  if (!r) for (const l of s.layers || []) { if (!visible(s, l, lt) || TEXT_T.has(l.type) || l.type === 'fullbleed' || l.type === 'clip') continue; const m = maskOf(c => DRAWERS[l.type](c, l, lt, s, R)); if (!m) continue;
    let x0 = QW, y0 = QH, x1 = 0, y1 = 0; for (let y = 0; y < QH; y++) for (let x = 0; x < QW; x++) if (m[y * QW + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    r = { x0: x0 * QS, y0: y0 * QS, w: (x1 - x0 + 1) * QS, h: (y1 - y0 + 1) * QS }; break; }
  return HERO[key] = r || { x0: W / 2 - 220, y0: H / 2 - 220, w: 440, h: 440 };
}
function drawTransition(ctx, tr, t) {
  const s = S[tr.i], prev = S[tr.i - 1], p = (t - tr.t0) / (tr.t1 - tr.t0);
  const o = { a: heroRect(prev, Math.max(0, tr.t0 - prev.start)), b: heroRect(s, Math.max(0, tr.t1 - s.start)), accent: col(s.accent || 'mari') };
  K.TRANSITION.draw(tr.name, ctx, p, (c, cam) => drawScene(c, prev, t, false, cam), (c, cam) => drawScene(c, s, t, false, cam), o);
}
function watermark(ctx, s) { if (s.endcard) return; const im = isDarkHex(BG[s.bg] || C.paper) ? IMG.wm_dark : IMG.wm_light, h = 64, w = h * im.width / im.height; ctx.save(); ctx.globalAlpha = 0.9; if (LONG) ctx.drawImage(im, 48, 40, 56 * im.width / im.height, 56); else ctx.drawImage(im, 880 - w, 1330 - h, w, h); ctx.restore(); } // long: top-left x 48 y 40 h 56 (state/brand.md)
function sceneAt(t) { const i = S.findIndex(s => t >= s.start && t < s.end); return S[i < 0 ? S.length - 1 : i]; }

// ---------- poster → video intro + loop back (PRODUCTION_SPEC §9/§10) ----------
// Frame 0 = the full poster, pixel-identical with cover.jpg (long: thumbnail.jpg), held HOLD s. Then in MORPH s the poster
// comes alive in one move: the number block + emotion object spring away, the product springs from its poster spot to
// scene 0's product, the huge words shrink into scene 0's first headline, and the background flips on the beat.
// The last LOOP_BACK s run the same move backwards from the end card, so the loop lands on frame 0 again.
const HOLD = 7 / 30, MORPH = 0.32, PFMT = LONG ? 'thumb' : 'cover', PK = LONG ? W / 1280 : 1;
const easeOutBack = (p, c1 = 1.2) => { p = clamp(p); const c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
let INTRO = null; // { end, prod (layer), head (layer), geo }
function setupIntro() {
  const s0 = S[0], pl = (s0.layers || []).find(l => l.type === 'poster'); if (!pl || !cues.thumb || cues.intro === false) return;
  const geo = POSTER.draw(dummy, PFMT, cues.thumb, pl.variant || 'a', IMG, K, { lt: 9, bg: false }).geo, end = HOLD + MORPH;
  const prod = (s0.layers || []).find(l => l.type === 'product'), head = (s0.layers || []).find(l => l.type === 'headline');
  // scene 0 shows its hero product + first headline from the end of the morph (they ARE the poster's product and words)
  s0.layers = s0.layers.filter(l => l !== pl).map(l => l === prod ? { ...l, show: undefined, ltOffset: (l.ltOffset || 0) + 1 } : l === head ? { ...l, at: end - 0.6 } : l);
  INTRO = { end, geo, variant: pl.variant || 'a', prod: s0.layers.find(l => l.type === 'product'), head: s0.layers.find(l => l.type === 'headline'), fb: s0.layers.find(l => l.type === 'fullbleed' && l.posterTarget) }; // fb: no product → the poster photo grows into scene 0's full-bleed photo (its poster img = the visible crop of that photo)
}
function posterFull(ctx) { ctx.save(); ctx.scale(PK, PK); POSTER.draw(ctx, PFMT, cues.thumb, INTRO.variant, IMG, K, { lt: 9, bg: true }); ctx.restore(); }
// p: 0 = poster, 1 = scene 0. Draws background flip, flying product, morphing words, outgoing poster bits.
// poster photo → full-bleed: posterTarget true, or {"padTop": px} when the poster img has that much extra sky on top of the visible crop
function fbTarget() { const r = DRAWERS.fullbleed(dummy, INTRO.fb, INTRO.end, S[0], {}), pad = (INTRO.fb.posterTarget.padTop || 0) * r.w / (IMG[cues.thumb.img].width || 1); return { x0: r.x0, y0: r.y0 - pad, w: r.w, h: r.h + pad }; }
function posterMorph(ctx, p, toScene, drawTarget, rev = false) { // rev: loop back — pieces come from below / small, not from scene 0
  const g = INTRO.geo, pbg = BG[cues.thumb.bg] || cues.thumb.bg || C.paper, e = easeOutBack(p);
  ctx.fillStyle = p < 0.5 ? pbg : (BG[toScene.bg] || toScene.bg || C.paper); ctx.fillRect(0, 0, W, H);
  if (drawTarget) drawTarget(ctx);
  ctx.save(); ctx.scale(PK, PK); POSTER.draw(ctx, PFMT, cues.thumb, INTRO.variant, IMG, K, { lt: 9, bg: false, omit: ['product', 'words', 'mark'], out: clamp(p * 1.6) }); ctx.restore();
  const R = {}, tl = rev ? { x0: g.cx * PK - g.pw * PK * 0.4, y0: H + 80, w: g.pw * PK * 0.8, h: g.ph * PK * 0.8 } : INTRO.prod ? DRAWERS.product(dummy, INTRO.prod, INTRO.end, S[0], R) : INTRO.fb ? fbTarget() : null;
  const im = IMG[g.img]; if (im) { // product: poster spot → scene spot, tilt → 0, lifts (shadow grows) on the way
    const pcx = g.cx * PK, pcy = g.cy * PK, pw = g.pw * PK, tcx = tl ? tl.x0 + tl.w / 2 : pcx, tcy = tl ? tl.y0 + tl.h / 2 : pcy, tw = tl ? tl.w : pw;
    const cx = lerp(pcx, tcx, e), cy = lerp(pcy, tcy, e) - 60 * Math.sin(Math.PI * clamp(p)), w = lerp(pw, tw, e), h = w * im.height / im.width, lift = Math.sin(Math.PI * clamp(p));
    ctx.save(); ctx.globalAlpha = 0.6 - 0.25 * lift; const sw = w * (0.8 + 0.35 * lift); ctx.drawImage(K.SHADOW, cx - sw / 2, cy + h / 2 - 20 + 50 * lift, sw, 52 + 30 * lift); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.tilt * (1 - e)); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  }
  const wg = g.words, hl = rev ? null : INTRO.head; if (!wg) return; // words: huge poster words ⇄ first headline, scale + move, crossfade mid-way
  const hm = hl ? K.headline(dummy, hl.text, 9, false, { t0: 0, y: hl.y ?? 300, maxW: hl.maxW }) : null;
  const pTop = (wg.y0 - wg.cap) * PK, pH = (wg.lines.length - 1) * wg.lh * PK + wg.cap * PK, hTop = hm ? (hl.y ?? 300) : pTop, hH = hm ? hm.bottom - hTop : pH;
  const k = rev ? 0.5 : hH / pH, sc = lerp(1, k, e), cyW = lerp(pTop + pH / 2, hTop + hH / 2, e), cxW = LONG && wg.align === 'left' ? lerp(wg.x * PK + 300, W / 2, e) : W / 2, fade = clamp((p - 0.3) / 0.4);
  ctx.save(); ctx.globalAlpha = rev ? 1 - clamp(p / 0.6) : 1 - fade; ctx.translate(cxW, cyW); ctx.scale(sc * PK, sc * PK); ctx.translate(-wg.x, -(pTop / PK + pH / PK / 2));
  font(ctx, wg.px, 'logo'); ctx.textAlign = wg.align; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(10, wg.cap * 0.12); ctx.strokeStyle = wg.halo; ctx.fillStyle = C.ink;
  let y = wg.y0; for (const line of wg.lines) { ctx.strokeText(line, wg.x, y); ctx.fillText(line, wg.x, y); y += wg.lh; } ctx.restore(); ctx.textAlign = 'left';
  if (hm && fade > 0) { ctx.save(); ctx.globalAlpha = fade; ctx.translate(cxW, cyW); ctx.scale(sc / k, sc / k); ctx.translate(-W / 2, -(hTop + hH / 2));
    K.headline(ctx, hl.text, 9, false, { t0: 0, y: hl.y ?? 300, maxW: hl.maxW, col: hl.col ? col(hl.col) : null, acc: hl.acc || [] }); ctx.restore(); }
}
function frame(ctx, t) {
  if (INTRO && t < HOLD) { posterFull(ctx); return S[0]; } // frame 0…6 = the poster, still (= cover.jpg / thumbnail.jpg)
  if (INTRO && t < INTRO.end) { // scene 0 minus its hero/headline underneath, then the morph on top
    const s0 = S[0]; posterMorph(ctx, (t - HOLD) / MORPH, s0, c => { const keep = s0.layers; s0.layers = keep.filter(l => l !== INTRO.prod && l !== INTRO.head && l !== INTRO.fb); drawScene(c, s0, t, true); s0.layers = keep; });
    watermark(ctx, s0); return s0; }
  if (LOOP_BACK && t >= END - LOOP_BACK) { // loop back: end card hands over to the poster (reverse move), lands on frame 0
    const last = sceneAt(END - LOOP_BACK - FR), p = (t - (END - LOOP_BACK)) / LOOP_BACK;
    if (!INTRO) { drawScene(ctx, S[0], 0); watermark(ctx, S[0]); return S[0]; }
    const q = clamp(p / 0.45); // the end card shrinks + fades away while the poster pieces fly back in
    posterMorph(ctx, 1 - easeInOut(p), last, c => { if (q < 1) { c.save(); c.globalAlpha = 1 - q; c.translate(W / 2, H / 2); c.scale(1 - 0.25 * q, 1 - 0.25 * q); c.translate(-W / 2, -H / 2); drawScene(c, last, t, true); c.restore(); } }, true);
    if (p >= 1 - FR / LOOP_BACK - 1e-6) posterFull(ctx); return last; }
  const tr = TRS.find(x => t >= x.t0 && t < x.t1); if (tr) { drawTransition(ctx, tr, t); watermark(ctx, S[tr.i]); return S[tr.i]; }
  const s = sceneAt(t), prev = S[s.i - 1], lt = t - s.start;
  if (prev && s.transition === 'xfade' && lt < 0.2) { drawScene(ctx, prev, t); ctx.save(); ctx.globalAlpha = easeInOut(lt / 0.2); drawScene(ctx, s, t); ctx.restore(); } else drawScene(ctx, s, t);
  watermark(ctx, s); return s;
}

// ---------- checks (code before images, §8) ----------
const TEXTS = [], ISSUES = [], WARN = []; let RECORD = false, CUR_T = 0, CUR_S = null;
const hex2rgb = h => { const c = String(h).replace('#', ''); return c.length >= 6 ? [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)) : null; };
const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function instrument(ctx) {
  const orig = ctx.fillText.bind(ctx);
  ctx.fillText = (text, x, y, mw) => {
    if (RECORD && String(text).trim() && ctx.globalAlpha > 0.6) {
      const m = ctx.measureText(text), tr = ctx.getTransform(), px = parseFloat(ctx.font.match(/(\d+(?:\.\d+)?)px/)?.[1] || 40);
      let x0 = x - (ctx.textAlign === 'center' ? m.width / 2 : ctx.textAlign === 'right' ? m.width : 0), y0 = ctx.textBaseline === 'top' ? y : ctx.textBaseline === 'middle' ? y - px * 0.4 : y - px * 0.75;
      const P = (a, b) => [tr.a * a + tr.c * b + tr.e, tr.b * a + tr.d * b + tr.f];
      const [ax, ay] = P(x0, y0), [bx, by] = P(x0 + m.width, y0 + px * 0.78);
      const box = [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)];
      // background behind the text = median of 5 points inside the box, sampled before the glyphs are drawn
      let bg = null; try { const pts = [[0.1, 0.2], [0.9, 0.2], [0.5, 0.5], [0.1, 0.85], [0.9, 0.85]].map(([u, v]) => { const d = ctx.getImageData(clamp(Math.round(lerp(box[0], box[2], u)), 0, W - 1), clamp(Math.round(lerp(box[1], box[3], v)), 0, H - 1), 1, 1).data; return [d[0], d[1], d[2]]; }); pts.sort((a, b) => lum(a) - lum(b)); bg = pts[2]; } catch (e) {}
      const fg = hex2rgb(ctx.fillStyle);
      TEXTS.push({ t: +CUR_T.toFixed(2), scene: CUR_S, text: String(text), box: box.map(v => Math.round(v)), px: Math.round(px * Math.abs(tr.d || 1)), contrast: fg && bg ? +contrast(fg, bg).toFixed(2) : null });
    }
    return orig(text, x, y, mw);
  };
}

// ---------- OverlapCheck: text, products, 2-D objects and the watermark never touch ----------
// Each visible layer is drawn alone at 1/4 scale; opaque cells (alpha > 128, so soft shadows/glows don't count) are
// compared pairwise and against the watermark. Exempt: a layer and the product it is attached to (of / under), and any
// layer marked "overlap": true (deliberate, e.g. a number inside its clock ring, the CATCH stamp over a dimmed product).
const QS = 4, QW = W / QS, QH = H / QS, MARGIN = LONG ? 96 : 54, TOP = LONG ? 40 : 170, BOTTOM = 24, EDGE = 5; // BOTTOM + EDGE: owner 2026-11-30, nothing may touch any frame edge (PRODUCTION_SPEC §2) // side margin at 1080 w; top margin for notch / Dynamic Island (PRODUCTION_SPEC §2)
const qcv = createCanvas(QW, QH), qctx = qcv.getContext('2d'), dummy = createCanvas(4, 4).getContext('2d');
function maskOf(drawFn) { qctx.setTransform(1, 0, 0, 1, 0, 0); qctx.clearRect(0, 0, QW, QH); qctx.setTransform(1 / QS, 0, 0, 1 / QS, 0, 0); drawFn(qctx); qctx.setTransform(1, 0, 0, 1, 0, 0);
  const d = qctx.getImageData(0, 0, QW, QH).data, m = new Uint8Array(QW * QH); let n = 0; for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 128) { m[i] = 1; n++; } return n ? m : null; }
let WM_MASK = null;
function overlaps(s, t) {
  const lt = t - s.start, layers = (s.layers || []).filter(l => !(l.show !== undefined && lt < tref(s, l.show)) && !(l.hide !== undefined && lt >= tref(s, l.hide)));
  const BGL = new Set(['fullbleed']); const isBg = l => BGL.has(l.type) || (l.type === 'clip' && l.mode !== 'cutout'); // background layers: everything sits on top of them by design
  const masks = layers.map((l, k) => { if (isBg(l)) return null; const R = {}; for (let j = 0; j < k; j++) if (layers[j].type === 'product') DRAWERS.product(dummy, layers[j], lt, s, R); return maskOf(c => drawLayer(c, s, l, lt, R)); });
  if (!s.endcard) { if (!WM_MASK) WM_MASK = maskOf(c => watermark(c, s)); layers.push({ type: 'watermark' }); masks.push(WM_MASK); }
  const out = [], name = l => l.type + (l.text ? ` "${l.text}"` : l.id ? ` #${l.id}` : l.img ? ` ${l.img}` : '');
  const ML = Math.floor(MARGIN / QS) - 1, MR = Math.ceil((W - MARGIN) / QS); // cells fully inside the side margins
  layers.forEach((l, k) => { const m = masks[k]; if (!m || l.type === 'watermark') return; let n = 0;
    for (let y = 0; y < QH; y++) for (let x = 0; x < QW; x++) if ((x <= ML || x >= MR) && m[y * QW + x]) n++;
    if (n > 2) out.push({ t: +t.toFixed(2), scene: s.i, issue: `side margin < ${MARGIN} px: ${name(l)}`, px: n * QS * QS });
    let nt = 0; for (let y = 0; y < Math.floor(TOP / QS) - 1; y++) for (let x = 0; x < QW; x++) if (m[y * QW + x]) nt++;
    if (nt > 2) out.push({ t: +t.toFixed(2), scene: s.i, issue: `top margin < ${TOP} px: ${name(l)}`, px: nt * QS * QS });
    let nb = 0; for (let y = Math.ceil((H - BOTTOM) / QS); y < QH; y++) for (let x = 0; x < QW; x++) if (m[y * QW + x]) nb++;
    if (nb > 2) out.push({ t: +t.toFixed(2), scene: s.i, issue: `bottom margin < ${BOTTOM} px: ${name(l)}`, px: nb * QS * QS }); });
  for (let a = 0; a < layers.length; a++) for (let b = a + 1; b < layers.length; b++) {
    const A = layers[a], B = layers[b], ma = masks[a], mb = masks[b]; if (!ma || !mb || A.overlap || B.overlap) continue;
    if ((A.id && (B.of === A.id || B.under === A.id)) || (B.id && (A.of === B.id || A.under === B.id))) continue;
    let n = 0; for (let i = 0; i < ma.length; i++) if (ma[i] && mb[i]) n++;
    if (n > 2) out.push({ t: +t.toFixed(2), scene: s.i, issue: `overlap ${name(A)} × ${name(B)}`, px: n * QS * QS });
  }
  return out;
}
async function main() {
  await loadAssets(); K = makeKit({ FPS, IMG, MAP, COUNTRIES, words, SCR: cues.screen, CHECK }); setupIntro();
  const cv = createCanvas(W, H), ctx = cv.getContext('2d'); instrument(ctx);
  fs.writeFileSync(path.join(work, 'timeline.json'), JSON.stringify(S.map(s => ({ i: s.i, line: s.line ?? -1, start: +s.start.toFixed(2), end: +s.end.toFixed(2), bg: s.bg, real: !!s.real, xfade: !!s.xfade, transition: s.i ? s.transition : null, endcard: !!s.endcard, types: [...new Set((s.layers || []).map(l => l.type))] })), null, 1));
  fs.writeFileSync(path.join(work, 'cues.json'), JSON.stringify(CUE, null, 1));
  fs.writeFileSync(path.join(work, 'counters.json'), JSON.stringify(COUNTERS, null, 1));
  fs.writeFileSync(path.join(work, 'clips.json'), JSON.stringify(S.flatMap(s => (s.layers || []).filter(l => l.clip || l.type === 'clip').map(l => { const n = l.clip || l.name, a = Math.max(0, tref(s, l.show ?? l.at, 0)), b = Math.min(s.dur, l.hide !== undefined ? tref(s, l.hide) : s.dur);
    return { name: n, scene: s.i, source_s: +((CLIPS[n] || []).length / FPS).toFixed(2), plays_s: +Math.min(b - a, Math.max(0, ((CLIPS[n] || []).length / FPS) / (l.rate || 1) - Math.max(0, a - tref(s, l.at, 0)))).toFixed(2) }; })), null, 1));
  const cat = S.find(s => (s.layers || []).some(l => l.type === 'stamp')), ver = S.find(s => (s.layers || []).some(l => l.type === 'wordmark' && l.snapAt !== undefined && !s.endcard));
  fs.writeFileSync(path.join(work, 'events.json'), JSON.stringify({ catch: cat ? cat.start + tref(cat, cat.layers.find(l => l.type === 'stamp').at, 0.1) + 0.22 : 0, verdict: ver ? ver.start : DURATION - 15, end: DURATION }, null, 1));
  fs.writeFileSync(path.join(work, 'sfx.json'), JSON.stringify(EV.sort((a, b) => a.t - b.t)));
  if (CHECK) { // sample 4 fps: OverlapCheck + text on frame + contrast + on-screen numbers
    RECORD = true; const issues = []; let n = 0;
    for (let t = 0; t < DURATION; t += 0.25) {
      await prefetch(t); CUR_T = t; const s = sceneAt(t); CUR_S = s.i; const inTr = TRS.some(x => t >= x.t0 && t < x.t1) || (s.transition === 'xfade' && t - s.start < 0.2) || (INTRO && t < INTRO.end) || (LOOP_BACK && t >= DURATION - LOOP_BACK); RECORD = !inTr; ctx.clearRect(0, 0, W, H); frame(ctx, t); n++; // no text check mid-crossfade (frame is drawn twice)
      if (!inTr) issues.push(...overlaps(s, t));
    }
    const seenN = {}; for (const tx of TEXTS) seenN[tx.scene + '|' + tx.text] = (seenN[tx.scene + '|' + tx.text] || 0) + 1; // transient = mid-roll counter / entrance overshoot
    const warnings = [...WARN]; issues.push(...ISSUES);
    for (const tx of TEXTS) { const [x0, y0, x1, y1] = tx.box; if (seenN[tx.scene + '|' + tx.text] < 2) continue;
      if (y0 < TOP - 1) issues.push({ t: tx.t, scene: tx.scene, issue: `text above y ${TOP} (top margin)`, text: tx.text, box: tx.box });
      if (y1 > H - BOTTOM + 1) issues.push({ t: tx.t, scene: tx.scene, issue: `text inside ${BOTTOM} px bottom margin`, text: tx.text, box: tx.box });
      if (x0 < MARGIN - 1 || x1 > W - MARGIN + 1) issues.push({ t: tx.t, scene: tx.scene, issue: `text inside ${MARGIN} px side margin`, text: tx.text, box: tx.box });
      if (tx.contrast !== null && tx.contrast < (tx.px >= 60 ? 3 : 4.5)) issues.push({ t: tx.t, scene: tx.scene, issue: `low contrast ${tx.contrast}`, text: tx.text }); }
    const numbers = [...new Set([...TEXTS.filter(x => seenN[x.scene + '|' + x.text] >= 3).map(x => x.text.trim()), ...COUNTERS.map(c => c.name)].filter(x => /\d/.test(x)))];
    const dedup = []; const seen = new Set(); for (const i of issues) { const k = i.scene + i.issue + (i.text || ''); if (!seen.has(k)) { seen.add(k); dedup.push(i); } }
    fs.writeFileSync(path.join(work, 'check.json'), JSON.stringify({ frames: n, issues: dedup, warnings: warnings.filter((w, i, a) => a.findIndex(v => v.scene === w.scene && v.text === w.text) === i), onscreen_numbers: numbers, counters: COUNTERS, headlines: S.flatMap(s => (s.layers || []).filter(l => l.type === 'headline').map(l => { const a = tref(s, l.at, 0.05), b = Math.min(l.until !== undefined ? tref(s, l.until) : s.dur, s.dur); return { text: l.text, hold: +(b - a).toFixed(2) }; })) }, null, 1));
    console.log(JSON.stringify({ frames: n, issues: dedup.length, numbers: numbers.length })); return;
  }
  if (stillsArg) {
    const ts = stillsArg === 'cues' ? S.flatMap(s => [s.start + 0.02, s.start + s.dur * 0.5, s.end - 0.05]) : stillsArg.split(',').map(Number);
    fs.mkdirSync(path.join(work, 'stills'), { recursive: true });
    for (const t of ts) { await prefetch(t); frame(ctx, t); fs.writeFileSync(path.join(work, 'stills', `t${t.toFixed(2).padStart(6, '0')}.png`), cv.toBuffer('image/png')); }
    console.log('stills', ts.length); return;
  }
  // motion blur (PRODUCTION_SPEC §10): fast moves are drawn as the average of 3–5 sub-frames over half a frame (180° shutter):
  // every transition window (K.TRANSITION.BLUR), the intro morph, the loop back, product entrances and stamp slams (3).
  const FAST = []; for (const s of S) for (const l of s.layers || []) { const a = l.type === 'product' ? (l.show !== undefined ? tref(s, l.show) : 0) : l.type === 'stamp' ? tref(s, l.at, 0.1) : null; if (a !== null) FAST.push([s.start + a, s.start + a + 0.25]); }
  const subN = t => { const tr = TRS.find(x => t >= x.t0 && t < x.t1); if (tr) return K.TRANSITION.BLUR[tr.name] || 3; if (INTRO && t >= HOLD && t < INTRO.end) return 4; if (LOOP_BACK && t >= END - LOOP_BACK && t < END - FR - 1e-6) return 4; return FAST.some(([a, b]) => t >= a && t < b) ? 3 : 1; };
  const cvS = createCanvas(W, H), cS = cvS.getContext('2d');
  function render(t) { const n = subN(t); if (n <= 1) { frame(ctx, t); return 1; }
    for (let k = 0; k < n; k++) { const tk = t + (k / (n - 1) - 0.5) * FR * 0.5; frame(cS, Math.max(0, tk)); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(cvS, 0, 0); } ctx.globalAlpha = 1; return n; }
  const rg = args.includes('--range') ? args[args.indexOf('--range') + 1].split(':').map(Number) : [0, DURATION]; // test a slice: --range 4:9
  const N = Math.round(DURATION * FPS), F0 = Math.round(rg[0] * FPS), F1 = Math.min(N, Math.round(rg[1] * FPS));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', path.join(work, 'frames.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now(); let draws = 0;
  for (let f = F0; f < F1; f++) { await prefetch(f / FPS); draws += render(f / FPS); if (!ff.stdin.write(cv.data())) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(JSON.stringify({ frames: F1 - F0, draws, duration: DURATION, seconds: (Date.now() - t0) / 1000 }));
}
main().catch(e => { console.error(e.message || e); process.exit(1); });
