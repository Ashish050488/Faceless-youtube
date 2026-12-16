# Categories (owner 2026-11-30): what the Mon/Fri Short is about (Wed = core from 16 Dec, state/schedule.md)

Owner: "make a category for every day — like tech products under an amount — it gives us more space and variety; we
still follow ours as well." Since 2026-12-07 (owner: "one video a day, nothing else") there is ONE Short a day at 6:30 PM IST:
**Mon/Fri = the category below**, **Tue/Wed/Thu/Sat = our core** (the hottest new big-brand tech story with a verdict). Sunday is unchanged (long video only). Every video,
whatever its category, still gets a VERDICT.md score and the full-sentence verdict ("It's a spec." / "It's a wreck.").

## The category is the TOPIC, the verdict is the BRAND (owner 2026-12-01: "won't Spec or Wreck lose its value?")
Every category video is still a Spec-or-Wreck review — the category only decides WHICH product we judge:
- The hook ends with the question "Spec… or wreck?" (or the twist: "is it a spec or a wreck?") in the first 5 s.
- One gadget: full VERDICT.md score + "It's a spec." / "It's a wreck." + who it's for, end card "SPEC SCORE NN".
- 3-item lists: each item gets its own SPEC or WRECK stamp the moment its catch is said (at least one honest WRECK
  when the facts say so — a list of only "spec"s is an ad, not a review); the best item gets the full score at the end.
- Price shock: the verdict answers "is the price worth it?" — that's the core Spec-or-Wreck question.
- THE CATCH beat is never skipped. No category video may be pure praise.
- Weekly improvement job compares category Shorts vs core review Shorts (views, average view %, subscribers gained)
  and reports whether the categories help or hurt the channel.

## The week (one Short a day, 6:30 PM IST)
| Day | Category | One-line brief | Title pattern (honest, ≤ 60 chars) |
|---|---|---|---|
| Mon | **PC hardware pick** (from 14 Dec) | ONE PC part, peripheral or build gadget (GPU, CPU cooler, SSD, keyboard, case, mini PC) — new or odd, with a real number (price, watts, °C, fps) | "This $<price> <part> Does <odd thing> 🖥️" |
| Tue | core | big-brand news review (WORKFLOW.md) | — |
| Wed | core (from 16 Dec; problem-solver dropped 2026-12-13) | big-brand news review | — |
| Thu | core | big-brand news review | — |
| Fri | **3 audio / desk picks** | 3 earphones, speakers or desk/WFH gadgets in one budget | "3 Budget Earphones That Sound EXPENSIVE" |
| Sat | core | big-brand news review | — |
| Sun | — | Long video only (no Shorts, no Reels) | — |
Kept the three best-measured types (desk 2.16×, problem-solver 2.11×, 3-lists 1.72×); single "under ₹X", price shock and
most-featured were dropped when the channel went to one video a day (2026-12-07).
**2026-12-09 (weekly rule: a category losing clearly 2 weeks running is replaced):** Monday's budget category lost both weeks
(Data API lifetime vs same-day core: sow030 "3 under ₹1,000" 162 vs 442; sow039 "under ₹999" 35 vs 399; 0 subs vs 1).
Replaced by **PC hardware pick**, the next-best MEASURED type for our audience: our GPU/PC Shorts median 786 views vs 283
(2.8×, 6 Dec), and PC-hardware Shorts are this week's top competitor outliers (Neural Stack 34–39× own median). The ₹-price
rotation below now applies to Wed/Fri only. Wed (problem-solver) and Fri (audio/desk) lost week 1 (83 vs 638, 124 vs 1,067);
week 2 is decided 16 Dec.
**2026-12-13 (weekly analysis):** Wed problem-solver lost week 2 too (sow042 57 vs sow043 646) → Wed = core from 16 Dec
(state/schedule.md). Fri audio/desk is still open (sow044 333 vs sow045 309, both < 72 h) → decide 16 Dec.
**2026-12-16 (weekly improvement, Data API lifetime 16 Dec):** Fri audio/desk week 2 is NOT a clear loss — sow044 337 vs the
neighbouring core Shorts sow045 356 / sow043 662 (26.8 % vs 28.4 / 31.3 % viewed, 0 subs each) → kept; final decision with
sow050 (Fri 18 Dec) on 23 Dec: replace if it is < 0.6× the same week's core median. Mon PC hardware pick week 1: sow047 275 at
2 days vs sow048 core 247 at 1 day → even, keep. Category vs core this week: median 306 vs 356 views — slightly behind, no
clear harm.

Rotate the price caps (₹500 → ₹1,000 → ₹2,000) and the sub-niche (desk, car, travel, phone accessories, audio,
smart home) so no category repeats the same sub-niche two weeks in a row. Log category + sub-niche in
metadata.json (`"category"`, `"subniche"`) and state/videos.json.

## Why these categories (measured 30 Nov 2026, YouTube Data API, our key; 236 recent Shorts of two big Indian gadget channels)
Median views per title type, as a multiple of both channels' overall median (≈ 448K):
| Type | Shorts | × median |
|---|---|---|
| Desk / work-from-home / PC | 14 | **2.16×** |
| Everyday problem-solver / life hack | 12 | **2.11×** |
| 3-item lists ("3 … under ₹X") | 22 | **1.72×** |
| Price shock ("costs more than your …") | 4 | 1.72× (small sample) |
| Audio (earphones, speakers) | 9 | 1.54× |
| Car / bike / travel | 12 | 1.49× |
| Price-capped finds (under ₹X, cheapest, affordable) | 38 | 1.35× |
| Single superlative product ("most / best / only") | 48 | 0.99× |
| Phone/brand news & comparisons | 61 | 0.86× |
| Deals / sale videos | 15 | **0.39× — avoid** |
Lengths: one channel posts 43 s median, the other 77 s. Both post about 1 Short a day. Full data:
state/competitor_watch/categories_2026-11-30.md.

## Facts and images for budget gadgets (rules still apply)
- Price = the live listing price on the brand's own store or the brand's official Amazon/Flipkart listing, with the date
  ("₹499 on Amazon India, 30 Nov"). Prices change → say "at the time of this video" in the description. Two sources for
  specs (listing + brand page/manual or a review). Never invent a price, rating or sales number.
- Images: the brand's own listing/store images are allowed for this category (credit the brand), ≥ 1000 px, whole product.
  No other creators' footage or thumbnails.
- We can't hold the product: never say "I bought / I tried / I used". Say what the product does, from the listing and reviews.
