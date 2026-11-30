"""Motion numbers for one video (PRODUCTION_SPEC §10; also for the competitor check). Prints ONE short line.

    python render/kit/motion_stats.py <video.mp4> [timeline.json]

On a 90×160 grey copy at 10 fps (same scale as check.py):
  mean   = mean absolute frame change (0–255 grey levels)
  moving = share of frames with change ≥ 0.3 (something is moving)
  calm   = longest run of frames under 0.3 (s)
  pops   = at 30 fps: one-frame changes ≥ 8 with both neighbours < 2 (a hard cut or an element that pops with no
           motion; a smooth transition spreads its change over several frames and does not count)
With timeline.json (render.js) it also counts scene changes and the transitions used.
"""
import collections
import json
import subprocess
import sys

import numpy as np


def main():
    video = sys.argv[1]
    fw, fh = 90, 160
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=10,scale={fw}:{fh},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, fh, fw).astype(np.int16)
    d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    calm = run = 0
    for v in d:
        run = run + 1 if v < 0.3 else 0
        calm = max(calm, run)
    raw30 = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={fw}:{fh},format=gray", "-f", "rawvideo", "-"],
                           capture_output=True).stdout
    f30 = np.frombuffer(raw30, np.uint8).reshape(-1, fh, fw).astype(np.int16)
    d30 = np.abs(np.diff(f30, axis=0)).mean(axis=(1, 2))
    pops = int(sum(1 for i in range(1, len(d30) - 1) if d30[i] >= 8 and d30[i - 1] < 2 and d30[i + 1] < 2))
    out = {"seconds": round(len(fr) / 10, 1), "mean": round(float(d.mean()), 2), "moving": f"{(d >= 0.3).mean():.0%}",
           "calm_s": round(calm / 10, 1), "pops": pops}
    if len(sys.argv) > 2:
        tl = json.load(open(sys.argv[2]))
        out["scenes"] = len(tl)
        tr = collections.Counter(s.get("transition") or ("xfade" if s.get("xfade") else "cut") for s in tl[1:])
        out["transitions"] = dict(tr)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
