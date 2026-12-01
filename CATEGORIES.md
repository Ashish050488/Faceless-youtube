# Daily categories (owner 2026-11-30): what Short 1 is about each day

Owner: "make a category for every day — like tech products under an amount — it gives us more space and variety; we
still follow ours as well." So **Short 1 (1:00 PM IST) = today's category**, and **Short 2 (6:30 PM IST) = our core**,
the hottest new big-brand tech story with a verdict, as before. Sunday is unchanged (long video only). Every video,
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

## The week (Short 1)
| Day | Category | One-line brief | Title pattern (honest, ≤ 60 chars) |
|---|---|---|---|
| Mon | **Under ₹X find** | ONE useful gadget under a price cap (₹500 / ₹1,000 / ₹2,000) | "This ₹499 Gadget Fixes Your Desk Mess 😳" |
| Tue | **3 under ₹X** | 3 gadgets under one price cap, best one last | "3 Useful Gadgets Under ₹1,000 🔥" |
| Wed | **Everyday problem-solver** | ONE gadget that fixes a daily annoyance (car, bike, travel, home) | "This Car Gadget Ends Phone Sliding Forever" |
| Thu | **Price shock / guess the price** | Super cheap vs super expensive, or "guess the price" before the reveal | "This Laptop Costs More Than Your BIKE! 💸" |
| Fri | **3 audio / desk picks** | 3 earphones, speakers or desk/WFH gadgets in one budget | "3 Budget Earphones That Sound EXPENSIVE" |
| Sat | **Most-featured / underrated** | ONE product with surprisingly many features, or an underrated pick | "The Most Feature-Packed Chair I've SEEN" — no first person unless it's true; use "You've Never Seen…" |
| Sun | — | Long video only (no Shorts, no Reels) | — |

Rotate the price caps (₹500 → ₹1,000 → ₹2,000) and the sub-niche (desk, car, travel, phone accessories, audio,
smart home, PC) so no category repeats the same sub-niche two weeks in a row. Log category + sub-niche in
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
