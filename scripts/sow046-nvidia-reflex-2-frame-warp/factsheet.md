# sow046 — NVIDIA Reflex 2 with Frame Warp (LONG) — factsheet (checked 13 Dec 2026)
News: NVIDIA released Reflex 2 with Frame Warp on 9 Dec 2026 (US time; page metadata 10 Dec UTC), first in THE FINALS,
on all GeForce RTX GPUs + RTX Spark. Biggest GPU story of the week (WORKFLOW priority NVIDIA/GPUs). Not a repeat:
long videos so far = sow015 Apple, sow027 NVIDIA RTX Spark, sow038 Amazon Trainium3SR; no Short covered Reflex 2.
Brand: NVIDIA (international). Format: "how it actually works" (latency pipeline → Reflex 1 → Frame Warp → in-painting) + verdict.

## Facts (2 sources each)
| Fact | Source 1 | Source 2 |
|---|---|---|
| Released this week (9–10 Dec 2026), first game THE FINALS | NVIDIA GeForce News, "Reflex 2 with Frame Warp Available Now…" (dated 9 Dec 2026) | Hardware Busters ("went live today in … The Finals"); Digital Trends; Tom's Hardware |
| First announced at CES, January 2025 → "nearly two years" | NVIDIA GeForce News CES post (6/7 Jan 2025: "At CES 2025, we're unveiling NVIDIA Reflex 2") | Tom's Hardware ("Back in January 2025…"); Hardware Busters ("CES 2025 reveal") |
| Up to 74 % lower PC latency (Reflex Low Latency + Frame Warp) | NVIDIA launch post | Digital Trends; Hardware Busters; Tom's Hardware ("up to 74%") |
| Works on all GeForce RTX GPUs + RTX Spark systems; laptops and desktops | NVIDIA launch post ("available on all GeForce RTX GPUs and RTX Spark systems"; "on laptops and desktop PCs") | Wccftech; Hardware Busters ("works on all GeForce RTX graphics cards as well as … RTX Spark") |
| Delivered via latest Game Ready driver + game update; toggle "NVIDIA Reflex Frame Warp" | NVIDIA launch post | Digital Trends; Hardware Busters |
| THE FINALS is free-to-play | NVIDIA launch post ("popular free-to-play FPS") | Wccftech; Tom's Hardware ("is free-to-play") |
| Latency pipeline: mouse → game/CPU → render queue → GPU → display | NVIDIA launch post | Tom's Guide (CPU → render queue → GPU → display) ; Tom's Hardware |
| Original Reflex introduced 2020; paces CPU "just in time", eliminates render queue, samples mouse later | NVIDIA launch + CES posts | Hardware Busters ("introduced in 2020 … pacing the CPU … just in time"); Tom's Hardware; Tom's Guide ("first arrived in 2020") |
| Esports research: updating frames with more recent mouse input → aiming test completed 30 % faster | NVIDIA launch post | Tom's Guide ("players can complete an aiming target test 30% faster") |
| Frame Warp: while GPU renders, CPU computes next camera position from latest mouse/controller input; frame warped to that position as late as possible before display | NVIDIA launch post | Wccftech; Tom's Hardware ("reproject … as late in the pipeline as possible"); Hardware Busters |
| Warp leaves small holes; filled by a "latency-optimized predictive rendering algorithm" using camera, colour and depth data from prior frames | NVIDIA launch post | Wccftech; Hardware Busters; Tom's Hardware |
| VR has used reprojection for years | Hardware Busters ("VR headsets have used reprojection for years") | Tom's Hardware ("reprojection was one of the key methods … VR") |
| Test 1: RTX 5070, 4K, max settings, DLSS SR Quality: 50 ms off → 26 ms Reflex → 13 ms Frame Warp (74 %) | NVIDIA launch post | Digital Trends; Hardware Busters; Wccftech (50 → 26) |
| Test 2: RTX 5090, 1080p, ~246 FPS, CPU-bound, 17 ms; Reflex 1 can't reduce; Frame Warp → under 13 ms (~21 %) | NVIDIA launch post | Digital Trends; Hardware Busters; Wccftech |
| Only reduces camera-rotation latency, not mouse-click latency | NVIDIA launch post | Digital Trends; Hardware Busters; Tom's Hardware |
| Not compatible with DLSS Frame Generation (now) | NVIDIA launch post | Wccftech; Hardware Busters; Tom's Hardware; Digital Trends |
| Recommended above 70 FPS, uncapped frame rate | NVIDIA launch post | Digital Trends; Hardware Busters; Tom's Hardware |
| Valorant named in Jan 2025, not in this release | NVIDIA CES post ("coming soon to THE FINALS and VALORANT") | Hardware Busters ("Valorant … isn't part of today's release") |
| Reflex 2 SDK public "soon", no date | NVIDIA launch post | Wccftech; Hardware Busters |
| All latency numbers in the script are NVIDIA's own tests | NVIDIA launch post (NVIDIA-run tests) | Tom's Hardware ("Nvidia claims"; plans to test "to see for ourselves"); Hardware Busters ("NVIDIA's headline figures") |
| 70 fps → a new frame every ~14 ms | arithmetic (1000 / 70 = 14.3) | — (derived, no claim) |

## Left out (one source, conflicting, or unverified)
- CES figure "75 %" (56 → 27 → 14 ms) — superseded by launch post 74 % (50 → 26 → 13); the CES image NV-14 and the
  14 ms overlay in NV-9 are NOT used for numbers (NV-9 cropped/blurred over the "14 ms" box).
- "80 ms of added latency" in the esports study — NVIDIA only. "Over 200 games / 90 % of GeForce gamers use Reflex" — NVIDIA only.
- Tom's Guide hands-on (27 → 14 → 8 ms, NVIDIA demo Jan 2025) — pre-release demo on NVIDIA's setup, one source.
- Edge artifacts seen in a leaked demo (Tom's Hardware, repeated by Hardware Busters = one origin) — left out.
- New Reflex titles (CoD MW4 etc.) — NVIDIA only. Valorant 800 FPS < 3 ms — CES claim only.
- AMD Anti-Lag 2 / Intel XeLL — not named in the script (no 2026 sources on parity), used only for criterion 1 below.
- "Reflex 1 = up to 50 %" as a separate claim — only shown via the 50 → 26 ms test numbers (double-sourced).

## VERDICT (VERDICT.md)
| # | Criterion | Data | Points |
|---|---|---|---|
| 1 | Price vs rivals | Free (in the Game Ready driver, on GPUs people already own). Closest rival AMD Radeon Anti-Lag 2 is also a no-cost driver/in-game feature (amd.com/antilag; Tom's Hardware). Same price (0) → within ±10 % | 15 / 25 |
| 2 | Headline claim holds up | No independent lab test in our sources (creator tests on YouTube not used) → fine print: "up to" 74 % includes Reflex 1's halving (Frame Warp itself = ~50 %), NVIDIA-run, camera rotation only, > 70 FPS → claimed, moderate fine print | 12 / 20 |
| 3 | New / best in class | Reprojection is old in VR; no independent comparison with rivals → no data → half | 7.5 / 15 |
| 4 | Lasts / can be fixed | Software feature; no iFixit/parts data → half (note: supports every RTX card, old ones included) | 7.5 / 15 |
| 5 | The catch | Moderate: one game only, no Frame Generation, camera-only fine print | 8 / 15 |
| 6 | Can people buy it | Available now worldwide (driver + free game) | 10 / 10 |
| | **Total** | | **60 / 100 → SPEC** |
Who it's for: fast-shooter players on any RTX card → turn it on; slower games / frame-generation fans can skip it for now.

## Sources
- NVIDIA GeForce News, launch (9 Dec 2026): https://www.nvidia.com/en-au/geforce/news/reflex-2-frame-warp-available-now-in-the-finals/
- NVIDIA GeForce News, CES 2025 announcement: https://www.nvidia.com/en-us/geforce/news/reflex-2-even-lower-latency-gameplay-with-frame-warp/
- Digital Trends: https://www.digitaltrends.com/gaming/tired-of-input-lag-nvidia-introduces-reflex-2-with-frame-warp-in-the-finals-to-reduce-it-up-to-74/
- Tom's Hardware: https://www.tomshardware.com/video-games/pc-gaming/nvidias-reflex-2-with-frame-warp-latency-reduction-tech-finally-debuts-in-the-finals-reprojection-powered-technique-arrives-nearly-two-years-after-its-announcement
- Hardware Busters: https://hwbusters.com/news/nvidia-reflex-2-frame-warp-finally-ships-in-the-finals-nearly-two-years-after-its-ces-debut/
- Wccftech: https://wccftech.com/nvidia-reflex-2-arrives-the-finals-dlss-frame-generation/
- Tom's Guide (hands-on, background): https://www.tomsguide.com/computing/i-just-used-nvidia-reflex-2-playing-the-finals-heres-what-the-latency-drop-actually-feels-like
- AMD Radeon Anti-Lag 2 (criterion 1 only): https://www.amd.com/antilag
