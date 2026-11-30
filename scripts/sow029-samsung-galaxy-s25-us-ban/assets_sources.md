# sow029 — official images (Samsung Mobile Press, Galaxy S25 media assets)

Page: https://www.samsungmobilepress.com/media-assets/galaxy-s25
The page HTML only holds 800 px previews. Originals: take each image's `downloadKey` from the page's embedded JSON
(`"downloadKey":"…","filename":"…jpg"`; use the FULL hex key — it is longer than 80 chars), then
`curl -X POST -H 'Content-Type: application/json' -d '{"keys":["<key>"]}' https://api.samsungmobilepress.com/api/v1/file-download/url`
→ returns signed S3 URLs (expire), download those. Measured originals (script session, 30 Nov):

| # | File | Size | Use |
|---|---|---|---|
| A | 001-galaxy-s25-icyblue-front.jpg | 4500×3000 | hero, front (screen) — white bg, cut out |
| B | 003-galaxy-s25-icyblue-back.jpg | 4500×3000 | back / camera module — white bg, cut out |
| C | 004-galaxy-s25-icyblue-front-l30.jpg | 4500×3000 | angled front — white bg |
| D | 008-family-galaxy-s25ultra-titaniumsilverblue-s25-icyblue-s25plus-navy.jpg | 8256×5504 | family (Ultra, S25, S25+) — blue bg, framed card |
| E | 006-product-galaxy-s25-icyblue-navy-silvershadow-mint.jpg | 8126×5416 | 4 colours — framed card |

No official clips used (press stills only). Viewfinder/camera UI = our own 2-D drawing (phoneOutline + focusFrame), not a Samsung screenshot.
No PLEASE GET items.
