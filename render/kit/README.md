# render/kit — one renderer for every Short (PRODUCTION_SPEC §8)

Each new video = `scripts/<slug>/cues.kit.json` + assets. Do not write per-video renderer code.
If a scene needs a new object, add it once to `core.js` plus one line in the `DRAWERS` table in `render.js`.

## Work dir
```
<work>/words.json          meta/align_words.py output (w, start, end, line)
<work>/voice_seconds.txt   final voice length (s)
<work>/assets/*.png        whole-product cut-outs (no crops); map_robinson.json for map scenes
<work>/wm_light.png wm_dark.png
```

## Commands
Normally run through `render/kit/build.sh voice|check|stills|video <slug> <work>` (see render/README.md). Raw:
```
node render/kit/plan.js <work>/words.json plan.json cues.json          # cues script: event → second (render.js does this too)
node render/kit/render.js <work> cues.kit.json --check                 # OverlapCheck/contrast → check.json (+ timeline/sfx/events/counters/cues)
python render/kit/check.py <work> scripts/<slug>/factsheet.md [video]  # PASS/FAIL summary
node render/kit/render.js <work> cues.kit.json --stills cues           # 3 stills per scene → ONE contact sheet
node render/kit/render.js <work> cues.kit.json                         # frames.mp4 (1080×1920, 30 fps, silent)
node render/kit/poster.js <work> cues.kit.json <work>/out             # §9 poster: cover.jpg + thumbnail.jpg (A) and *_b.jpg (B) + poster.json
```
**OverlapCheck.** Every visible layer is drawn alone at ¼ scale, and the opaque cells of each pair are compared,
watermark included.
- Not counted: soft shadows and glows (alpha ≤ 128).
- Exempt: a layer attached to its product with `of` / `under`, and any layer marked `"overlap": true`. Use that only
  for deliberate stacking, e.g. a number inside its clock ring.
- No safe-zone rules (owner 2026-11-17): full-frame layout, also for Instagram.

**check.py fails on:**
- any overlap, or any element closer than 54 px to the left/right edge (side margin; labels and headlines shrink to
  fit automatically);
- anything above y 170 (top margin for phone notches / Dynamic Island, owner 2026-11-18). Headlines default to
  y 300; keep `y` ≥ 170;
- anything below y 1896 (bottom margin 24 px, Shorts and long, owner 2026-11-30: safe space on all 4 sides; products ≥ 5 px from every edge), incl. a fullbleed
  `keep` box; poster content closer than 54/170/24 px (cover) or 24 px (thumbnail) to an edge;
- contrast below 3 (text ≥ 60 px) or below 4.5 (smaller text);
- an on-screen number missing from factsheet.md (a rounded decimal display passes: "27 h" for 27.08);
- a counter hold under 1.2 s, or a headline on screen over 4 s;
- hard cuts outside 8–12.5 per 75 s;
- a Short longer than 60 s (WARN above 50 s; target 40–48 s, measured 2026-12-16);
- no scene change between 10 % and 22 % of the video (re-hook beat: our retention drops most there; WARN when no
  `progressPips` shows in the first 30 %, and WARN when that scene brings no object/photo type that wasn't on screen before);
- with a video: loudness outside −15 ± 1.5 LUFS, true peak above −1 dBTP, size ≥ 20 MB.

It warns (does not fail) on mean frame change outside 2.5–6 or a calm hold over 2.5 s.

**Components** live in `components/` (one file per group, 1–8 KB each): motion, product, text, objects, health,
measure, map, screen. core.js loads them in that order.

## cues.kit.json
```json
{ "slug": "...", "plan": "plan.json",            // events tied to words (path relative to this file)
  "screen": [[u,v]x4],                           // optional: screen quad of the hero cut-out (fractions)
  "thumb": {"img", "thumbImg"?, "bg", "tilt", "a": {"words","num","emotion"}, "b": {…}},  // §9 poster, see poster.js header
  "palette": {"name": "#hex"},                   // optional extra backgrounds
  "scenes": [ { "line": 3, "from": "under", "xfade": true, "bg": "cool", "real": true,
                "shake": 0.32, "sfx": [{"at": t, "kind": "whoosh", "gain": 0.4}], "layers": [ ... ] },
              { "endcard": true, "bg": "paper", "layers": [{"type": "wordmark", "y": 900, "snapAt": 0.7}] } ] }
```
- A scene starts at the first word of script line `line`, or at word `from` inside that line (`["word", nth]` skips nth earlier matches). It ends where the
  next scene starts. Scene 0 starts at 0. The end card starts 0.3 s after the last word. The last 0.35 s loops
  back to frame 1.
- `bg`: paper · cool · lav · blush · sand, or a hex value. Never black.
- `transition` (Motion v2, components/transitions.js): how this scene arrives, 8–14 frames centred on the cut, eased,
  motion-blurred, with its whoosh on the middle frame. `matchCut` (both heroes pinned to the same spot, then ease to the
  new layout) · `zoomThrough` (push into the old hero, the new scene emerges from it) · `whipVertical` (up and out,
  layers at parallax depth) · `maskWipe` (marigold circle out of the hero, new scene in a trailing circle) ·
  `objectMorph` (old hero becomes a marigold shape that flows onto the new hero) · `splitReveal` (frame splits at the
  middle, halves slide up/down) · `flashSweep` (light band + white flash; THE CATCH) · `crackSplit` (2026-12-09: a jagged crack draws out from the hero, the frame
  breaks along it — top piece up, bottom down, both tilt — new scene underneath; for "split in half", broken, failed, flaw beats;
  never auto-picked) · `xrayScan` (2026-12-16: a marigold scan bar runs down the frame, the new scene shows above it under a
  lavender x-ray grid band, brackets clamp the old hero as the bar crosses it; for "what's inside" / teardown / spec-reveal beats;
  never auto-picked — pair with `gpuCard` `xrayAt`, `chipDie` `delidAt`, `ssd` `peelAt`) · `cut` · `xfade`. Missing → auto:
  stamp in the first 0.6 s → flashSweep; `xfade` scenes → matchCut (both have a product/photo) else objectMorph; hard
  cuts rotate whip / zoom / mask / split. Never the same twice in a row (check.py warns). `transitionFrames` 8–14.
  Hero = first product (or fullbleed `keep` box), else the first 2-D object. matchCut / objectMorph / xfade do not
  count as hard cuts.
- **Camera (automatic):** every hold pushes in (products 2.2 %, objects 1.2 %, text locked); products spring up from
  90 px below with ~8 % overshoot, float 5 px, and their contact shadow grows/softens as they lift; layers with `hide`
  (and headlines/numbers with `until`) ease out over 0.2 s; transitions, the intro, the loop back, product entrances
  and stamp slams are rendered as 3–5 sub-frames (motion blur). `"camera": false` on a layer turns its push off.
- **Animation everywhere (automatic):** every 2-D object springs in (scale 0.86 → 1, rises 40 px, ~6 % overshoot) at
  its `at`/`show` and then breathes (0.7 % scale, 2.5 px float); `"alive": false` turns it off. Labels rise + spring;
  headline words spring in per word, `acc` (stress) words flip up letter by letter (35 ms stagger) and keep breathing.
- Test a slice of the video: `node render/kit/render.js <work> <cues> --range 4:9` (frames.mp4 of 4–9 s).
- **Time refs** (`at`, `until`, `show`, `hide`, `flipAt`, `snapAt`, pins, …) are measured from the scene start
  and can be written as:
  - `"@cue"` or `["@cue", 0, offset]`: an event from plan.json (preferred, because the same event drives its SFX);
  - a number of seconds;
  - `"word"`: the next match from the scene's first word;
  - `["word", nth, offset]`: e.g. `["twenty", 0, -0.2]`.
- **Common layer keys:** `show` / `hide` set the window the layer is visible in. `sfx: false` mutes the layer's
  default SFX. `overlap: true` exempts the layer from OverlapCheck. `id` names a product so other layers can attach to it with `of` / `under`.

| type | keys |
|---|---|
| product | img, x, y (centre), w, seed, push, shadow, ltOffset, alpha, fade{at,to}, dim{at,to}, move{at,dur,x,y,w}, id — whole cut-out only: `card` and `crop` are banned (§10) and a product cut by the frame edge FAILs |
| fullbleed | posterTarget (scene 0 only: the poster photo = the visible crop of this photo, optionally {"padTop": px} of extra sky on top; the intro grows it into this layer when there is no product), img (photo) or clip (official clip, see Clips), fit `cover` (fills the frame; focus [u,v]) or `width` (edge to edge across, flush `anchor` top/bottom/center; rest = scene colour; for sources < 1920 px tall), push (push-in over the scene, 0.025), keep [u0,v0,u1,v1] (product box in the image: FAIL if the frame cuts it), dy (shift px, e.g. to keep the `keep` box out of the top safe space), scrim (auto = flat bands of the scene colour behind this scene's text; `false` or [[y0,y1]]), id. Background layer: not part of OverlapCheck; WARN when upscaled > 2× |
| headline | text, at, until, y=300 (≥ 170); px auto: cap height 4–5 % (px 106–132), numbers px 158, ≤ 864 px wide, col, acc[], strike (StrikeThrough at time) |
| number | value, from=0, at, until, unit, prefix, comma, dec, x, y, px, col (RollingNumber ≤ 0.35 s) |
| label | text, x, y, px, col=ember, at, align |
| priceTag | x, y, text, at |
| callout | of+u,v (or x,y), r, at, col (CalloutRing) |
| calipers / calipersV | xL, xR, y, label / of, u, label (thickness clamp) |
| scale / dialScale | x, y, at, levelAt / under or top, w, value, kg |
| battery | x, y, scale, segs, max, at, drainTo, drainAt |
| sun | x, y, r, at, grow or growAt{at,from,to} |
| map | x, y, w, at, pins[] (MapPin, real Natural Earth data) |
| bars | base, h, items[{value, label, sub, col, at}] (heights to scale) |
| stamp | text="THE CATCH", y, at, col=wreck, px (CatchStamp + flash) |
| wordmark | y, px, snapAt (EndCardLogo; the k snaps upright for SPEC), score (VERDICT.md 0–100: ≥ 55 SPEC k snaps up, < 55 WRECK k falls; shows "SPEC SCORE n" under the logo, n must be in factsheet.md), scoreAt (default snapAt − 0.35) |
| clock, hourglass, toggle, ecg, waterDrop, waves, pulseFlame, zoneBar, calendar, slider, pill | see `DRAWERS` in render.js |
| connector, speaker, usbc (x, y, at, flipAt = break/slide time) · cable (x, y, at, mode hinge or short) · lockScrews (x, y, at) | repair.js: own 2-D teardown diagrams |
| progressPips (x, y, s, n, r, gap, at, fills[], last, labels) — open loop on screen, see OBJECTS.md · rankBadge (x, y, n, r, gold, dim, pulseAt) · retractCable (x, y, s, len, cm, at, pullAt, backAt, label) · aaCell (x, y, s, at, plugAt, fillAt, to, pct, label) | ui.js / charge.js (sow030) |
| satelliteOrbit (x, y, s, at, deployAt, sunAt, orbit, globe, chip, parked, label, dark) · serverRack (x, y, s, h, w, trays, shrinkAt, shrinkTo, gap, labels, cables, cutAt, midplaneAt, dark) · radiatorUnfold (x, y, s, n, unfoldAt, flowAt, heatAt, label, dark) | space.js (sow033) |
| laptopOutline (x, y, s, w, at, screen ''/charge/grade, chargeAt, cable [dx,dy], mark, markAt, label) · priceTag v3 (s, swing, reveal, revealAt) · frameStrip v2 (k, hzTo, slowAt, labelTo) · number `comma: "in"` (₹3,99,900) | display.js / objects.js (sow034) |
| dacDongle (x, y, s, at, gold, goldAt, glowAt, wavesAt, dense, mode 'split', splitAt, flip, label) · wiredHeadphones (x, y, s, at, plug [dx,dy], plugAt, heartAt, label) | audio.js (sow035) |
| earbudsCase (x, y, s, at, openAt, liftAt, mics, micsAt, dark, col, label) · dbMeter (x, y, s, at, value, max, fillAt, toValue, toAt, ghost, ghostAt, cross, crossAt, label) · toggle v2 (label, words [off,on], s) · battery v3 (labelTo) | audio.js / health.js (sow036) |
| gamepad (x, y, s, at, col white/red/black/token/hex, pressAt, label) · soldOutShelf (x, y, s, at, n, w, emptyAt, every, soldAt, label) · clock v2 (ticks) · gameCase v2 | gaming.js / measure.js / media.js (sow037) |
| aioPump (x, y, s, at, col black/white, squeezeAt, crackAt, leakAt, swapAt, cracked, arrows, label) · toggle v3 `invert` (ON → OFF at flipAt) | cooling.js / health.js (sow040) |
| convoBuffer (x, y, s, mode rewind/recap/alert, seconds, at, captureAt, summaryAt, alertAt, muteAt, who, label) · earWaves (x, y, s, at) · watchOutline v2 `shape: "square"` · countryShape v2 (hl, hlAt, pinAt, pinLabel, pinSide) | voice.js / outdoor.js / map.js (sow041) |
| sweater (x, y, s, size, col, n, at, shaveAt, sweep, split, clean, label) · bladeWheel (x, y, s, size, n, at, countAt, spinAt, label) · gauge v3 (steps, stepEvery) · slider v2 (steps, words) | clothes.js / measure.js (sow042) |
| magSnap (x, y, h, kind ssd/wallet/battery, at, snapAt, fail, caseAt, tickAt, side, label) · dropTest (x, y, h, m, at, dropAt, tickAt, label) · thinSide (x, y, w, t, at, clampAt, label) · magnetQ · phoneOutline v4 (screen rec + `rec` / storage + `fillAt`) · downloadBar v2 | magnet.js / display.js / media.js (sow043) |
| keyboardFull (x, y, w, at, waveAt, mouse, receiver, linkAt, label) · mouseFold (x, y = hinge on desk line, len, at, foldAt, unfoldAt, label) · speakerCube (x, y, s, at, pulseAt, rgbOffAt, waves, label) · battery v4 `unknown` · slider v3 (`icons: "volume"`, `readout`) | desk.js / health.js / measure.js (sow044) |
| tabletOutline (x, y, w, view front/back/side, screen ''/specs, ramAt, ram, ssdAt, standFail, failAt, folioAt, flat, label) · thinSide v2 (`mm` readout) · billStack v2 (`arrow`) | display.js / magnet.js / money.js (sow045) |
| latencyPipeline (x, y, w, at, steps[], queue, queueTo, queueAt, oldAt, drawAt, frame, latestAt, warpAt, jitAt, jit, hl[]) · frameWarpShift (x, y, w, img, at, shiftAt, dx, tilt, holes, fillAt, cross, ghost, old, label) · inpaintFill (x, y, img, at, fillAt, labels) · vrHeadset (x, y, s, img, at, turnAt, label) · bars v3 `bracket` · frameStrip v3 `mark`/`markAt` | latency.js / measure.js / display.js (sow046) |
| mmoMouse (x, y, s, view side/top, len, at, buttonsAt, weightsAt, configs, dockAt, hand, handAt, lenLabel, counter, label) · cursorSweep (x, y, s, w, at, moveAt, dur, laps, pxLabel, inLabel, res) · pollingDots (x, y, s, w, rows[{name, hz, gap, at, col}], rowGap, speed) · speechBubble v3 `choices` · poster emotion `loupe` | desk.js / screen.js / ui.js (sow047) |
| homepodMini (x, y, s, col, at, listenAt, limitAt, resumeAt, glow, cable, label) · houseOutline (x, y, w, at, tickAt, label) · phoneOutline v5 (`screen: "chat"`, chat, hlAt) · clock v3 (hands, handsAt, label) · poster emotion `hourglass` | audio.js / ui.js / display.js / measure.js / emotion.js (sow048) |
| miniPc v2 (slim, stack, every, ledAt, clusterAt, label) · ramStick v2 (soldered, chips, litAt, lockAt, slot, label) · ruler v2 (unit "in", vertical, mark, markAt, label) · coreGrid v2 (keep, offAt) · shieldLock (x, y, w, at, lockAt, label) | compute.js / measure.js / ui.js (sow049) |
| testPattern (x, y, w, at, judder, judderAt, fixAt, greyAt, scanAt, matchAt, missAt, content square/movie, movieAt, stand, label) · firmwareLine (x, y, w, at, lines[], typeAt, cps, hl[], hiliteAt, title, wrap, label) · reviewCard v2 (stars, doubtAt, label) · frameStrip v4 (uneven[], unevenAt) | tvtest.js / objects.js / display.js (sow050) |
| splashTest (x, y, s, at, okAt, dunkAt, label) · gauge v4 (ghost, ghostLabel, ghostAt, unit, ends; `max` = scale) · magSnap v2 `kind: "speaker"` + `col` | objects.js / measure.js / magnet.js (sow051) |
| billStack (x, y = bottom centre, n, label, at, every, plus, plusAt) · finePrint (x, y, claim, note, at, zoomAt) | money.js |
| loupe, motionLines, screenDim, playIcon | of (a product id); the screen layers use `screen` |
| clip | name (folder in `<work>/clips/`), at (plays from here; holds frame 0 before, last frame after), rate; default = full-bleed (same keys as fullbleed: fit, anchor, focus, keep, push, scrim); `mode: "cutout"` = PNG frames with alpha drawn like a product (x, y, w, spring + float + shadow) |

- **Watermark:** added automatically on every scene except the end card. Right edge x 880, bottom y 1330,
  64 px tall, 90 % opacity; dark or light version picked from the background.
- **SFX:** generated automatically: one default per component, cuts, crossfade moves, the loop cut, and every
  plan event's `sfx`. Add more per scene with `sfx`.
- **Worked examples:** `examples/sow029.v2.cues.json` (Motion v2: full-bleed photos, intro, transitions) and
  `examples/sow004.cues.json` + `sow004.plan.json` (nothing touches; passed check.py before Motion v2 — the camera
  push can add a few px, so re-run check on any old layout you copy).

## Clips (Motion v2, PRODUCTION_SPEC §1/§10)
- Official product clips only (brand product page / newsroom), 2–4 per video, muted, our graphics on top, never boxed.
- Cut frames: `render/tools/clip_frames.sh <clip.mp4> <start_s> <dur_s ≤ 3> <work> <name>` → `<work>/clips/<name>/NNN.jpg`
  at 30 fps (refuses > 3 s). render.js loads clip frames lazily around the current time (memory stays flat).
- check.py FAILs a clip over 3 s or clips playing more than 20 % of the video in total (from `clips.json`).

## Motion v2 (PRODUCTION_SPEC §10, built 2026-11-30)
What changed in the kit (all automatic unless noted): `card`/`crop` banned → whole cut-outs or `fullbleed`/`clip`;
poster → video intro morph + seamless loop back; transition library (7 moves, auto-picked, never twice in a row);
camera push-in + parallax + product lift/shadow; eased exits; motion blur (3–5 sub-frames on fast moves); spring
entrance + breathe on every object; per-letter stress words; official clips (≤ 3 s, ≤ 20 %); 10 objects upgraded.
Worked example: `examples/sow029.v2.cues.json` (sow029 re-laid out: D/E press photos full-bleed instead of cards,
first headline gets an `until` because the intro now shows it from 0.55 s, calendar 30 px lower for the camera push).

Proof — sow029 (45.9 s) re-rendered with Motion v2 vs the uploaded version (`render/kit/motion_stats.py`, 90×160 grey):

| | old (uploaded) | Motion v2 |
|---|---|---|
| mean frame change (10 fps; target 2.5–6) | 1.93 | **3.35** (check.py) / 3.28 |
| frames with visible motion | 36 % | **66 %** |
| longest calm hold | 2.6 s | **2.0 s** |
| one-frame pops (hard cut / element with no motion, 30 fps) | 11 | **0** |
| scene changes | 7 cuts + 7 crossfades | matchCut 5, whipVertical 2, objectMorph 2, zoomThrough 2, maskWipe 1, flashSweep 1, splitReveal 1 |
| hard cuts / 75 s (check.py) | 11.4 | 11.4 |
| boxed product images | 3 scenes (`card`) | 0 (full-bleed) |
| frame 0 → video | poster held 2.6 s, then hard swap | poster 0.23 s, one 0.32 s morph |
| render time (frames only, this container, 4 cores) | — | 57 s for 45.9 s (≈ 75 s per 60 s Short; limit 20 min) |
| check.py | PASS | PASS (−15.6 LUFS, 7.6 MB) |

Caveat: the proof used the 800 px press previews (the full-size Samsung press download API is blocked for us), so
photos are soft; no official clip was used in the proof (the clip path was tested with a scratch clip only).

## Long videos (1920×1080): `SOW_FMT=long`
- `SOW_FMT=long render/kit/build.sh check|stills|video <slug> <work>` renders 1920×1080 (lib.js W/H), watermark top-left
  x 48 y 40 h 56, side margin 96 px, top margin 40, bottom margin 24, no loop back to frame 1 (end card holds), export CRF 23 /
  maxrate 6M / bufsize 12M, thumbnail only (no cover). Headlines: cap ≈ 6 % of 1080, `x`/`maxW` optional.
- Kit objects are drawn for 1080 w: give them `s` ≈ 1.4–1.6. `battery` scales with `scale`, not `s`.
- Chapter starts: a `chapterCard` layer (n, title) at 0.05 s, other layers `show` from ~1.95 s.
- Worked example: scripts/sow015-apple-macbook-pro-proled/cues.kit.json (first long video).

## Poster = frame 1 = cover = thumbnail (PRODUCTION_SPEC §9)
- `cues.thumb` drives all three. A = number-led (uploaded), B = object/twist-led (logged in qa.md).
  emotion: `x` crossMark · `q` questionStamp · `arrow` arrowPointer · `tag` priceTag holding the number · `ear` earWaves.
  Keep `num` short (one number/price, e.g. "$1,349"), words 1–3 and short enough to stay ≥ 14 px at phone size.
  Tall product → set `thumbImg` to a wider official cut-out so the 16:9 product reaches 55 % width.
- Frame 0: put `{"type": "poster", "overlap": true}` first in scene 0 and give the scene the same `bg` as `thumb.bg`.
  **Intro (Motion v2, automatic):** frames 0–6 (0.23 s) are the full poster, pixel-identical with cover.jpg (long:
  thumbnail.jpg) — yt/publish.py uploads frame 0 as the thumbnail. Then in 0.32 s the poster comes alive: number block +
  emotion object spring away, the poster product springs (tilt → 0, lifts, shadow grows) onto scene 0's first `product`,
  the huge words shrink + crossfade into scene 0's first `headline`, the background flips at the half-way beat. Both
  targets show from the end of the morph (their `show` is ignored). The poster's old `until` is ignored.
  **Loop back:** the last 0.35 s run it backwards from the end card (product rises from below, words grow back, the
  number/emotion spring in) and land on the exact poster, so the loop to frame 0 is seamless. `"intro": false` at the
  top of cues.kit.json turns both off.
- `build.sh check` renders the posters and check.py runs the phone test (cover at 180×320, thumbnail at 168×94: text
  ≥ 14 px or FAIL; product size WARN). `build.sh video` writes cover/thumbnail A + B and includes them in sha256.txt.

