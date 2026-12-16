"""Code QA before any image (PRODUCTION_SPEC §8). Prints a short PASS/FAIL summary; exit 1 on FAIL.

    python render/kit/check.py <work_dir> <factsheet.md> [final.mp4]

Reads <work_dir>/check.json (from `render.js ... --check`) and counters.json / timeline.json.
0. safe space on ALL 4 sides (owner 2026-11-30, Shorts + long): side margin 54 px (long 96), top 170 (long 40), bottom 24
   (both; products also ≥ 5 px from every edge) for every text, product, object and fullbleed `keep` box; poster: cover 54/170/24, thumbnail ≥ 24 px each side.
1. issues found by render.js: `card: true` / `crop` on a product, a product (or a fullbleed `keep` box) cut by the frame
   edge (PRODUCTION_SPEC §10), OverlapCheck (text, products, 2-D objects and the watermark never touch), side margin
   (every element ≥ 54 px from the left/right edge at 1080 w, ≥ 24 px from the bottom, products ≥ 5 px from every edge; labels and headlines auto-shrink to fit), contrast < 3 for ≥ 60 px text, < 4.5 below. No safe-zone rules (owner 2026-11-17, full-frame layout)
2. every on-screen number string-matches factsheet.md (digits compared with separators removed; "1100 NITS" ok
   for "1,100 nits"; a rounded display of a decimal factsheet value also passes: "27 h" for 27.08); years and "1 kg" scale marks need to be in the factsheet too, or they FAIL
3. counters hold ≥ 1.2 s; headlines ≤ 4 s; hard cuts 8–12 per 75 s (every transition except matchCut / objectMorph / xfade counts);
   WARN when the same transition runs twice in a row (§10); real-image screen time % (info)
   FAIL when no scene change lands at 10–22 % of the video (re-hook, measured drop zone); WARN when that scene adds no new
   object/photo type (2026-12-09); WARN without progressPips in the first 30 %; Short length WARN > 50 s, FAIL > 60 s (2026-12-16)
4. (with final.mp4) loudness −15 ± 1.5 LUFS integrated, true peak ≤ −1 dBTP, size < 20 MB, mean frame change 2.5–6,
   longest calm hold ≤ 2.5 s (these two warn only), content centre-x range (info). Paste the printed lines into qa.md.
4a. (with final.mp4) frame 0 and the frame at 0.2 s match cover.jpg (long: thumbnail.jpg) next to the video: mean grey
   difference ≤ 3 at 180×320 (FAIL) — the poster is frame 0, held 6–8 frames (§9/§10).
4b. official clips (clips.json from render.js): each ≤ 3 s, all clips together ≤ 20 % of the video (FAIL).
5. poster phone test (PRODUCTION_SPEC §9, from <work>/poster.json): words and number ≥ 14 px tall with the cover at
   180×320 and the thumbnail at 168×94 (FAIL); product ≥ 60 % cover height / ≥ 55 % thumbnail width (WARN).
"""
import json
import os
import re
import subprocess
import sys


def nums(s):
    return [n.replace(",", "") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", s)]


def matches(n, fs_nums):  # exact, or a rounded display of a factsheet value ("27 h" for 27.08 h)
    if n in fs_nums:
        return True
    d = len(n.split(".")[1]) if "." in n else 0
    return any(round(float(f), d) == float(n) for f in fs_nums if "." in f)


def main():
    work, fact = sys.argv[1], sys.argv[2]
    video = sys.argv[3] if len(sys.argv) > 3 else None
    ck = json.load(open(os.path.join(work, "check.json")))
    fails, notes = [], []
    for i in ck["issues"]:
        fails.append(f"layout s{i['scene']} t{i['t']}: {i['issue']} {i.get('text', '')}".strip())
    for w in ck.get("warnings", []):
        notes.append(f"warn s{w['scene']}: {w['issue']} {w.get('text', '')}")
    fs_nums = set(nums(open(fact, encoding="utf8").read()))
    for t in ck["onscreen_numbers"]:
        if t.startswith("CHAPTER "): continue  # long-video chapter card index, not a fact
        miss = [n for n in nums(t) if not matches(n, fs_nums)]
        if miss:
            fails.append(f"number not in factsheet: '{t}' ({', '.join(miss)})")
    for c in json.load(open(os.path.join(work, "counters.json"))):
        if c["hold"] < 1.2:
            fails.append(f"counter '{c['name']}' holds {c['hold']} s < 1.2")
    for h in ck.get("headlines", []):
        if h["hold"] > 4.0:
            fails.append(f"headline '{h['text']}' on screen {h['hold']} s > 4")
    tl = json.load(open(os.path.join(work, "timeline.json")))
    tr = [s.get("transition") or ("xfade" if s.get("xfade") else "cut") for s in tl[1:]]
    hard = sum(1 for n in tr if n not in ("xfade", "matchCut", "objectMorph"))  # continuity moves keep the picture; every other transition is a cut
    for a, b, s in zip(tr, tr[1:], tl[2:]):
        if a == b and a not in ("cut", "xfade"): notes.append(f"WARN s{s['i']}: transition '{b}' twice in a row (PRODUCTION_SPEC §10)")
    notes.append("transitions " + ", ".join(f"{n} {tr.count(n)}" for n in sorted(set(tr))))
    dur = tl[-1]["end"]
    per75 = hard * 75 / dur
    (fails if not 8 <= per75 <= 12.5 else notes).append(f"hard cuts {hard} in {dur:.1f} s = {per75:.1f}/75 s")
    # Length (improvement job 2026-12-16): avg view duration is 15–17 s whatever the length (sow043–045 at 55–57 s → 27–31 % viewed);
    # competitors' 171 Shorts (9–16 Dec) median 44 s. Target 40–48 s; WARN above 50 s, FAIL above 60 s (Shorts only).
    if os.environ.get("SOW_FMT") != "long":
        if dur > 60: fails.append(f"Short is {dur:.1f} s > 60 s (target 40–48 s, SCRIPT_STYLE.md)")
        elif dur > 50: notes.append(f"WARN Short is {dur:.1f} s > 50 s — target 40–48 s (95–115 words; measured 2026-12-16)")
    cj = os.path.join(work, "clips.json")  # official clips (PRODUCTION_SPEC §1/§10): ≤ 3 s each, ≤ 20 % of the video in total
    if os.path.exists(cj):
        clips = json.load(open(cj))
        for c in clips:
            if c["source_s"] > 3.0: fails.append(f"clip '{c['name']}' is {c['source_s']} s > 3 s (render/tools/clip_frames.sh cuts ≤ 3 s)")
        tot = sum(c["plays_s"] for c in clips)
        if clips: notes.append(f"clips {len(clips)}, {tot:.1f} s playing = {tot / dur:.0%} of the video")
        if tot > 0.2 * dur: fails.append(f"clips play {tot:.1f} s = {tot / dur:.0%} > 20 % of the video")
    # Re-hook (improvement job 2026-12-02): 24–34 % of remaining viewers leave between 10 % and 20 % of the video
    # (sow020–025, Analytics audienceWatchRatio). A new scene must land inside that window, and the payoff promise should be on screen.
    rh = [s for s in tl[1:] if 0.10 * dur <= s["start"] <= 0.22 * dur and not s.get("endcard")]
    if not rh: fails.append(f"no scene change between {0.10 * dur:.1f} s and {0.22 * dur:.1f} s (10–22 %: re-hook beat, PRODUCTION_SPEC §10)")
    # Re-hook must be a NEW picture (improvement job 2026-12-09): with progressPips the 20 % watch ratio did not move
    # (n=4: median 0.54 vs 0.59 without), so the 10–22 % scene has to bring an object/photo type not on screen before.
    TEXTY = {"headline", "label", "number", "pill", "poster", "progressPips", "priceTag", "stamp"}
    if rh and "types" in tl[0]:
        seen = set().union(*[set(s.get("types", [])) for s in tl if s["start"] < rh[0]["start"]])
        if not any(set(s.get("types", [])) - seen - TEXTY for s in rh):
            notes.append(f"WARN re-hook scene at {rh[0]['start']:.1f} s brings no new object/photo (only {sorted(set(rh[0].get('types', [])))}): show a new visual in the 10–22 % window (a different product photo counts: then ignore)")
    if "types" in tl[0] and not any("progressPips" in s.get("types", []) for s in tl if s["start"] <= 0.30 * dur):
        notes.append("WARN no progressPips in the first 30 % — put the open loop on screen (1 · 2 · 3 · ?) unless the script has none")
    real = sum(s["end"] - s["start"] for s in tl if s.get("real")) / dur
    notes.append(f"real-image screen time {real:.0%}")
    if video:
        r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
        tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
        mb = os.path.getsize(video) / 1e6
        notes.append(f"loudness {lufs} LUFS, TP {tp} dBTP, {mb:.1f} MB")
        if not -16.5 <= lufs <= -13.5: fails.append(f"loudness {lufs} LUFS outside -15±1.5")
        if tp > -1.0: fails.append(f"true peak {tp} > -1 dBTP")
        LONG = os.environ.get("SOW_FMT") == "long"  # long video 1920×1080: no 20 MB cap (Short rule), frame 160×90
        if mb >= (2000 if LONG else 20): fails.append(f"size {mb:.1f} MB ≥ 20")
        fw, fh = (160, 90) if LONG else (90, 160)  # motion numbers on a tiny grey copy
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={fw}:{fh},format=gray", "-f", "rawvideo", "-"],
                             capture_output=True).stdout
        import numpy as np
        fr = np.frombuffer(raw, np.uint8).reshape(-1, fh, fw).astype(np.int16)
        step = max(1, round(len(fr) / dur / 10)); fr = fr[::step]  # 10 fps, as the benchmark was measured
        d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
        fps = len(fr) / dur
        calm, run = 0, 0
        for v in d:
            run = run + 1 if v < 0.3 else 0
            calm = max(calm, run)
        cx = []
        for f in fr[::int(fps)]:
            m = np.abs(f - np.median(f)) > 25
            if m.sum() > 50:
                cx.append(np.nonzero(m)[1].mean() / fw)
        # frame 0 = the poster (PRODUCTION_SPEC §9/§10: yt/publish.py uploads frame 0 as the thumbnail), held ≥ 6 frames
        pf = os.path.join(os.path.dirname(video), "thumbnail.jpg" if LONG else "cover.jpg")
        if os.path.exists(pf):
            def grab(src, extra=[]):
                return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *extra, "-i", src, "-frames:v", "1", "-vf", f"scale={fw * 2}:{fh * 2},format=gray", "-f", "rawvideo", "-"],
                                                    capture_output=True).stdout, np.uint8).astype(np.int16)
            ref = grab(pf); f0 = grab(video); f6 = grab(video, ["-ss", "0.2"])
            d0, d6 = float(np.abs(f0 - ref).mean()), float(np.abs(f6 - ref).mean())
            notes.append(f"frame 0 vs {os.path.basename(pf)}: diff {d0:.2f}, at 0.2 s {d6:.2f}")
            if d0 > 3 or d6 > 3: fails.append(f"frame 0 / 0.2 s differ from {os.path.basename(pf)} ({d0:.1f} / {d6:.1f} > 3): the poster must be frame 0, held 6–8 frames")
        else:
            fails.append(f"no {os.path.basename(pf)} next to the video: frame 0 can't be checked against the poster")
        mfc = float(d.mean())
        notes.append(f"mean frame change {mfc:.2f}, longest calm hold {calm / fps:.2f} s, centre-x {min(cx):.2f}–{max(cx):.2f}")
        # warnings, not fails: light flat backgrounds read low on this metric (sow004 shipped at 1.21 / 4.0 s)
        if not 2.5 <= mfc <= 6: notes.append(f"WARN mean frame change {mfc:.2f} outside 2.5–6: add motion on beats if a scene feels static")
        if calm / fps > 2.5: notes.append(f"WARN longest calm hold {calm / fps:.2f} s > 2.5")
    pj = os.path.join(work, "poster.json")  # PRODUCTION_SPEC §9 phone test: cover at 180×320, thumbnail at 168×94
    if os.path.exists(pj):
        for m in [m for m in json.load(open(pj)) if not (os.environ.get("SOW_FMT") == "long" and m["fmt"] == "cover")]:  # long: no cover
            k = 320 / 1920 if m["fmt"] == "cover" else 94 / 720
            for key in ("wordsCap", "numCap"):
                if m.get(key) is not None and m[key] * k < 14:
                    fails.append(f"phone test {m['variant'].upper()} {m['fmt']}: {key[:-3]} '{m['words'] if key == 'wordsCap' else m['num']}' is {m[key] * k:.1f} px tall at phone size (< 14)")
            g, need_g = m.get("gap"), ({"left": 54, "right": 54, "top": 170, "bottom": 24} if m["fmt"] == "cover" else {"left": 24, "right": 24, "top": 24, "bottom": 24})
            if g:  # safe space on all 4 sides (owner 2026-11-30): poster content never touches / overflows an edge
                bad = [f"{k} {g[k]} px < {v}" for k, v in need_g.items() if g[k] < v]
                if bad: fails.append(f"poster {m['variant'].upper()} {m['fmt']}: too close to the edge ({', '.join(bad)})")
            frac, need = (m["productH"], 0.6) if m["fmt"] == "cover" else (m["productW"], 0.55)
            if frac < need: notes.append(f"WARN poster {m['variant'].upper()} {m['fmt']}: product {frac:.0%} < {need:.0%} (tall/wide asset — set thumb.thumbImg)")
        notes.append("poster " + ", ".join(f"{m['variant'].upper()}/{m['fmt']} words {m['wordsCap'] * (320 / 1920 if m['fmt'] == 'cover' else 94 / 720):.0f} px @phone" for m in json.load(open(pj))))
    else:
        notes.append("WARN no poster.json — run render/kit/poster.js (PRODUCTION_SPEC §9)")
    print(("FAIL" if fails else "PASS") + f" — {len(fails)} fail, {ck['frames']} frames sampled")
    for f in fails + notes:
        print(" -", f)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
