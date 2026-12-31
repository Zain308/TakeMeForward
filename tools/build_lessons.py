"""tools/src/lessons.txt -> site/data/lessons.json and notes/lessons/*.md"""
import json, pathlib, random, re, sys, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parent.parent
tracks, cur, les, code = [], None, None, None
for line in (ROOT / "tools/src/lessons.txt").read_text(encoding="utf-8").splitlines():
    if line.startswith("#K "):
        a = line[3:].split("|")
        cur = dict(id=a[0], name=a[1], a=float(a[2]), b=float(a[3]), about=a[4], lessons=[])
        tracks.append(cur)
    elif line.startswith("#L "):
        a = line[3:].split("|")
        vids = ["https://www.youtube.com/watch?v=" + v[3:] if v.startswith("yt:") else
                "https://www.youtube.com/results?search_query=" + urllib.parse.quote_plus(v[2:]) for v in a[1:]]
        les = dict(id=f"{cur['id']}-{len(cur['lessons']) + 1}", t=a[0], v=vids, x="", c="", do="", q=None)
        cur["lessons"].append(les)
    elif line == "```":
        code = [] if code is None else (les.update(c="\n".join(code)), None)[1]
    elif code is not None:
        code.append(line)
    elif line.startswith("do: "):
        les["do"] = line[4:]
    elif line.startswith("q: "):
        a = line[3:].split("|")
        opts = a[1:-1]
        random.Random(les["id"]).shuffle(opts)
        les["q"] = dict(q=a[0], o=[o.lstrip("*") if o.startswith("*") and not o.startswith("*/") else o for o in opts],
                        a=[i for i, o in enumerate(opts) if o.startswith("*")][0], w=a[-1])
    elif line.strip():
        les["x"] += (" " if les["x"] else "") + line
n = 0
order = []
for t in tracks:
    for i, l in enumerate(t["lessons"]):
        n += 1
        assert l["x"] and l["do"] and l["q"] and len(l["q"]["o"]) == 3, l["t"]
        order.append((t["a"] + (t["b"] - t["a"]) * (i + .5) / len(t["lessons"]), l["id"]))
order = [i for _, i in sorted(order)]
(ROOT / "site/data/lessons.json").write_text(json.dumps(dict(tracks=tracks, order=order), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(n, "lessons:", ", ".join(f"{t['id']} {len(t['lessons'])}" for t in tracks))
print("first 14:", order[:14])
