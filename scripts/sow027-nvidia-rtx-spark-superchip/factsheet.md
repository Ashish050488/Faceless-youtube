# sow027 — NVIDIA RTX Spark superchip (LONG) — factsheet (checked 29 Nov 2026)
News: RTX Spark compact desktops from ASUS, Dell and MSI went on sale 18 Nov 2026 (NVIDIA blog, via Gadget Review /
Notebookcheck); Microsoft's Surface RTX Spark Dev Box shipped this week (Notebookcheck 25 Nov). Laptops since 16 Oct.
Why this topic: NVIDIA = top priority brand; the biggest NVIDIA *product* story of the fortnight (rest of the week's NVIDIA
news = CEO/board story → not physical tech, no verdict). YouTube API: "NVIDIA RTX Spark" official video 2.9 M views,
"RTX Spark vs the fastest MacBook Pro" 1.6 M → high search interest. Not a repeat of a LONG video (sow015 = Apple).
Related Shorts: sow007 (Asus GR1X), sow021 (Surface Dev Box) — this long video explains the CHIP and the whole lineup.
Brand mix: NVIDIA (+ Asus, MSI, Microsoft) — international.

| Fact | Source 1 | Source 2 |
|---|---|---|
| Announced by NVIDIA + Microsoft at Computex 2026 (31 May) | Wikipedia "Nvidia RTX Spark" (cites NVIDIA) | Tom's Hardware (Surface Laptop Ultra test: "Computex 2026"); Notebookcheck news list dated 05/31/2026 |
| CPU co-designed with MediaTek | Windows Central week-long review ("co-designed by NVIDIA and MediaTek") | Digit review ("developed the CPU, I/O and memory tile with MediaTek"); Wikipedia |
| 20-core Grace CPU: 10 × Cortex-X925 (up to 4.1 GHz) + 10 × Cortex-A725 (up to 2.8 GHz) | Windows Central spec table | Wikipedia spec table; Digit ("ten Arm Cortex-X925 … ten Cortex-A725"); NVIDIA product page ("Up to 20-core Grace CPU") |
| Blackwell RTX GPU, 6,144 CUDA cores | NVIDIA product page (primary) | Windows Central; Wikipedia; Gadget Review |
| Up to 128 GB unified LPDDR5X memory, shared by CPU and GPU | NVIDIA product page | Notebookcheck; Windows Central (LPDDR5X, 256-bit) |
| Memory bandwidth up to 300 GB/s | Windows Central spec table | Digit; Tom's Hardware ("maximum 300 GB/s of shared memory bandwidth"); Wikipedia (300.8) |
| CPU and GPU tiles linked by NVLink-C2C, 600 GB/s bidirectional (not the memory bandwidth) | Windows Central spec table | Digit ("NVLink-C2C … 600 GB/s of bidirectional … The larger figure is not the GPU's memory bandwidth"); Notebookcheck |
| Up to 1 petaflop of FP4 AI performance (NVIDIA claim) | NVIDIA product page | Notebookcheck; Digit; Gadget Review |
| Fine print: 1 PF is FP4 peak, not comparable with NPU INT8 TOPS / not an inference-speed prediction | Digit | Gadget Review ("a peak AI metric, not a universal measure of application speed") |
| Runs AI models up to 120 billion parameters locally (NVIDIA claim) | NVIDIA product page ("up to 120B parameters with 1M context") | Notebookcheck ("120 billion parameter models locally") |
| Same GB10 Superchip silicon family as DGX Spark (DGX Spark runs Linux; RTX Spark ships with Windows 11 on Arm) | Tom's Hardware ("GB10 Superchip … Windows on Arm") | Wikipedia (N1X ↔ GB10 link; DGX Spark section) |
| Graphics close to a laptop RTX 5070 / desktop-class RTX 4070 in 3DMark | Digit (Steel Nomad 2,991 vs RTX 5070 Laptop 2,944) | Windows Central ("performs similarly to an RTX 4070" in 3DMark; "RTX 4070-5070 level") |
| Most games are x86 → run through Microsoft's Prism emulation; CPU-heavy games suffer | Tom's Hardware ("overhead of the Prism x86 emulator") | Windows Central ("most games are compiled for x86" → emulation) |
| Shared 300 GB/s bandwidth limits gaming at max settings | Tom's Hardware | Windows Central (demanding games need DLSS + frame generation for 60+ fps) |
| Local AI is the platform's strongest area | Windows Central ("optimized for AI workloads, which is its strongest workflow by far") | Tom's Hardware (title: "impresses in local AI, but gaming isn't its strong suit") |
| First laptops available 16 Oct 2026 | Wikipedia (Surface Laptop Ultra GA 16 Oct) | Techaeris review dated 2026/10/16 |
| Desktops from ASUS, Dell, MSI on sale 18 Nov 2026 | Gadget Review 18 Nov | sow007 sources (Windows Central / StorageReview / Notebookcheck 18 Nov) |
| Asus ProArt GR1X $4,499 (64 GB / 1 TB), $4,999 (2 TB) | sow007: Windows Central, StorageReview, Notebookcheck | Gadget Review ("Starting at $4,499") |
| GR1X 150 × 150 × 51 mm, 1.48 kg, cooler sustains up to 140 W | sow007: Asus eShop spec page; Windows Central | StorageReview; Gadget Review ("runs at 140 watts") |
| MSI EdgeMesa N AI+ cut $300 to $4,399 (64 GB) | sow007: Notebookcheck 18 Nov | Mezha; StorageReview |
| Microsoft Surface RTX Spark Dev Box $5,999.99, 128 GB / 2 TB only, 100 W | sow021: Microsoft device page | Notebookcheck 25 Nov; Engadget |
| Gap GR1X (64 GB) → Surface (128 GB): $1,500 | arithmetic 5,999.99 − 4,499 ≈ 1,500 | — |

Not used (one source, disputed or unclear): TSMC 3 nm (Notebookcheck only), "up to 96 GB as graphics memory", 90 GB 3-D
scenes (NVIDIA only), Dell price ($7,464 vs "not published"), MSI 128 GB price ($7,499 vs $7,999), Surface Laptop Ultra
prices ($2,599.99 / $5,899 — single sources), Stable Diffusion 2.77 s (Windows Central only), RTX 5060 Laptop 384 GB/s
(Tom's only), DGX Spark price ($4,699 vs $6,950 conflict), Mac Studio / Framework prices (aggregators only), Tegra/Surface RT
history (would need sourcing; so NO "first PC chip" claim anywhere).

## VERDICT (VERDICT.md) — 58 → SPEC (if you build or run AI on your own desk; not for a gaming PC)
Scored product: RTX Spark compact desktop, reference = Asus ProArt GR1X ($4,499, 64 GB).
| # | Criterion | Data | Points |
|---|---|---|---|
| 1 | Price vs rivals | No 3 verified same-spec rival prices in one market (DGX Spark price conflict, Mac/Strix Halo prices from aggregators only) → no data, half points | 12.5/25 |
| 2 | Headline claim | "Up to 1 petaflop" = FP4 peak, "up to" (Digit, Gadget Review); no independent test of the number → claimed, fine print moderate | 12/20 |
| 3 | New / best in class | Reviews: graphics ≈ RTX 5070 Laptop / 4070; AI strong, CPU "just okay" (Windows Central) → matches the best, not clearly ahead | 8/15 |
| 4 | Lasts / fixable | No iFixit; no battery; GR1X has 2 × M.2 (upgradeable storage); no update/parts data → half points | 7.5/15 |
| 5 | The catch | Gaming via x86 emulation + shared 300 GB/s bandwidth; $4,399+ price = moderate (missing common ability, fine print) | 8/15 |
| 6 | Can people buy it | On sale in the US since 18 Nov (ASUS, Dell, MSI) | 10/10 |
| | **Total** | 58 | **58 SPEC** |
Opinion line: "by our score". Who for: people who build or run AI models at their desk. Not for: a gaming PC.

## Sources (links)
- NVIDIA RTX Spark product page (primary): https://www.nvidia.com/en-us/products/rtx-spark/
- Windows Central, RTX Spark week-long review: https://www.windowscentral.com/hardware/nvidia/rtx-spark-review-benchmarks-2026
- Tom's Hardware, RTX Spark in Surface Laptop Ultra: https://www.tomshardware.com/laptops/we-test-the-rtx-spark-superchip-in-microsofts-surface-laptop-ultra-nvidias-windows-on-arm-platform-impresses-in-local-ai-but-gaming-isnt-its-strong-suit
- Digit, RTX Spark review: https://www.digit.in/features/laptops/nvidia-rtx-spark-review-windows-on-arm-gets-serious-about-graphics-and-local-ai.html
- Notebookcheck, RTX Spark confirmed: https://www.notebookcheck.net/Nvidia-N1X-officially-confirmed-to-arrive-as-the-RTX-Spark.1312010.0.html
- Wikipedia, Nvidia RTX Spark: https://en.wikipedia.org/wiki/Nvidia_RTX_Spark
- Gadget Review, desktops on sale 18 Nov: https://www.gadgetreview.com/nvidia-rtx-spark-compact-desktops-are-here-starting-at-4499
- Techaeris review (16 Oct): https://techaeris.com/2026/10/16/nvidia-rtx-spark-review-pc-game-changed/
- Asus GR1X / MSI / Surface links: scripts/sow007-asus-proart-gr1x/factsheet.md, scripts/sow021-microsoft-surface-rtx-spark-dev-box/factsheet.md

Pronunciation (Kokoro misaki): existing NVIDIA, RTX, GR1X, CUDA, petaflop, MSI, ProArt, Asus. Added: MediaTek, NVLink,
Blackwell (fine), EdgeMesa, Cortex, DGX, FP4, LPDDR not spoken (said "memory"). Script spells "X nine twenty-five" as words.
