# 2-D object library — reuse before you draw (owner 2026-11-19)

Every object is drawn once, saved here, and reused by every future video. Before adding an object, search this file.

## Naming convention
- Object (drawer) names: lowerCamelCase noun, singular, what it IS not what it means: `ramStick`, `chipDie`, `fan`,
  `usbPort`, `ruler` (not `memoryIcon`, `fastThing`).
- One file per category in `components/` (below). New category only when none fits: `components/<category>.js`.
- Register every object in `DRAWERS` in `render.js` with the same name, and add ONE row to the table below
  (name · file · what it shows · animate params · use for). Commit the code (no preview images in git).
- Params: `x, y, size` (centre + height in px at 1080×1920), `color`/`fill` from palette tokens, `t` progress 0–1
  for the animated meaning (fill level, needle angle, slide position).

## Categories → files
| File | Category |
|---|---|
| `objects.js` | everyday measures: sun (brightness), priceTag, calipers, scale, waterDrop, waves |
| `measure.js` | dials and charts: dialScale, clockRing, bars, calendar, slider |
| `health.js` | battery, toggle, ecg (pulse), globe, hourglass, pulseFlame, zoneBar, colourDots, sleepMoon |
| `repair.js` | internals/repair: connector, speaker, cable, usbc, lockScrews |
| `screen.js` | displays: screenPath, motionLines, screenDim, playIcon, loupe |
| `map.js` | worldMap (Natural Earth), countryShape |
| `product.js` | product cut-out + shadows, `fullbleed` photo/clip layer |
| `text.js` | label, headline, counter, bigWord, stamp, wordmark, pill |
| `motion.js` | easing/spring helpers + detail helpers `sheen` (light sweep clipped to a shape), `hilite` (flat top highlight + bottom shade), `burst` (slam specks) — not objects |
| `transitions.js` | scene transitions (not objects): matchCut, zoomThrough, whipVertical, maskWipe, objectMorph, splitReveal, flashSweep |
| `compute.js` | chips and PC parts: chipDie, ramStick, fan, ssd, miniPc, consoleTower, coreGrid, gpuCard, dualTileChip, sharedPool |
| `ui.js` | interface pieces: speechBubble, appTile, rankBadge, progressPips |
| `emotion.js` | poster/scene emotion objects: crossMark, questionStamp, arrowPointer |
| `media.js` | discs, game cases, downloads: disc, gameCase, dvdStack, downloadBar |
| `tracker.js` | keychains and item trackers: keyRing, trackerPing, filmSlide, coinCell, trackerDisc, photoStack, simCard, crowdFind |
| `display.js` | refresh rate + resolution: frameStrip, pixelGrid, monitorOutline, phoneOutline, laptopOutline |
| `outdoor.js` | watches, lights, mountains: watchOutline, lightBeam, mountainSunrise, rotorSpin, serialPlate |
| `ai.js` | AI hardware explainers: ventGrid, paramCloud, tokenStream, hbmPipe, chefFridge, prefillDecodeSplit |
| `cooling.js` | extreme + liquid cooling: ln2Pot, aioPump |
| `money.js` | price multiples, fine print: billStack, finePrint |
| `camera.js` | camera UI: focusFrame, viewfinderPhone |
| `trade.js` | borders, customs, import bans, tariffs: customsGate |
| `charge.js` | charging: cables, plugs, rechargeable cells: plugC (helper), retractCable, aaCell |
| `retail.js` | colourways, bundles, retail boxes: colorSwatchRow, bundleBox |
| `car.js` | cars and tyres: tyreGauge, carSocket, tyreNail |
| `space.js` | satellites, orbital compute, space cooling: satelliteOrbit, serverRack, radiatorUnfold |
| `ports.js` (add) | usbPort (A/C), audioJack, ethernetPort, hdmiPort |
| `audio.js` | dongles, DACs, headphones, TWS earbuds: dacDongle, wiredHeadphones, jackPlug (helper), earbudsCase, bud (helper), dbMeter |
| `gaming.js` | controllers, store shelves, sell-outs: gamepad, soldOutShelf |
| `voice.js` | always-listening / voice AI: squareWatch (helper + watchOutline `shape: square`), convoBuffer, earWaves |
| `clothes.js` | fabric care: sweater, bladeWheel, sparkle (helper) |
| `magnet.js` | magnetic phone accessories (MagSafe/Qi2), drop tests: magSnap, dropTest, magnetQ, accessory (helper: ssd/wallet/battery) |

## Upgrade log (PRODUCTION_SPEC §10: each video upgrades ≥ 2 objects; newest first)
- 2026-12-10 sow043: `downloadBar` v2 — drop shadow, fill hilite + fast sheen, motion streaks + glowing head while filling, ticks light ember as the fill passes, burst when full · `phoneOutline` v4 — `screen: "rec"` (camera viewfinder: thirds grid, pulsing focus brackets, blinking REC dot + running timer, `rec` badge e.g. "4K 120", shutter ring) and `screen: "storage"` (STORAGE bar fills blue/marigold/red to 100 % from `fillAt`, % readout, warning triangle pulses when full). New: `magSnap`, `dropTest`, `thinSide`, `magnetQ` (+ poster emotion `magnet`), magnet.js.
- 2026-12-09 weekly improvement (for the Mon PC-hardware category): `gpuCard` v2 — drop shadow, backplate edge + screws, fin stack between the fans, shroud facets + highlight/shade + sheen, 16-pin plug + cable (`plug: false` hides it), PCB edge + SMD row, PCIe sheen; fans idle slowly and spin up at `spinAt` (blur disc + ghost blades), `glowAt` lights a light bar with a running glint · `fan` v2 — rubber corner pads + screws, bevel highlight/shade + sheen, back struts, blade leading-edge highlights, hub sticker whose mark shows the spin; `spinAt` (default entrance) → blur disc + ghost blades when fast; `ring` = marigold light ring; `label` · `ssd` v2 — spring slide-in + contact shadow, controller (pin-1 dot) + DRAM + 2 NAND with highlights, SMD rows, pin traces, gold pin sheen; `hotAt` = chips heat to ember + heat waves rise (throttling); `label`.
- 2026-12-09 sow042: `gauge` v3 — `steps` n: the needle clicks through n numbered stop pads outside the bezel (spring per click, `stepEvery` 0.32 s), pads light marigold + burst when reached (3 speeds, modes) · `slider` v2 — drop shadow, track hilite + sheen, minor ticks, shaded knob with glint + squash-bounce + burst on arrival, `steps` = detent dots and the knob clicks through them, `words` [left, right] replace the suns (e.g. LIGHT / THICK). New: `sweater`, `bladeWheel` (clothes.js).
- 2026-12-08 sow041: `countryShape` v2 — `hl` = a real state/province outline (make_countries.py `--sub` from Natural Earth admin-1, same projection; `USA@lon0,lat0,lon1,lat1` keeps only the contiguous US) drawn as a thin border, filled ember + pulsing ring at `hlAt`; `pinAt` drops a marigold map pin (hilite, growing ground shadow) on its centre with a `pinLabel` pill + leader line (`pinSide`) · `watchOutline` v2 — `shape: "square"` = rounded-square smartwatch (crown with ridges + side button, stitched strap, case hilite, glass glint, screen sheen). New: `convoBuffer`, `earWaves` (+ poster emotion `ear`), voice.js.
- 2026-12-07 sow040: `toggle` v3 — `invert`: starts ON (marigold, knob right) and switches OFF at `flipAt` (knob slides left, track greys; `words` [before, after], e.g. ["ON","OFF"]) for "paused", "power down" · `waterDrop` v2 — drop stretches as it falls, inner shade + white glint, crown splash (3 droplets) + blue splash specks on impact. Kit fix: an object's optional SFX trigger (`squeezeAt`, `flipAt` …) that is not set no longer fires a sound at scene start. New: `aioPump` (cooling.js).
- 2026-12-07 sow039: `trackerPing` v2 — ground shadow that grows as the pin falls, squash-bounce + ember burst on landing, pin
  hilite + sheen + glint, two-tone rings (ember/marigold), `label` pill under the tip, `dim` = grey pin without rings · `crossMark` v2 —
  flat drop shadow, wreck-red splatter on the slam, white highlight stripe on both bars, slight tilt wobble. New: `simCard`, `crowdFind` (tracker.js).
- 2026-12-06 sow038 (long): new `tokenStream`, `hbmPipe`, `chefFridge`, `prefillDecodeSplit` (ai.js); no existing object upgraded (speed run).
- 2026-12-04 sow037: `gameCase` v2 — drop shadow, hilite + sheen, blank top banner strip, spine grip ridges, landing wobble · `clock`
  (clockRing) v2 — full circles now draw (1e-4 fix: the track and rim were invisible before), drop shadow, `ticks` n marks light as the
  sweep passes (12 = months), white end knob with marigold glint, echo pulse when the ring is full. New: `gamepad`, `soldOutShelf` (gaming.js).
- 2026-12-04 sow036: `toggle` v2 — drop shadow, track hilite + sheen, shaded knob with glint, state `words` [off, on] on the free side
  of the track, `label` above (e.g. "ANC"), burst + knob squash on the flip, soft marigold glow pulses while on, `s` scale ·
  `battery` v3 — drained cells leave red dashed ghosts + a falling drop, `labelTo` swaps the label at `drainAt` with a squash-bounce
  (wreck red, e.g. "60 H" → "~40 H"). New: `earbudsCase`, `dbMeter` (audio.js).
- 2026-12-03 sow035: `audioJack` / `usbPort` — flat drop shadow, panel hilite + sheen, 4 corner screws, metal collar + glint in the
  3.5 mm socket, wreck-red splatter when the cross lands · `speechBubble` — flat drop shadow, typing dots for 0.22 s, then the words
  spring in one by one (60 ms stagger), hilite + sheen. New: `dacDongle`, `wiredHeadphones` (audio.js).
- 2026-12-03 sow034: `priceTag` — `reveal` + `revealAt` (guess the price: "?" marks bob in turn, then the digits spin like a slot
  machine for 0.35 s and land on the real price with a squash-bounce, burst and a swing kick + thud), `s` scale, `swing` amplitude ·
  `frameStrip` — `k` speed per Hz (≈ 3 for 60–120 Hz), `slowAt` + `hzTo` brake smoothly (integrated position, no jump), low rate
  stutters in half-cell steps, `labelTo` swaps the cell label with a squash-bounce, wreck-red frame, motion streaks while fast ·
  `number` — `comma: "in"` = Indian grouping (₹3,99,900) · `progressPips` — waiting digits warm grey #5E5750 (≥ 4.5:1 on paper). New: `laptopOutline`.
- 2026-12-02 sow033: `thermometer` — glass highlight, minor ticks, meniscus, liquid turns ember when hot (> 0.7) and wobbles, bulb glint,
  sheen, heat shimmer above a hot tube · `callout` — echo ring pulses out every 1.6 s after the draw-on (alpha ≤ 0.42) ·
  intro: `fullbleed` `posterTarget` (true or {"padTop": px}) lets the poster photo grow into scene 0's full-bleed photo when there is no product cut-out.
- 2026-12-02 sow032: `phoneOutline` — `screen: "charge"` (big battery glyph, red sliver → marigold fill over 1.4 s, pulsing bolt,
  rising sparks) + USB-C plug and cable rise into the bottom port at `chargeAt` · `battery` — drop shadow + white body, terminal
  highlight, glass hilite + sheen, `bolt` (charging bolt springs in when full and pulses), `label` under the cell (hides day dots).
- 2026-12-01 sow030: `phoneOutline` — `screen: "map"` (own drawn street map, river, park, pin drops + radar rings), `alertAt`/`alert`
  notification card drops in + phone buzzes, `mark` "x"/"tick" badge slams in with a burst at `markAt`, `cam` "island" ·
  `keyRing` — drop shadow, ring highlight, 2nd (ember) key behind, blade shading + groove, sheen on the bow, `tag` hangs a
  generic tracker on the ring, `lostAt` = the bunch tips, falls and fades. Fonts: latin-ext merged (₹ renders; setup.sh).
- 2026-11-30 Motion v2 (the 10 most-used objects in sow020–sow029):
  `pill` — springs in (0.7 → 1, rises), drop shadow, flat highlight, ink rim + inner light rim, sheen every 3.1 s, text shrinks to fit the pill ·
  `questionStamp` — drop shadow, flat highlight, dashed inner ring that rotates, "?" with offset shadow, ink splatter on the slam, wobble, sheen ·
  `scoreTable` — zebra rows, bar highlight + white end knob, sheen on full bars, score rolls up with the bar, green tick on a full score, TOTAL rule draws + value springs ·
  `priceTag` — string curves and lags the swing, pin, metal eyelet ring, folded corner, dashed inner rule, highlight/shade, sheen ·
  `stamp` — double rule, ink-bleed ring + splatter on landing, settle bounce, knocked-out ink specks ·
  `calendar` — page stack behind, metal binder rings, header highlight, page shades while it flips, sheen ·
  `ramStick` — spring drop with bounce, real notch gap, gold traces, SMD row, chip highlights, sheen per stick ·
  `gauge` — bezel ring, drop shadow, needle springs past and settles exactly on the value, needle shadow + counterweight + marigold hub, glass glint ·
  `chipDie` — drop shadow, SMD caps, pin-1 marker, heat-spreader highlight + sheen, lit cells get a highlight ·
  `bars` — spring growth (exact to scale after 0.9 s), axis with ticks, soft contact shadow, left highlight, sheen, labels pop with a spring.
- Every object also gets the generic Motion v2 spring entrance + idle breathe from render.js (`"alive": false` to opt out).

## Index (one row per object — keep it updated)
| Name | File | Shows | Animate (`t`) | Use for |
|---|---|---|---|---|
| sun | objects.js | sun with rays | rays grow | brightness, nits |
| priceTag | objects.js | tag with string + hole (`s` scale, `swing` amplitude) | swings; `reveal` + `revealAt`: "?" bob → slot-roll onto the real price | price, guess-the-price |
| calipers | objects.js | calipers with scale | jaw slides | thickness, mm |
| scale | objects.js | balance scale (`weight` = text on the weight, default "25"; "" for none; `s` = size) | tips, levels at `levelAt` | weight, g/kg, "X for Y" trade-offs |
| waterDrop | objects.js | drop + ripples | ripples | water rating |
| waves | objects.js | sound waves | bars move | audio |
| dialScale | measure.js | dial | needle | speed, %, scores |
| clockRing | measure.js | clock ring | sweeps | hours, battery life |
| bars | measure.js | bar chart to scale | bars rise | comparisons |
| calendar | measure.js | calendar page | flips | dates |
| slider | measure.js | slider | knob slides | ranges |
| battery | health.js | battery with cells + % ticks (v3: `labelTo` swap at `drainAt`, drained cells leave ghosts) | fills; `drainTo` + `drainAt` drain | battery, Wh |
| toggle | health.js | switch (v2: `label` above, `words` [off, on] in the track, `s`) | flips at `flipAt` (burst, glow while on) | on/off features |
| ecg | health.js | pulse line | draws | heart rate, health |
| globe | health.js | simple globe | spins | worldwide |
| hourglass | health.js | hourglass | sand falls | waiting, delays |
| sleepMoon | health.js | marigold crescent moon (rocks) + drifting Zz + twinkling stars over a dashed night baseline; `n` reading dots on stems with optional `labels` ('' = none), `gap` px apart (~760 wide at n 5) | springs in at `at`; dots rise one by one from `dotsAt` (0.14 s apart) | sleep tracking, overnight readings, bedtime, "while you sleep" |
| connector / speaker / cable / usbc / lockScrews | repair.js | internals | enter/pop | teardowns, repair |
| screenPath / motionLines / screenDim / playIcon / loupe | screen.js | screen parts | — | displays, zoom |
| worldMap | map.js | real map, country filled, pin | pin drops | launch regions |
| countryShape | map.js | one country's real Natural Earth 1:50m outline (`iso`, `h` tall, marigold fill, ink edge, light sweep), `label` under it; needs assets/countries.json from `render/tools/make_countries.py <ne50> <out> DEU ITA …` | springs in; flag pole + pennant with `price` drops in at `priceAt` (`side` 1 right / −1 left) | regional price gaps, "in Germany vs Italy", country launches |
| counter / headline / bigWord / stamp / pill / label / wordmark | text.js | text elements | roll / reveal | numbers, words |
| chipDie | compute.js | CPU package with pins, die cells | cells fill one by one (`fillAt`); `mode: "gpu"` = dense core field | cores, chips, NPU |
| ramStick | compute.js | RAM sticks (PCB, chips, gold contacts) | `n` sticks drop in and stack | memory, GB |
| fan | compute.js | v2 square fan, 7 blades, pads, struts, hub sticker (`label`) | spins up at `spinAt` → blur disc; `ring` light ring | cooling, watts, noise, RPM |
| miniPc | compute.js | generic unbranded mini PC box | pops in | rival product without its image |
| usbPort / audioJack | ports.js | USB-A socket / 3.5 mm jack on a panel | red cross draws on at `crossAt` | missing ports |
| dacDongle | audio.js | generic USB-C DAC dongle, side view (~900×140 at `s` 1): USB-C plug (left) + short S cable + dark housing with a 3.5 mm socket (right), no logo; `label` under it; `flip` = mirrored (socket on the left at x −384) | springs in; `gold` + `goldAt`: plug shell turns gold, star glint + fast sheen; `glowAt`: marigold rings pulse round the socket; `wavesAt` (+ `dense`): sound arcs out of the socket; `mode: "split"` + `splitAt`: the cable becomes a cut-away tube, ember music wave (top) and ink power bolts (bottom) drift apart with a dashed shield between | USB DACs, adapters, dongles, "signal vs power", hi-res audio |
| wiredHeadphones | audio.js | generic over-ear headphones (band with marigold padding, metal sliders, cups with cushions), coiled cable from the left cup to a 3.5 mm plug (tip at `plug` [dx, dy], pointing +x) | springs in; `plugAt`: plug slides 110 px into the socket + burst, then music notes float from the cups; `heartAt`: red heart springs in above the band and beats | wired audio, "plug in your headphones", headphone jack stories |
| earbudsCase | audio.js | generic open TWS case, front view, no logo (~520×560 at `s` 1, (0,0) = case centre): shell with hilite + sheen, hinged lid, two stem buds (ear tips, touch pad, gold contacts) in cradles, status LED; `dark` = black case, `col` body colour, `label` under it | `openAt` lid swings open; `liftAt` buds spring up and float; `mics` 1 → 2 mic holes per bud light marigold one by one from `micsAt` + "n MICS" pill | TWS earbuds, cases, mic counts, "buds" without a brand image |
| dbMeter | audio.js | noise-cancelling meter (~880×300 at `s` 1, (0,0) = bar centre): ear with red noise waves on the left, bar 0..`max` dB (40) with ticks every 5, numbers every 10, `ghost` dashed marker, `label` | `fillAt` fills to `value` (0.6 s) with a rolling "n dB" bubble riding the edge, waves shrink ("shh"); `toAt` → `toValue`; `cross` + `crossAt` = red strike + "0 dB" (no ANC) | ANC dB, noise reduction, loudness comparisons |
| gamepad | gaming.js | generic unbranded twin-grip controller, front view (~560×380 at `s` 1, (0,0) = body centre): bumpers, touchpad + marigold light bar, d-pad, 4 plain dot face buttons (NO console symbols), 2 sticks, centre buttons, hilite + sheen; `col` white / red / black / palette token / hex | pops in; `pressAt`: face buttons blink in turn, sticks nudge, pad wiggles once + marigold burst | console bundles (controller colour), gaming, "comes with a controller" |
| soldOutShelf | gaming.js | store shelf unit (~840×640 at `s` 1, (0,0) = centre; tag hangs inside the top row): pegboard back, 2 shelves × `n` (4) boxed consoles (own drawing), price strips on the shelf edges | `emptyAt` boxes lift + vanish one by one (`every` s) leaving dashed empty spots + red price strips; `soldAt` a red "SOLD OUT" tag (`label`) drops and swings on two strings | sell-outs, shortages, stock, "hard to find", pre-orders |
| ruler | measure.js | ruler with cm ticks (`n`, major every 5) | slides up | size, cm |
| gauge | measure.js | semicircle dial, 21 ticks | needle sweeps to `value`/`max`; optional red `mark` | watts, scores, % |
| thermometer | measure.js | bulb + tube | liquid settles at `level` 0–1 | temperature, runs cool/hot |
| reviewCard | objects.js | review page with lines | tick draws on at `tickAt` | "reviews say", tests |
| slash | objects.js | red strike line | draws on | price cut, old value |
| consoleTower | compute.js | generic unbranded games console (tower + stand), `dark` variant | pops in, power light turns on | consoles, platforms |
| disc | media.js | optical disc with sheen + hub | pops in, sheen turns | discs, physical media |
| gameCase | media.js | game case with `cover` image (asset name) | opens at `openAt` → blank code slip + EMPTY hub | "no disc in the box", physical vs digital |
| dvdStack | media.js | side-view stack of `n` discs | discs drop and stack | storage size as DVDs (4.7 GB each) |
| downloadBar | media.js | arrow badge + progress track, 10 % ticks | fills to `to` (0–1) from `fillAt` | download size, install, progress |
| ssd | compute.js | v2 M.2 2280 SSD (controller, DRAM, 2 NAND, SMD, gold pins, notch; `label`) | springs in from the right; `hotAt` chips glow ember + heat waves | storage, TB/GB, throttling |
| crossMark | emotion.js | thick red ✕ with ink outline | slams in at `at` | "no X", missing feature (poster emotion `x`) |
| questionStamp | emotion.js | round marigold "?" stamp | slams + tilt | open question, curiosity gap (poster emotion `q`) |
| arrowPointer | emotion.js | fat curved red arrow, `angle` = direction | slides in | point at the catch (poster emotion `arrow`) |
| fullbleed / clip | product.js + render.js | photo or official clip edge to edge (fit cover/width), push-in, scrims behind text, `keep` box crop check | push over the scene; clip plays from `at` | big product photos, lifestyle shots, official clips (never boxed) |
| poster | ../poster.js | §9 poster: huge product + 1–3 huge words + accent number + one emotion object | gentle tilt float | frame 1 (layer `poster`), cover.jpg, thumbnail.jpg (A/B) |
| speechBubble | ui.js | rounded bubble + tail (`tail` left/right), `text` inside or `wavy` lines | pops in; wavy lines draw on | talking, voice assistants, quotes-free "says" |
| appTile | ui.js | generic rounded app icon (house glyph, not a brand icon) + `label` | pops in | apps shutting down/moving, "the X app" |
| coreGrid | compute.js | dark die with a grid of tiny core cells (`cols`×`rows`, `w`×`h`) | cells sweep-fill left→right from `fillAt` | core counts, "50,000 cores", parallelism |
| gpuCard | compute.js | v2 generic 2-slot graphics card: shroud, 2 fans, fin stack, backplate, 16-pin plug (`plug`), bracket + ports, PCIe fingers, `label` | pops in, fans idle → spin up at `spinAt`; `glowAt` light bar | consumer GPU comparisons, PC builds (no brand imagery) |
| dualTileChip | compute.js | one package (green substrate, pins) with a CPU tile (`cpu` cores: half big, half small) and a GPU tile (dense core field), `labels` [CPU, GPU] on ink tags; ~760×460 at `s` 1 | `joinAt`: tiles slide together onto the package; `fillAt`: cores light up; `linkAt`: centre bridge glows marigold, packets flow both ways | superchips, CPU+GPU on one package, chiplets, NVLink / chip-to-chip links |
| sharedPool | compute.js | CPU + GPU chips on pipes into ONE memory tank (marigold liquid, wavy top, level ticks), `label` under it; ~640×640 | `fillAt` fills to `level`; `split` + `mergeAt`: two small tanks merge into one big one; `pipe` text + `pipeAt`: narrow pipes with flow dots (bandwidth limit) | unified / shared memory, "one pool vs two", memory bandwidth limits |
| miniLedStack | screen.js | display cross-section: glass → LCD (RGB filter cells) → mini-LED backlight in zones, labels on the right | layers rise bottom-up from `at`; LEDs light + rays at `litAt` | mini-LED / LCD explainers, blooming |
| oledStack | screen.js | display cross-section: glass → (touch, `touch`) → 1–2 self-lit OLED pixel layers (`layers`) | `layer2At` drops a 2nd layer (tandem); `crackAt` cracks + peels the layers; `offAt` pixels off | OLED / tandem OLED, teardown damage |
| starScreen | screen.js | screen with bezel showing one white star on black (`zones` grid) | `bloomAt` zone glows + halo (blooming); `offAt` pixel grid all off | contrast, blooming vs true black |
| fingerTap | emotion.js | index finger tapping, marigold ripple rings (tip at x, y) | finger comes down, taps at `tapAt` | touch screens; poster emotion `tap` |
| chapterCard | text.js | "CHAPTER n" pill + big title on a paper band | rises at `at`, holds `hold` s (1.5), slides away | long-video chapter starts |
| scoreTable | measure.js | VERDICT.md table: rows label + bar + "score/max", optional TOTAL | each row slides in at its `at`, bar fills | verdict breakdown (long videos) |
| keyRing | tracker.js | split key ring + 2 chain links + a key (`s` ≈ 1, ~555 px tall) | drops in, key swings and settles | keychains, "finds your keys" |
| trackerPing | tracker.js | map pin (tip at x, y) + 3 radar rings looping round the tip | pin drops in from 200 px above | item trackers, Find My / Find Hub, "locate" |
| filmSlide | tracker.js | 35 mm cardboard slide mount with amber film window + sheen | pops in; `beamAt` = projector appears left (x −380) + light cone | film/retro looks, slides, photos |
| coinCell | tracker.js | battery socket, coin cell with "+" and `label` (e.g. CR2032), twist cover with slot | cover twists open at `at`+0.25 and lifts; old cell slides out, new drops in at `swapAt` | replaceable coin-cell batteries |
| trackerDisc | tracker.js | generic round tracker (metal rim, white face, no logo), r 140 | pops in, floats | rival tracker without its image (label it with text) |
| photoStack | tracker.js | `n` mini photo cards fanned into a pile | cards land one by one (0.07 s apart) | photo counts, galleries, storage in photos |
| simCard | tracker.js | SIM card (~300×380 at `s` 1): white body with cut corner, dashed nano break-out line, gold chip with contact lines, drop shadow, `label` under it | springs up, tilts gently; `crossAt` = red ✕ slams over it with a splatter | "no SIM needed", eSIM, cellular vs not |
| crowdFind | tracker.js | own street-map card (~900×700): blocks, roads, park, lost tag = grey dot; `empty` = field + trees, no people | `passAt`: a person with a phone walks across, a dashed Bluetooth arc links to the tag, dot turns marigold + pin drops (location updated); `waitAt` (empty): clock badge ticks, "?" bobs over the frozen dot | crowd-sourced finding networks (Find My / Find Hub), "needs phones nearby" |
| frameStrip | display.js | film strip (sprocket holes) of frame cells scrolling left, each stamped `label`; `w`, `n` cells | scroll speed ∝ `hz` (`k` px/s per Hz, 0.32); `slowAt` + `hzTo` brake to a lower rate (stutter, red frame, `labelTo`) | refresh rate, frame time, fps |
| pixelGrid | display.js | two same-size grids: 4×4 vs 2×2 pixels with RGB subpixels, `labels` under each; `size`, `gap` | pixels fill in sequence; `quarterAt` rings one big pixel + dashed lines = 4 small | resolution modes, "a quarter of the pixels", 4K vs 1080p |
| monitorOutline | display.js | generic unbranded flat monitor (bezel, screen sweep, neck, base, LED), `label` under it; `w` | pops in, light sweep | rival monitor without its image (name as text only) |
| phoneOutline | display.js | generic unbranded slab phone (punch-hole, side buttons, screen sweep), `size` text on screen, `label` under it; `h` | pops in, light sweep | rival/older phone without its image (name as text only), screen-size compare |
| laptopOutline | display.js | generic unbranded open laptop, front view: lid (bezel, camera dot, screen), hinge, deck in perspective (3 key rows, trackpad), USB-C port on the left edge, `label` under it; `w` = lid width (deck 1.16 w, total ≈ 0.75 w tall) | pops in; `screen` 'charge': battery glyph fills marigold from `chargeAt` + pulsing bolt; 'grade': colour-grading app (footage, RGB curves draw on, colour wheels turn); `cable` [dx, dy] = cable from that point into the port, current dots flow from `chargeAt`; `mark` 'tick'/'x' badge at `markAt` | laptop charging from a monitor/dock, "works with your MacBook", pro apps / colour grading, rival laptop without its image |
| watchOutline | outdoor.js | generic unbranded round watch: case, bezel with 60 ticks, 4 buttons, strap stubs, `screen` text, `label` under it; `size` = case Ø | pops in, light sweep on the screen | rival/older watch without its image (name as text only) |
| lightBeam | outdoor.js | small LED + warm marigold cone (3 nested cones, alpha < 0.5 so it never counts as an overlap); `angle` rad (0 = right), `len`, `spread`, `level` 1–3 | switches on at `at`; `steps` [times] raise the level; `flickerAt` blinks off once | flashlights, torches, headlights, projectors |
| mountainSunrise | outdoor.js | flat 3-peak ridge with snow caps, sun behind (ridge base centred at x, y; `w`) | `riseAt` + `dur`: sun rises, peaks go dark → dawn | outdoor/expedition gear, early starts, "before sunrise" |
| ventGrid | ai.js | dark perforated plate: `cols`×`rows` rounded holes (`size` px square), bevel, `label` under it | pops in; rows light up bottom→top with a marigold glow from `litAt` over `dur`, then a light sweep | vents, airflow, cooling, speaker grilles, perforated cases |
| paramCloud | ai.js | cluster of `n` nodes + links (radius `r`), every 5th node ember, `label` under it | grows outward from the centre over `dur`; nodes breathe | AI model size, parameters, neural nets |
| rotorSpin | outdoor.js | watch movement from the back: case ring, plate with perlage + jewels, marigold half-moon rotor (`r`), `label` under it | pops in; at `spinAt` a flick arrow draws on and the rotor spins fast then settles, marigold motion trail | automatic movements, "flick to spin", self-winding, rotating dials |
| serialPlate | outdoor.js | brushed caseback plate with 4 screws, `label` ("LIMITED EDITION"), "No. `num` /" + edition total (`w`) | grey slots until `scrambleAt`, slots spin blank for `dur`, land on `total` ("???" in wreck red) — never shows invented digits | numbered/limited editions, undisclosed counts, serial numbers |
| ln2Pot | cooling.js | copper LN2 pot on a bare die + PCB strip (side view), machined rings, frost band with sparkles, `label` under it (~620 px wide incl. vapour, ~760 px tall incl. flask) | pops in; `pourAt`: dewar flask tips in from the upper right and pours, pot fills, frost creeps up, vapour curls spill over the rim and roll down (alpha ≤ 0.45, never an overlap) | overclocking records, liquid nitrogen / extreme cooling, "ran on ice" |
| aioPump | cooling.js | side view of an AIO liquid-cooler pump block: PCB strip, CPU, copper cold plate, round pump housing (`col` black/white) with cap ring, 2 tubes rising up, mounting bracket arm on 2 screw posts, `label` under it; ~760×640 at `s` 1, (0,0) = housing centre, board bottom +220, tube tops −450 | pops in; `squeezeAt`: bracket bends, housing squashes, red pressure arrows pump down; `crackAt`: hairline crack draws on (white + wreck red) with red specks; `leakAt`: coolant drops loop down to a growing pool on the board; `swapAt`: old bracket slides out left, marigold bracket with a NEW pill slides in, arrows turn calm green; `cracked`: crack already there; `arrows: false` hides them | AIO / liquid-cooler defects, mounting pressure, leaks, replacement parts, "a part can't fix a crack" |
| billStack | money.js | `n` generic cash bundles (cream notes, marigold band with `label`, no real currency design) stacked upward from (x, y) = bottom centre, `w` ~560; `plus` adds a smaller wreck-red "+" bundle on top | bundles drop one by one from `at` (`every` 0.22 s); "+" lands at `plusAt` | "3× the price", price multiples, "costs N of these", "more than N×" |
| finePrint | money.js | white claim card (~780×520; lens hangs ~150 px below): `claim` big + two grey fine-print lines with a tiny "*" | pops in; at `zoomAt` a magnifier springs in over the fine print and shows `note` large in wreck red ("\n" = 2 lines) | asterisk claims, "up to", marketing fine print, conditions behind a headline number |
| focusFrame | camera.js | tap-to-focus square: marigold corner brackets on an ink outline, centre tick, optional exposure slider with sun knob (`exposure`, default on); `size` px | pops in (1.45→1) at `at`, pulses once; drags by `dx`,`dy` at `moveAt` (0.45 s) | camera autofocus, tap-to-focus, "the box in the camera", camera-UI patents |
| viewfinderPhone | camera.js | generic unbranded phone showing a flat drawn camera scene (sky, sun, clouds, hills, tree, red flower, dark control strip with shutter / gallery / flip); `h` tall; flower at (−0.2w, +0.16h), tree at (+0.2w, −0.02h) from centre (w = 0.47h) | pops in; clouds drift, flower turns | camera features without a real camera-app screenshot; pair with fingerTap + focusFrame |
| rankBadge | ui.js | round numbered list badge "#n" (marigold `gold` or paper face, rotating dashed ring, hilite, sheen), `r` radius; `dim` = greyed/waiting | slams in (1.6 → 1, burst) at `at`; `pulseAt` = one pulse | "3 under ₹X" lists, rankings, "number one/two/three", top-N |
| progressPips | ui.js | open-loop progress row `1 · 2 · 3 · ?` on a rail: paper pips (stone digits) → marigold when filled (hilite, burst), `last` pip ('?') ember-outlined + wobbling until it fills, the next pip breathes a marigold ring; `n`, `r` 46 (digits ≥ 30 px at 720 w; 3–4-char `labels` need `r` ≥ 64), `gap` 150; row ≈ (n−1)·gap + 2r wide | pips pop in (70 ms stagger) at `at`; pip i fills at `fills[i]` (spring + click SFX), the rail draws on to it; repeat the layer in later scenes with past fills as negative times + `at: -1` | the payoff promise ON SCREEN during the 10–20 % drop zone: "3 under ₹X" item count, feature stack → catch → verdict, guess-the-price steps |
| retractCable | charge.js | round reel (lavender centre with wound spiral) + two USB-C cable ends, cm scale under it with marigold fill + "n cm" readout (hidden < 5 cm), `label`; ~±(len+125) px wide, `len` 400 = `cm` 100 | springs in; `pullAt`: ends pull out over 0.7 s (reel spins, count rolls); `backAt`: ends snap back in | retractable cables, cable length, "pulls out to 1 m", reels/tape measures |
| aaCell | charge.js | upright AA cell (150×520) with a USB-C port in the + cap, charge window with % ticks, `label` under it | `plugAt`: USB-C plug on a cable drops into the port; `fillAt`: level rises to `to` (1.1 s) with a glowing bolt + optional `pct` readout | USB-C rechargeable batteries, charging, "no charger needed", battery level |
| customsGate | trade.js | border barrier: pivot post with warning lamp + counterweight, red/white striped arm, rest post with fork, base plates, optional `label` sign (e.g. "US"); (0,0) = arm centre when down, posts reach +266; `w` | rises in; arm swings down from upright at `dropAt` with a bounce, lamp blinks once down | import bans, customs, tariffs, region locks, "blocked from the US" |
| colorSwatchRow | retail.js | row of colour dots (ink rim, glint, sheen), optional "=" between dots (`eq`), `colors` [hex], `r`, `gap`; shared `price` pill under the row | dots pop in one by one from `at`; `ringAt` draws a marigold ring round dot `ring` (lifts + burst); `priceAt` springs the pill in | "same price in every colour", colourways, special editions vs standard |
| bundleBox | retail.js | white retail box with a clear window showing `items` (asset names, whole), red front band with `label` (default BUNDLE ONLY), lid; `w`×`h` (620×560) | pops in; `closeAt` lid swings shut (burst); `lockAt` padlock drops onto the band and swings | bundle-only accessories, exclusives, "not sold separately", box contents |
| tyreGauge | car.js | round tyre-pressure dial on a hose + chuck: bezel, 270° scale 0..`max` (150), red LOW zone to `low`, tick labels `ticks` ([0,150]), unit, optional digital `readout`, `label`; `r` 220 | needle starts at `from`, moves to `value` at `moveAt` over `dur` (springs up / eases down + wobble), readout rolls with it | tyre pressure, PSI, "low tyre", inflators, any pressure |
| carSocket | car.js | 12 V accessory socket in a dash panel (side cut-away: sleeve, + contact) + plug with tip, side springs, grip, LED, cable; `label` under it; ~800 px wide | springs in; `plugAt`: plug slides in from 230 px out, kicks, LED glows, current dots run up the cable | car 12 V / cigarette-lighter power, "plugs into your car", corded vs cordless |
| tyreNail | car.js | tyre tread section (curved, tread blocks, sidewall, rim edge), `w` 820, `label` | `inAt`: marigold "air in" arrow pulses from the left; `nailAt`: nail hammered in + burst + red crack; `leakAt`: air puffs leak out (alpha ≤ 0.42) | punctures, "only adds air", tyre damage, leaks |
| satelliteOrbit | space.js | generic unbranded satellite: gold-foil body with crinkles, dish, 2 solar wings of 3 hinged cell panels; dashed marigold orbit arc with travelling dots; optional `globe` cap below (ocean, land, city lights), `chip` (GPU chip on the body), `label`, `dark` (paper label); ~800 px wide at `s` 1 | pops in, bobs; `deployAt` wings unfold panel by panel; `sunAt` wings glint + energy dots run into the body; `parked` = wings folded on a ground pad (not launched) | satellites, space computing, solar power in orbit, "not launched yet" |
| serverRack | space.js | data-centre rack: frame, header display, `trays` compute trays (vents, marigold handles, blinking LEDs), `h`×`w` (860×340), `labels` | `shrinkAt`: a copy flies right and shrinks to `shrinkTo` (1/3) next to a dashed ghost of the full size + size bracket; `cables` + `cutAt`: front cables snap, fall, fade; `midplaneAt`: green PCB midplane slides in | servers, AI racks, "a third the size", cableless designs, data centres |
| radiatorUnfold | space.js | dark compute module + marigold liquid loop to `n` radiator panels per side (fins), `label`, `dark`; ~730 px wide (+heat waves) | `unfoldAt`: panels fan out from edge-on; `flowAt`: flow dots out along the top, back along the bottom; `heatAt`: panels tint hot→cool, red heat waves radiate (alpha ≤ 0.45) | cooling, radiators, space thermal design, liquid cooling loops |
| tokenStream | ai.js | chat window (title bar dots, grey prompt pill), word chips land one at a time + blinking ember cursor, `label` under it; `w`×`h` 860×330 at `s` 1 | `startAt` + `every` s per token (chips spring in, newest marigold); `prompt: false` hides the prompt pill | LLM output, "types one token at a time", tokens, decode speed |
| hbmPipe | ai.js | AI die (busy cells) ← pipe ← 2×2 HBM stacks, labelled packets (`labels`) crawl to the die; `stackLabel`, `label` under the pipe; ~1080×520 at `s` 1, die centre at x −470 | `width` px pipe; `widenAt`→`widenTo` (packets speed up), `narrowAt`→`narrowTo`; `hlAt` lights + rings the stacks | memory bandwidth, memory-bound, HBM vs SRAM |
| chefFridge | ai.js | flat chef (hat, buttons) at a stove + steaming pot (CHIP), fridge (MEMORY) `dist` px right, dashed path, floor line; ~1440×770 at `s` 1 | `walkAt`: walks to the fridge and back every `trip` s with a TRIP n counter; `moveAt`: fridge slides next to the stove, steam speeds up; `waitAt`: chef taps a foot | memory-bound metaphor, "the fridge moved" (SRAM / on-chip memory), latency |
| prefillDecodeSplit | ai.js | two chips with pins: PREFILL (lavender, big cells) + DECODE (mint, SRAM cells), `names` under them, link with moving packets, `sdk` pill under the link; ~1440×570 at `s` 1, centre between the chips | `linkAt` link draws; `promptAt` prompt card flies into chip 1; `handAt` ember hand-off arc 1 → 2; `tokensAt` token chips stream out of chip 2 (`every`) | prefill/decode split, disaggregated inference, two-chip systems |
| convoBuffer | voice.js | always-listening wearable explainer, ~900×700 at `s` 1 (centre = between watch and bar). `mode` 'rewind': unbranded square watch with live mic bars, two wavy speech bubbles beside it, rolling buffer bar under it (`seconds` ticks, sound bars scroll left, oldest fade, newest ember) · 'recap': day ring sun → moon around a big watch · 'alert': wearer bust (watch on chest) between two grey bystanders, `label` optional | rewind: `captureAt` crown glows + specks, bar freezes and flies up as marigold dots, face becomes a text card (wavy lines) · recap: ring sweeps from `at` to `summaryAt`, 9 bubbles funnel into the watch, then a "RECAP" card with 3 bullets + burst · alert: `alertAt` bell pops + rings over the wearer (wearer lights marigold; `who: 'both'` = everyone), `muteAt` crossed-out grey bells + wreck specks over bystanders | "last N seconds" buffers, always-listening AI, ambient recording consent, who gets notified |
| earWaves | voice.js | flat ear with 3 marigold sound arcs (ink-cased) coming in from the left, ~300×300 | pops in; arcs pulse | poster emotion `ear`; "it hears you", listening features, audio privacy |
| squareWatch | voice.js | helper (also `watchOutline` `shape: square`): rounded-square smartwatch, `face(ctx, fw, fh)` callback draws the clipped screen, `crownGlow` 0–1 | — | any modern smartwatch without its image |
| sweater | clothes.js | knit crew-neck sweater (cable ribs, V-stitch rows, ribbed hem/cuffs/collar, sheen), grey fuzz pills that wobble; `size` = height, ~1.75 × size wide incl. sleeves; `col`, `n` pills | pills pop in; `shaveAt` + `sweep`: a marigold shaver band sweeps top → bottom, pills under it vanish in specks, then sparkles; `split` = pilled left / clean right (dashed line); `clean`; `label` pill | fuzz, pilling, lint, fabric care; poster emotion `sweater` |
| bladeWheel | clothes.js | steel rotor: mesh-dot guard ring, `n` curved blades with sharpened-edge glint, marigold hub + screw; `size` = diameter | `countAt`: number badges 1…n pop at the blade tips (0.12 s apart); `spinAt`: spins up over 0.6 s with blur ghosts + swirl streaks, badges fade | blade counts, shavers, fans, grinders, blenders |
| magSnap | magnet.js | generic phone from the BACK (camera bump top-left, side buttons, USB-C port, no logo) with a dashed marigold magnet ring (12 segments); accessory `kind` 'ssd' (arched silver slab, LED, USB-C stub + short cable to the phone) / 'wallet' / 'battery'; `h` 620 (w ≈ 0.49 h), `label` under it, `side` 1/−1 = fly-in side | accessory flies in (ease-in pull, field arcs pulse) and SNAPS at `snapAt` (squash + burst + ring flash, LED lights); `fail`: grey dashed ring + red cross, it touches, slides and falls off; `caseAt`: clear case slides up, ring lights on the case, accessory snaps at caseAt + 0.6; `tickAt` green tick | MagSafe/Qi2 accessories, "no built-in magnets", magnetic SSDs/wallets/power banks |
| dropTest | magnet.js | 0…`m` m ruler (cream, ticks, "n M" labels) on a floor line + the silver drive; `h` 900, `label` | drive falls from the top mark at `dropAt` (gravity, streaks), lands at +0.55 s with squash-bounce + dust burst + dashed height line, green tick (`tickAt`, default after landing) | drop resistance, "survives a 2 m drop", rugged gear |
| thinSide | magnet.js | the drive edge-on (silver slab `w` × `t` px, USB-C port on the right) between caliper jaws on a ticked beam; `label` | jaws slide in and clamp at `clampAt` (marigold gap line + burst, clamp SFX) | thinness of slim gadgets (mm), "6.1 mm thin" |
| magnetQ | magnet.js | marigold horseshoe magnet with metal poles, field arcs, red "?" | springs in, wobbles | poster emotion `magnet`, "will it stick?" |
