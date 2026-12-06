# sow038 — Amazon Trainium3SR (LONG) — factsheet (checked 6 Dec 2026)
News: at AWS re:Invent (1 Dec 2026) Amazon unveiled Trainium3SR — Trainium3 paired with a new SRAM-based decode chip —
and raised Trainium4's targets. Biggest AI-hardware story of the week (NVIDIA's week = Rubin HPC, already sow014; Apple's
week = (RED) lineup, already sow031). YouTube API (since 1 Nov): "Amazon Ergo: Free AI, Expensive Hardware" 135 K,
"The New Era of AI Chips Has Just Begun" 119 K → search interest. Not a repeat of a LONG video (sow015 Apple, sow027 NVIDIA).
Brand: Amazon (international, on WORKFLOW list). Format: "how it actually works" (prefill vs decode) + verdict.

## Facts (2 sources each)
| Fact | Source 1 | Source 2 |
|---|---|---|
| Trainium3SR unveiled 1 Dec 2026 at re:Invent | About Amazon, "Amazon unveils Trainium3SR…" (1 Dec 2026) | InsideAI News (2 Dec 2026); Investing.com keynote summary (3 Dec) |
| Pairs Trainium3 with a new SRAM-based chip | About Amazon ("pairs Trainium3 with a new SRAM-based chip") | InsideAI ("pairs the existing Trainium3 processor with a specialized SRAM chip"); AWS Trainium page ("powered with SRAM") |
| Trainium3 does prefill; the new chip does decode | About Amazon ("Trainium3 handles prefill, and the new chip takes over the decode step") | InsideAI ("Trainium3 handles the initial input processing, while the SRAM chip accelerates generation of subsequent tokens"); AWS page ("accelerate the decode phase") |
| "Two chips, one high-speed scale-out network, one SDK" | About Amazon | Investing.com (uses Elastic Fabric Adapter for chip-to-chip communication) |
| SRAM largely removes the HBM bottleneck in decode (Amazon's words) | About Amazon | AWS Trainium page (SRAM "designed to accelerate the decode phase") |
| Decode is memory-bound: moving weights/keys/values from memory dominates latency, not the math; prefill is a highly parallel matrix-matrix op | NVIDIA Technical Blog, "Mastering LLM Techniques: Inference Optimization" (17 Nov 2023) | About Amazon (HBM limits decode) |
| Tokens generated one after another, each depends on the previous | NVIDIA Technical Blog | About Amazon (decode = token generation) |
| Trainium3: 144 GB HBM3e, 4.9 TB/s per chip | AWS Trainium page | Tech Times (30 Nov 2026) |
| Trn3 UltraServer: up to 144 Trainium3 chips, up to 362 FP8 PFLOPs | About Amazon, Trn3 UltraServer GA (2 Dec 2025) | Tech Times (362 PF FP8, 20.7 TB HBM3e = 144 × 144 GB) |
| Ergo (Amazon's model) > 400 output tokens/s on Trainium3 | About Amazon | Investing.com ("400 output tokens per second on Bedrock") |
| Up to 2,200 output tokens/s on Trainium3 + Trainium3SR, "nearly 5x" | About Amazon | AWS Trainium page ("up to 2,200 OTPS … up to 5x faster than Trainium3"); Investing.com ("2,200 tokens per second in turbo mode") |
| Ergo ≈ a trillion parameters | AWS Trainium page ("a trillion parameter model") | Investing.com (1.1 trillion total) |
| Limited preview; more capacity "over the next few months"; no GA date | About Amazon | InsideAI ("The system is in limited preview") |
| Amazon will optimise more Bedrock models incl. partners' | About Amazon | AWS Trainium page (Trainium powers Bedrock models) |
| Anthropic and OpenAI are Trainium customers | AWS Trainium page (customer list) | About Amazon 1 Dec 2026 (Anthropic Claude models on Trainium2; OpenAI commitment) |
| OpenAI committed to ~2 GW of Trainium capacity | About Amazon ("2 gigawatts of Trainium capacity starting in 2027") | Tech Times ("about 2 gigawatts … of Trainium chip capacity") |
| Trainium4 first targeted ≥ 6x compute of Trainium3 (Dec 2025) | About Amazon (2 Dec 2025 + 1 Dec 2026 recap) | Investing.com ("beating a previously announced 6x target") |
| Trainium4 now: 10x compute, 5x memory bandwidth, 2x memory capacity vs Trainium3 | About Amazon (1 Dec 2026) | Investing.com (Ron Diamant); AWS page (10x MXFP4, 5x bandwidth, 2x capacity) |
| Trainium4 available H2 2027 | About Amazon | Investing.com |
| No public price for Trainium3SR; cloud-only (rented, not sold) | About Amazon (no price; via AWS/Bedrock) | AWS Trainium page ("Coming Soon", no price) |

## Left out (one source, conflicting, or unverified)
- Anthropic "1 million Trainium2 chips" (only About Amazon; 2025 article says 500,000) — left out.
- "Work that took days in hours" (Investing only) — left out. KV-cache 3.5x CPTC (Amazon only) — left out.
- SRAM chip capacity/process node — not published. Trainium3 "3 nm" (one source) — left out.
- Trainium systems sold to outside data centres from late 2027 (Forbes, unread 403; other source vague) — left out.
- Trainium4 NVLink Fusion (2025 article only) — left out. Graviton5 / Nitro v7 — off topic.
- "Record for a model in its class" and "majority of Bedrock traffic" (Amazon only) — left out of the script.
- Any NVIDIA price/performance comparison — no sourced numbers.

## VERDICT (VERDICT.md)
| # | Criterion | Data | Points |
|---|---|---|---|
| 1 | Price vs rivals | No public price (limited preview) → no data → half | 12.5 / 25 |
| 2 | Headline claim holds up | No independent test → fine print: "up to" 2,200 OTPS, only on Amazon's own Ergo, "turbo mode", measured by Amazon → claimed, narrow conditions | 12 / 20 |
| 3 | New / best in class | "Record for a model in its class" is Amazon's own claim; no independent comparison → no data → half | 7.5 / 15 |
| 4 | Lasts / can be fixed | Data-centre service, no iFixit/parts data → half | 7.5 / 15 |
| 5 | The catch | Moderate: big claim needs fine print + limited preview | 8 / 15 |
| 6 | Can people buy it | Limited preview only, "next few months", no date | 0 / 10 |
| | **Total** | | **47.5 / 100 → shown 48 / 100 → WRECK** |
Who it's for: worth watching if you build AI agents on AWS; not for anyone wanting faster AI answers today.

## Sources
- About Amazon, Trainium3SR (1 Dec 2026): https://www.aboutamazon.com/news/aws/aws-trainium3sr-ai-inference-chip
- About Amazon, re:Invent 2026 briefing: https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates
- About Amazon, Trn3 UltraServer GA (2 Dec 2025): https://www.aboutamazon.com/news/aws/trainium-3-ultraserver-faster-ai-training-lower-cost
- AWS Trainium page: https://aws.amazon.com/ai/machine-learning/trainium/
- InsideAI News (2 Dec 2026): https://insideai.news/news/artificial-intelligence/aws-reinvent-2026-announcements/16401/
- Investing.com keynote summary (3 Dec 2026): https://www.investing.com/news/transcripts/aws-at-reinvent-2026-betting-on-faster-ai-infrastructure-93CH-5065213
- Tech Times (30 Nov 2026): https://www.techtimes.com/articles/331811/20261130/aws-reinvent-2026-starts-monday-sam-altman-joins-ceo-keynote-openai-holds-2-gw-aws-chip-deal.htm
- NVIDIA Technical Blog (17 Nov 2023): https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/
