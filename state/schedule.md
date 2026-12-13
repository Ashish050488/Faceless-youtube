# Publishing schedule (owner 2026-11-17, from Wed 18 Nov 2026)

| Day type | YouTube | Instagram |
|---|---|---|
| **Short day**: Mon–Sat | **1 Short a day** (owner 2026-12-07, from Tue 8 Dec): 6:30 PM IST (13:00 UTC). Mon/Fri = the CATEGORIES.md category, **Tue/Wed/Thu/Sat = the core big-brand review** (Wed = core from 16 Dec, analytics 2026-12-13) | **2 image posts** (10:17, 13:43 IST) + **the Short as a Reel** right after it goes public |
| **Long-video day**: every Sunday from 29 Nov 2026 | **1 long video (6–10 min)**: work starts 7:47 AM IST (after the weekly limit reset), **public right away when ready**, **no Shorts** | **3 image posts** (10:17, 13:43, 16:43 IST), no Reel |

**HARD RULE (owner 2026-12-07): ONE video a day, nothing more — one Short Mon–Sat, the long video on Sunday.**

**Wed = core (analytics 2026-12-13).** Wed's problem-solver category lost clearly both weeks (Data API lifetime vs same-week core:
sow032 83 vs 642, sow042 57 vs 646; 31.9 % / 17.7 % viewed; 0 subs). The 16 Dec Short is made at 05:17 UTC, before the Wed
review, so the switch is made now. HYPOTHESIS: a core Short on Wed gets ≥ 4× the old Wed median (70 → ≥ 280 views at 72 h)
and lifts the week's views. Check in the 20 Dec and 27 Dec analyses; if both Wed core Shorts stay < 140 views, revert.

**HARD RULE (owner 2026-11-22): on the long-video day (Sunday) there are NO Shorts and NO Reels — only the long video + Instagram image posts. Never break this.**

**Slot rule (owner 2026-11-24):** every Short entry in state/videos.json has `for_date` = the day it was made for. A Short that misses its slot and goes out the next day at 05:00 UTC keeps its old `for_date` and gets `carried_over: true`; it never fills that next day's slot 1 or 2. Slot guards check `for_date` (else the date of `scripted_at`), never the publish date.

## One-off (owner 2026-11-22)
- **Sun 22 Nov:** the first long video is built tonight and goes public as soon as it is ready (before midnight IST). Mon 23 Nov = normal 2 Shorts.

## Automatic runs (each a fresh chat)
| UTC | Job |
|---|---|
| 05:17 | The day's Short (Mon–Sat): script → fresh video chat → upload for 13:00 UTC (6:30 PM IST) → Reel via Instagram session. Mon/Fri category, Tue/Wed/Thu/Sat core review |
| Sun 02:17 | Long video (7:47 AM IST): script → video chat (1920×1080) → public right away when ready (owner: start after the 7:30 AM weekly limit reset) |
| Sun 17:41 | Weekly YouTube analysis |
Instagram image slots + its weekly review: the Instagram session's own scheduled tasks.

Why these times (owner 2026-11-17: only 10 AM–7 PM IST): public data disagrees, but the most-cited Shorts windows for
India are ~12–3 PM IST (Collabpals) and the evening (DemandSage 5–8 PM; Fluxnote 7–9 PM; PostEverywhere's 9,500-video
study: 8–11 PM IST, regular videos). 6:30 PM is the best of those inside the owner's window (1:00 PM slot dropped 2026-12-07: one video a day). Re-test with
our own Analytics once the YouTube Analytics API is enabled on the Google Cloud project.

Why Sunday (owner 2026-11-22: "Sunday morning"; first long video released Sun 22 Nov as a catch-up): a 6–10 min video needs a longer viewing session, which
people have more of at the weekend; Starting Sunday 7:47 AM IST (after the weekly usage-limit reset, owner) and publishing when ready gives the
video most of Sunday to collect views. After 4 long videos, compare with our own Analytics ("When your
viewers are on YouTube") and move the day if the data says so.

Long-video rule: if long videos can't beat 5K views in 7 days for 4 weeks running, drop back to Shorts-only.
Re-test publish times monthly from our own Analytics.

## Our own audience (YouTube Analytics API, 1 Aug–17 Nov 2026 — mostly views of the OLD deleted anime videos, so a weak guide)
Views by country: US 33.2K · India 16.4K · Philippines 5.8K · UK 3.9K · Germany 3.1K · Canada 2.4K. Viewers: 84 % mobile;
mostly male 13–34. The API has no hour-of-day data. Re-check after ~2 weeks of Spec or Wreck uploads (startDate 2026-11-17).
