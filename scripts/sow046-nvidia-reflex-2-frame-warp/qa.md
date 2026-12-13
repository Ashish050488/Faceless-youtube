# sow046 qa — NVIDIA Reflex 2 Frame Warp (LONG)
video.mp4: 1920×1080, 30 fps, H.264 High, CRF 23 / maxrate 6M, AAC 160k, 439.3 s, 58.6 MB. Voice: chatterbox seed 11 ×1.09 (Whisper match 0.959), 192 wpm articulation, gaps 0.52–0.73 s, tail 2.56 s, last words "Tell me in the comments."
check.py: PASS (0 fail) — loudness −15.5 LUFS, TP −1.7 dBTP (alimiter after the mix; first mix was −0.9), 70 hard cuts = 12.0/75 s, real images 72 %, mean frame change 3.93, frame 0 = thumbnail.jpg (diff 1.07). WARNs: objectMorph twice in a row ×3, longest calm hold 3.9 s.
motion_stats: mean 3.89, moving 62 %, 115 scenes, transitions matchCut 18 / whip 18 / zoom 17 / mask 17 / split 17 / objectMorph 26 / flashSweep 1.
Watermark top-left x 48 y 40 h 56 (all frames except end card). NV-9 cropped to x 0–1500 y 170–1014: the old "14 ms" box is not visible. All 13 images nvidia.com (credit "Images: NVIDIA"); no clips.
Thumbnail A (uploaded): "IT BENDS FRAMES?" + −74% + arrow, RTX 5090 cut-out on marigold. B (logged, not uploaded): "BENT FRAME?" + 13 ms + "?" stamp.
New objects: latencyPipeline, frameWarpShift, inpaintFill, vrHeadset (render/kit/components/latency.js); upgrades bars v3 bracket, frameStrip v3 ms mark.

chapters:
0:00 Your shot is late, not your aim
0:46 The journey of one mouse flick
1:50 Reflex 1: kill the queue
2:53 Frame Warp: bend the finished frame
3:43 The holes problem
4:35 The numbers
5:48 Here's the catch
6:45 Verdict: spec or wreck?
