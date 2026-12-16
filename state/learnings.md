# Learnings (newest first; only what still changes decisions — older notes are in git history)


## 2026-12-16 — weekly improvement (state/analytics/2026-12-16.json; Analytics 9–16 Dec, data to 13 Dec)
- MEASURED: 2,278 views, 343 watch min, 36.9 % avg viewed, subs +0 / −0 (3rd week ≈ 0). Views/day 181 / 691 / 622 / 511 / 273
  (9–13 Dec). Per video: sow043 31.3 %, sow044 26.8 %, sow045 28.4 % viewed, avg view 15–17 s (was 40–43 % / 22 s in Nov).
  Watch ratio 10 % → 20 % → 50 %: 0.87 → 0.51 → 0.18 / 0.83 → 0.47 → 0.14 / 0.88 → 0.41 → 0.13. The 9 Dec "new visual in the
  re-hook" check did NOT lift the 20 % ratio (0.41–0.51 vs 0.54).
- MEASURED (Data API lifetime 16 Dec): category vs core — Fri sow044 337 vs core 356 / 662 (not a clear loss → kept, decide
  23 Dec); Mon PC pick sow047 275 (2 d) vs sow048 247 (1 d) → even. Category median 306 vs core 356 this week: slight lag,
  no clear harm. Core Shorts fell too (662 → 356 → 247): the drop is channel-wide, not the categories.
- Competitors (16 channels, 171 Shorts 9–16 Dec): Neural Stack 8-GPU rig 41×, Professor Decoded mechanism 21×,
  healthxmunazir 10-item list 15×, PolyDash "built it before Apple" 13×. New BareMetal3D (animated "what's inside this PC
  part", 6 Dec) 0 → 181K median in 10 days; "What's inside a cheap 16TB SSD" 1.3M. Median length 44 s.
- CHANGED: (1) LENGTH: Shorts 95–115 words / 40–48 s (was 110–140 / 45–60) in SCRIPT_STYLE, PRODUCTION_SPEC §5,
  check_package (FAIL outside 85–125 words, WARN > 115) and check.py (WARN > 50 s, FAIL > 60 s). INFERRED: viewers leave at
  15–17 s whatever the length, so a shorter Short = higher % viewed + more loops (guessed, not proven). (2) kit: new transition
  `xrayScan` (scan bar reveals the inside) + `chipDie` v3 delid/crack, `ssd` v3 peel/fake, `gpuCard` v3 x-ray/sag — for
  what's-inside beats on PC Mondays and core GPU/PC stories.
- WATCH NEXT WEEK: avg view % of the first 40–48 s Shorts vs 27–31 % (HYPOTHESIS ≥ 38 %; revert length if views/Short drop
  below 200 for 3 Shorts running); 20 % watch ratio vs 0.47; first xrayScan Short; Fri sow050 vs core (decide 23 Dec); subs/day.

## 2026-12-13 — weekly analysis (state/analytics/2026-12-13.json; Analytics 17 Nov–10 Dec, data ≥ 72 h old)
- MEASURED: 150 subs (+17 / −3 since 17 Nov; +2 in 7–10 Dec). 16,956 views, 3,300 watch min, 42.8 % avg viewed.
  Shorts views since 17 Nov 16,853 (Analytics 90-day 106,822, of which ~90K are deleted pre-17-Nov videos).
  Views/day with one Short/day: 274 / 232 / 380 / 335 / 184 / 702 (5–10 Dec) vs ~1,490 on 3–4 Dec (two Shorts/day).
- MEASURED: traffic Shorts feed 11,164 (66 %), search 5,010 (30 %), subscribers 371. Countries US 2,593, IN 2,522, DE 729,
  UK 642. Search is long-tail: top search earners are odd one-off products (Sony DAC 606, Kodak keychain tracker 592,
  Fossil Doom watch 549) — INFERRED: niche "only video on it" products keep earning after the feed stops.
- MEASURED: 45–60 s (n=25) 43.1 % viewed, 22 s avg, median 289 views; 61–68 s (n=10) 40.1 %, 25 s, 474; 82–99 s (n=2)
  34.7 %, 32 s, 286. Avg view duration stays 22–25 s whatever the length. CAPS+emoji (n=32) median 403 vs plain (n=5) 185 —
  still confounded (plain = 2 old long Shorts + 2 category). No change to length or titles.
- MEASURED: Wed problem-solver lost 2 weeks (83 vs 642; 57 vs 646; 17.7 % viewed on sow042). Fri desk picks first even
  result (sow044 333 vs sow045 309, both < 72 h). Last 7 Shorts median 126 views (core 462 / 84 / 646, category 107 / 57).
- Competitors (13 channels, last 20 uploads, ≥ 3× own median): Venom "PS5 + Gaming PC Setup Under ₹2 Lakh?" 102×;
  Neural Stack PC build guide 49×, Ryzen split 20×, 8-GPU rig 10× (9.5 s median length); Professor Decoded inventions
  31–33×; MT GADGET "Top 3" 28×. PC build/setup is the top outlier type 3 weeks running.
- CHANGED: Wed = core review from 16 Dec (state/schedule.md, CATEGORIES.md). HYPOTHESIS: Wed core ≥ 280 views at 72 h
  (old Wed median 70); revert if both of the next two Wed Shorts stay < 140.
- WATCH NEXT: Wed 16 Dec core vs 70; Mon 14 Dec PC-hardware pick vs core; Fri decision 16 Dec; subs/day (stuck ~0.3).

## 2026-12-09 — weekly improvement (state/analytics/2026-12-09.json; Analytics 2–9 Dec, data to 6 Dec)
- MEASURED: 4,273 views, 798 watch min, 39.9 % avg viewed, subs +1 / −0 (2nd week near zero). Views/day fell from
  ~1,490 (3–4 Dec, two Shorts/day) to 277 / 234 (5–6 Dec).
- MEASURED (category vs same-day core, Data API lifetime): week 1 162/83/146/124 vs 442/638/1,512/1,067; week 2 (7 Dec)
  sow039 35 vs sow040 399. Avg viewed: category 34–44 % vs core 32–50 % (no clear gap); subs 0 vs 2. Per day: Mon budget
  category lost both weeks → REPLACED by "PC hardware pick" (CATEGORIES.md, from 14 Dec; verdict rules unchanged).
  Wed problem-solver and Fri audio/desk lost week 1; week 2 data (sow042 today, Fri 11 Dec) → decide 16 Dec.
- MEASURED (progressPips, n=4): watch ratio at 20 % = 0.51 / 0.76 / 0.57 / 0.51 (median 0.54) vs 0.47–0.86 (median 0.59)
  without. The 10→20 % drop is unchanged (−0.20 to −0.47). INFERRED: putting the loop on screen is not enough.
- Competitors (13 channels, 110 Shorts): top outliers = invention/mechanism shown working (144×, 16 s), seasonal 10-item
  gadget list (66×), PC build fail / broken CPU (34–39×, 12–24 s). Median length 29 s.
- CHANGED: (1) Mon category → PC hardware pick; (2) kit: new transition `crackSplit` (frame breaks along a jagged crack —
  broken / failed / "split in half" beats), `gpuCard` v2, `fan` v2, `ssd` v2 (spin-up blur, light bar, heat state) for that
  category; (3) check.py WARNs when the 10–22 % re-hook scene brings no new object/photo type. GUESSED: a new picture in the
  drop zone lifts the 20 % ratio more than the pips did; nothing proves it yet.
- WATCH NEXT WEEK: 20 % watch ratio of Shorts with a new visual in the re-hook scene vs 0.54; first PC-hardware Monday
  (14 Dec) vs that week's core median; Wed/Fri category decision 16 Dec; subs/day.

## 2026-12-07 — owner: one video a day; 9:16 thumbnail looked bad
- CHANGED: ONE video a day from Tue 8 Dec — one Short at 6:30 PM IST (Mon/Wed/Fri category, Tue/Thu/Sat core), long video
  Sunday. The 1:00 PM slot and its scheduled task are off. CATEGORIES.md keeps the 3 best-measured types.
- MEASURED: the uploaded thumbnail WAS frame 0 (sow040: YouTube image = our cover, pillar-boxed). The problem was the
  poster itself: wide products (sow040: two coolers) were pinned to the bottom at ~29 % height with an empty band under
  the words. poster.js now centres wide products under the words at full safe width. Watch: next Short's feed image.

## 2026-12-06 — weekly analytics (state/analytics/2026-12-06.json; Analytics 17 Nov–3 Dec, data ≥ 72 h old)
- MEASURED: 148 subs (+14 / −3 since 17 Nov). 13,392 views, 2,625 watch min, 43.5 % avg viewed. Shorts views since
  17 Nov 13,313. Analytics 90-day Shorts views 117,850, but 104,540 are from before 17 Nov (videos no longer on the channel).
  Traffic: Shorts feed 9,000 (67 %), search 3,765 (28 %), subscribers 243. Countries: US 2,123, India 1,831, DE 632, UK 525.
  Subs gained per day fell to 0 on 1–3 Dec while views rose (924 → 1,507/day).
- MEASURED: 45–60 s Shorts (n=18) 42.8 % viewed, 21 s avg, median 292 views; 61–68 s (n=10) 39.9 %, 25 s, median 468;
  82–99 s (n=2) 34.6 %. INFERRED: shorter = higher %, not more views; length is not the lever, topic is. Keep the 58 s cap.
- MEASURED: CAPS+emoji (n=27) 42 % / median 423 vs plain (n=3) 34 % / 182 — still confounded (2 plain are the old 82–99 s).
  No further test without A/B.
- MEASURED: GPU test PASSED — 6 GPU Shorts median 786 views vs 283 (24 others) = 2.8×, 45 % vs 40 % viewed, 6 vs 8 subs.
- MEASURED: category Shorts lose so far — lifetime 162 / 73 / 141 / 115 vs same-day core 442 / 631 / 1,354 / 1,042;
  watch ratio at 20 %: 0.58 / 0.44 / 0.48 vs core 0.62 / 0.57 / 0.70. Week 1 of 2 losing (CATEGORIES rule: decide 9 Dec).
- MEASURED (progressPips, n=2): watch ratio at 20 % sow034 0.48, sow035 0.70 vs 0.44–0.86 before. INFERRED: no clear lift yet.
- Competitors (last 20): MT GADGET "Top 3" 20.8× / 11.3×; Venom "Jensen Huang QUITS NVIDIA" 11×; Neural Stack 12 s
  "Ryzen 9850X3D split in half 😱" 8.8× (411K); Techy or Not odd designs 8–9× (MateBook Fold, 3-lens phone, Xiaomi speaker);
  MSquare "Top 10 best selling phones in India" 10.6×. INFERRED: NVIDIA/PC-chip + odd designs + Top-N lists keep winning.
- CHANGED: WORKFLOW.md step 1 — GPU test became a rule and moved to Short 2 (core), since Short 1 is now the category.
  TEST: GPU core Shorts ≥ 2× other core Shorts' median over the next 4; else drop.
- WATCH NEXT: 9 Dec category decision (week 2); subs/day (0 on 1–3 Dec); progressPips 20 % ratio once n ≥ 5.

## 2026-12-02 — weekly improvement (state/analytics/2026-12-02.json; Analytics 25 Nov–2 Dec, data only to 29 Nov)
- MEASURED: 3,602 views, +7 / −0 subs, 782 watch min. Best: Microsoft $6,000 NVIDIA box 1,053 views, 55.5 % viewed, +2;
  AMD $300 GPU 1,015, 55.9 %, +1. Weakest: Motorola Signature 121 (43 %), Samsung Watch 194 (42 %).
- MEASURED (retention curves, sow020–025): biggest loss in every video is 10 %→20 % (≈ 5–10 s): watch ratio −0.20 to −0.36, i.e. 24–34 % of the viewers
  still there leave. Second loss 80 %→100 % (verdict/end).
- Categories vs core: NOT MEASURABLE yet — only 2 category Shorts (sow030 1 Dec, sow032 2 Dec), Analytics not in.
  Data API lifetime at the same age: sow030 (3 under ₹1,000) 123 vs same-day core sow031 (Apple RED) 159; sow032 21 vs sow033 16
  (hours old). No change to CATEGORIES.md (rule: replace only after 2 clearly losing weeks). Decide 9 Dec.
- GPU test (until 12 Dec): GPU Shorts lifetime 1,068 / 1,020 / 305 / 16 (new) vs ~200 for the rest — on track for ≥ 2×.
- Competitors (10 channels, 74 Shorts, 7 d; competitors.md): top outliers = "Top 3 RC gadgets" list 15.5×, odd-design single
  product 6.9×, versus 6.6×. Median length 44 s. 80 % post 9–13 or 18–21 IST.
- CHANGED: (1) new kit object `progressPips` (1 · 2 · 3 · ? open loop on screen, fills per beat; ui.js, OBJECTS.md);
  (2) check.py FAILs when no scene change lands at 10–22 % of the video, WARNs without progressPips in the first 30 %;
  (3) SCRIPT_STYLE Structure v2 step 2 + PRODUCTION_SPEC §10: open loop by ~5 s with a countable promise, the most
  surprising fact right after it. GUESSED: these lift the 20 % retention point; nothing proves it yet.
- WATCH NEXT WEEK: watch-ratio at 20 % for videos built with progressPips vs sow020–025 (0.61–0.82); category vs core
  Shorts once ≥ 4 category Shorts have Analytics; Tue/Fri list categories vs single-product days.

## 2026-11-29 — weekly analytics (state/analytics/2026-11-29.json; Analytics 17–26 Nov, data ≥ 72 h old)
- MEASURED: 145 subs (+10 / −3 in window). 7,785 views, 1,539 watch min. Shorts lifetime views (Data API) 9,415.
  Traffic: Shorts feed 64 %, YouTube search 31 % (up from 25 %), subscribers 2 %. Countries: US 1,225, India 892,
  Germany 378, UK 322, Italy 145, Canada 137.
- MEASURED: 45–60 s Shorts (n=8) hold 44 % avg viewed vs 40 % for 61–68 s (n=10) and 30 % for 82–99 s (n=2), but avg
  seconds watched drops (22 s vs 25 s vs 27 s). Views spread is huge inside each length group (22 → 1,051).
  INFERRED: shorter lifts % viewed a little; it does not by itself lift views. Keep the 58 s cap.
- MEASURED: CAPS+emoji titles (n=13) 40 % viewed / median 449 views vs plain (n=3) 30 % / 163 — but 2 of the 3 plain are
  the first 82–99 s videos, so still confounded; every Short now uses CAPS+emoji, no further test possible without A/B.
- MEASURED: GPU/PC-chip Shorts lead: "NVIDIA Just Put 50,000 Cores in ONE GPU" 1,224 views, 3 subs; "Microsoft…$6,000 Box
  With NVIDIA INSIDE" 1,015, 2 subs (55 % viewed); "AMD…$300 GPU to 4.8 GHz" 1,015 lifetime in ~2 days. Others' median ~270 (lifetime).
  Weakest: Motorola Neo 22, Samsung 1,100 Hz monitor 58. Best % viewed: Kodak tracker keychain 64 %.
- MEASURED: long video 1 (Apple touchscreen Mac, 568 s) 41 views, 16 % viewed, 89 s avg. Long video 2 not yet measurable.
- Competitors (last 20, 3× median): Neural Stack NVIDIA server/supercomputer clips 16–17 s (218K, 122K); Venom "Jensen
  Huang QUITS NVIDIA" 475K; Techno Ruhez GTA 6 India 2.17M, "Samsung DELAYED iPhone 18" 996K; Techy or Not (median
  7.8K, now ~101 s) odd-design products: Huawei MateBook Fold 72K, Xiaomi 3-drum washer 35K.
- CHANGED: WORKFLOW.md step 1 — Short 1 prefers a fresh GPU/PC-chip story (max 1/day) until 12 Dec. TEST: GPU Shorts
  ≥ 2× other Shorts' median views over 6 GPU Shorts, else remove.

## 2026-11-22 — weekly analytics (state/analytics/2026-11-22.json; Analytics 17–21 Nov, videos ≥ 72 h old)
- MEASURED: 139 subs; ~3,980 Shorts views (Data API, all 12 Shorts). Traffic: Shorts feed 72 %, YouTube search 25 %
  (search is real for us → keep product names in titles). Views: India 293 = US 293, then UK 77, Indonesia 74, Germany 71.
- MEASURED: 82–99 s Shorts with plain titles (n=2) held 30 % avg viewed / 150–319 views; 61–65 s Shorts with CAPS+emoji
  (n=5) held 44 % / median 459 views. Avg seconds watched is the same (~27 s) → people leave at ~27 s whatever the length.
- INFERRED: shorter wins on % viewed, but length and title style changed together, so neither is proven alone.
  Best: "Apple Wants $999 for a NEW iPhone Duo Screen 😳" (697 views, 51 %, 2 subs).
- MEASURED: no Short was actually 45–60 s — every one since sow005 ran 60–68 s. Changed WORKFLOW.md: ≤ 105 words, hard
  cap 58 s. TEST NEXT: next 10 Shorts vs sow005–sow009 on % viewed and views.
- Competitors (last 20 uploads, 3× median outliers): NVIDIA/GPU supply, GTA 6, iPhone Duo, "sold out" price stories, and
  oddball humour (Venom "tractor headphones" 846K). Outlier lengths 16–171 s (median ~62 s) → length alone doesn't make hits;
  the topic does. Techy or Not: median 8.5K, his outlier "Why Is This $60 Trackball Mouse Already Sold Out?" 254K.

## 2026-11-30
- Category study (2 big Indian gadget channels, 236 Shorts, our API): desk/WFH 2.2×, problem-solver 2.1×, '3 under ₹X'
  1.7× the median; phone/brand news 0.86×, deals 0.39×. → CATEGORIES.md: Short 1 = daily category, Short 2 = core news.
  Script Structure v2 (claim in 3 s, open loop, escalation, subscribe before payoff, share prompt) in SCRIPT_STYLE.md.
- Owner: safe space on EVERY side (things touched the bottom). The kit checked left/right/top only → added bottom
  24 px + products ≥ 5 px from every edge, Shorts and long videos (PRODUCTION_SPEC §2, render.js check).
- Owner: videos must be smoother and more detailed. Product photos were cropped by the kit's `card` box → banned;
  full cut-out or full-bleed only. New §10 Motion v2 (poster→video intro, transition library, clips, richer objects).
  Weekly 'kit improvement' job added so the kit improves without being asked.

## 2026-11-24
- Voice switched to Chatterbox cloning our Kokoro voice (+9 % speed). Cloning copies the reference's flatness: a
  synthetic reference sounds less natural than Chatterbox's own voice. Chatterbox can skip words → Whisper guard in voice.yml.

## 2026-11-23
- Short 2 was lost: its build order went by message to an existing video chat, which refused it (orders from other
  chats are not trusted). Fix: each script job starts a fresh builder with create_session, order in the first prompt;
  if no handoff message arrives, the script job checks the handoff branch itself.

## 2026-11-22
- Long video was missed because the day was written inside task text ("Saturday from 5 Dec"). Fix: days live in the
  task timers (Shorts Mon–Sat, long video built Sunday from 7:47 AM IST, public when ready). Sunday = no Shorts, no Reels.

## 2026-11-20
- A scheduled (publishAt) Short went public but its script chat never ran the 'comment + Reel' follow-up. Added a
  safety-net task in the Instagram chat at 1:45 PM and 6:45 PM IST that cross-posts any public Short missing on Instagram.

## 2026-11-17 — competitors (API, state/competitor_watch/competitors.md)
- Tags barely matter (a 72K-sub faceless channel uses none and hit 3.1M). Titles + retention + frequency do.
- TEST NEXT (one at a time, weekly review decides): (1) shorter Shorts 45–60 s vs our 82 s; (2) one CAPS word +
  one emoji in titles (only when the claim is true — no misleading titles).

## 2026-11-17 (video session)
- One kit renders every Short: render/kit (cues.kit.json + plan.json per video); build steps in render/README.md.
  The kit port of sow004 matched the shipped timeline exactly, and the render matched at 55 dB PSNR.
- Code QA before images caught real faults that eyes had missed: a 1,086 px headline running off a 1,080 frame,
  stone sub-labels on blush at 3.1:1 contrast, and six touching elements in sow004 (pill on lid, price tag on lid,
  bars on product…).
- @napi-rs/canvas full-circle arc (−π/2 → 1.5π) draws nothing → end at 1.5π − 1e-4.
- Counters: size the box from max(start, final) and clip only while rolling. Word refs match by prefix ("nine" also
  matches "ninety").
- spandrel/torchvision break Kokoro (torch mismatch). Real-ESRGAN runs from render/tools/esrgan.py instead.
- Gizmochina/VideoCardz 403; some CDNs need a Referer. Press kits (≥ 2000 px) beat articles; PSREF PDFs → pymupdf 3×.
- Drive connector ≤ ~3.1 MB per file → handoff via git branches; the git proxy can't delete branches (owner does it).
- Light flat backgrounds read low on mean frame change (≈ 1.2 against a target of 2.5–6): treat it as a warning, not a
  fail.

## 2026-11-17
- Tokens: long chats, images and chat-to-chat messages were the big costs → rules in CLAUDE.md (fresh chat per job,
  numbers before images, one message per handoff, short spec).
- International brands have proper press kits (≥ 1600 px); the Xiaomi flashlight only had ~600 px images → check image
  availability BEFORE picking a topic.
- Owner brand rule: mostly international brands; Chinese ≤ ~1 in 4, never two in a row.
- Shorts copy Techy or Not's proven retention formula with more detail; long videos = our own format
  (his long videos flop: 643–2,962 views).
- sow001 vs benchmark: we had 1 hard cut vs 8–11, constant drift, small left layout, wrong counter values, blurred
  backgrounds → fixed in PRODUCTION_SPEC §2/§4. Compare the last video before building the next one.
- API can't change channel name/handle/avatar, and can't comment on private videos (post the comment after it's public).

## 2026-11-16
- Old channel content (160 anime videos) deleted with owner approval; channel rebranded to Spec or Wreck.
- Niche: new physical tech from big brands, Shorts first, with a real verdict.

- 2026-11-19 sow007: 126-word script (≈142 spoken incl. numbers-as-words) → 64.3 s at 139 wpm (over 60 s). Keep scripts ≤ 110 written words when numbers are spelled out; video session says aim 100–130 words.
- 2026-12-08 sow041: Apple Newsroom pages link a full-size .zip per image (`…/article/<name>.zip`, 3840 px) — use it instead of the 1960 px large_2x. Detailed watch-band textures (Milanese loop) push CRF 19 past 20 MB at maxrate 8M: `SOW_ENC="-crf 19 -maxrate 4M -bufsize 8M"` → 16.8 MB for 55 s.
