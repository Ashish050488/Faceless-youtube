"""Country silhouettes for the kit's `countryShape` layer (real Natural Earth outlines, one country per shape).

    python render/tools/make_countries.py <ne50.geojson> <work>/assets/countries.json DEU ITA [FRA ...]

ne50.geojson (public domain, ~3 MB):
    curl -sL -o ne50.geojson https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_50m_admin_0_countries.geojson
Options (sow041):  USA@-125,24,-66,50  keeps only rings whose centre is inside lon0,lat0,lon1,lat1 (contiguous US);
    --sub ne50_admin1.geojson USA:US-NH[,US-ME]  adds real state/province outlines in the SAME projection as `subs`
    (ne_50m_admin_1_states_provinces.geojson, field iso_3166_2) for countryShape `hl` / `pin`.
Projection: equirectangular around the country's own mid-latitude (x = lon·cos φ0, y = −lat), normalised so the
country is 1.0 tall. Islands smaller than 1.5 % of the largest part are dropped (keeps Sicily/Sardinia, drops dots).
"""
import json
import math
import sys


def iso_of(p):
    for k in ("ISO_A3", "ADM0_A3", "SOV_A3"):
        if p.get(k) and p[k] != "-99":
            return p[k]
    return ""


def area(r):
    return abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r)))) / 2


def main():
    args = sys.argv[1:]; subs = {}; a1 = None
    if "--sub" in args:
        i = args.index("--sub"); a1 = args[i + 1]
        for spec in args[i + 2:]:
            iso, codes = spec.split(":"); subs[iso] = codes.split(",")
        args = args[:i]
    src, dst, isos = args[0], args[1], args[2:]
    feats = {iso_of(f["properties"]): f for f in json.load(open(src))["features"]}
    states = {f["properties"].get("iso_3166_2"): f for f in json.load(open(a1))["features"]} if a1 else {}
    out = {}
    for spec in isos:
        iso, _, bb = spec.partition("@")
        g = feats[iso]["geometry"]
        rings = [p[0] for p in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])]
        if bb:
            b = [float(v) for v in bb.split(",")]
            rings = [r for r in rings if b[0] <= sum(q[0] for q in r) / len(r) <= b[2] and b[1] <= sum(q[1] for q in r) / len(r) <= b[3]]
        big = max(area(r) for r in rings)
        rings = [r for r in rings if area(r) >= 0.015 * big]
        lats = [q[1] for r in rings for q in r]
        k = math.cos(math.radians((min(lats) + max(lats)) / 2))
        pts = [[[q[0] * k, -q[1]] for q in r] for r in rings]
        xs = [q[0] for r in pts for q in r]; ys = [q[1] for r in pts for q in r]
        x0, y0, h = min(xs), min(ys), max(ys) - min(ys)
        polys = [[[round((q[0] - x0) / h, 4), round((q[1] - y0) / h, 4)] for q in r] for r in pts]
        out[iso] = {"w": round((max(xs) - x0) / h, 4), "polys": polys}
        for code in subs.get(iso, []):
            sg = states[code]["geometry"]
            srings = [p[0] for p in (sg["coordinates"] if sg["type"] == "MultiPolygon" else [sg["coordinates"]])]
            sb = max(area(r) for r in srings); srings = [r for r in srings if area(r) >= 0.05 * sb]
            sp = [[[round((q[0] * k - x0) / h, 4), round((-q[1] - y0) / h, 4)] for q in r] for r in srings]
            out[iso].setdefault("subs", {})[code] = sp
            print(" ", code, len(sp), "parts")
        print(iso, len(polys), "parts, w/h", out[iso]["w"])
    json.dump(out, open(dst, "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
