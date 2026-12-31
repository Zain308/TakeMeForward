"""Builds everything from tools/src: checks every approach, records dry runs,
writes solutions/*.py for reading and site/data/sol/*.json for the website.
Run:  py tools/build.py"""
import copy, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import helpers
from helpers import plain, same
from dryrun import MAX_STEPS, tracer

sys.setrecursionlimit(5000)


def parse():
    probs, topic, cur, ap = [], None, None, None
    for f in sorted((ROOT / "tools/src").glob("0*.txt")):
        for line in f.read_text(encoding="utf-8").splitlines():
            tag, rest = line[:2], line[3:]
            if tag == "#T":
                topic = rest
            elif tag == "#@":
                a = rest.split(" :: ")
                cur = dict(slug=a[0], pattern=a[1], trap=a[2], mode=a[3] if len(a) > 3 else "", topic=topic, ways=[], tests=[])
                probs.append(cur)
                ap = None
            elif tag == "#>":
                n, way, t, s, idea = rest.split(" :: ")
                ap = dict(name=n, way=way, time=t, space=s, idea=idea, code=[])
                cur["ways"].append(ap)
            elif tag == "#=":
                a, b = rest.rsplit(" => ", 1)
                cur["tests"].append((a, b))
                ap = None
            elif ap is not None:
                ap["code"].append(line)
    return probs


def env():
    return {k: v for k, v in vars(helpers).items() if not k.startswith("__")}


def run(prob, way, test, trace=None):
    g = env()
    exec(compile(way["src"], "way", "exec"), g)
    mode = prob["mode"]
    args = eval("(" + test[0] + ",)", env()) if test[0].strip() else ()
    want = eval(test[1], env())
    steps = []
    if trace is not None:
        sys.settrace(tracer(steps))
    try:
        if mode == "ops":
            obj, got = g["Solve"](*args[0]), []
            for op in args[1]:
                got.append(getattr(obj, op[0])(*op[1:]))
        elif mode == "codec":
            text = g["Solve"]().serialize(args[0])
            got = g["Solve"]().deserialize(text)
        elif mode == "lca":
            got = g["solve"](*args)
        else:
            got = g["solve"](*args)
            if mode == "inplace":
                got = args[0]
    finally:
        sys.settrace(None)
    if trace is not None:
        trace.extend(steps)
    return got, want


def main():
    plan = json.loads((ROOT / "site/data/plan.json").read_text(encoding="utf-8"))
    by = {p[3]: p for p in plan["probs"]}
    order = []
    probs = parse()
    bad = runs = 0
    out = {}
    topics = list(dict.fromkeys(p["topic"] for p in probs))
    sol = ROOT / "solutions"
    if sol.exists():
        shutil.rmtree(sol)
    sol.mkdir()
    shutil.copy(ROOT / "tools/helpers.py", sol / "helpers.py")
    for p in probs:
        meta = by[p["slug"]]
        order.append(p["slug"])
        rec = dict(pattern=p["pattern"], trap=p["trap"], topic=p["topic"], ways=[],
                   ex=p["tests"][0][0], ans=p["tests"][0][1], tests=p["tests"], mode=p["mode"])
        for w in p["ways"]:
            w["src"] = "\n".join(w["code"]).strip() + "\n"
            for t in p["tests"]:
                runs += 1
                try:
                    got, want = run(p, w, t)
                    ok = same(got, want, p["mode"])
                except Exception as e:
                    got, want, ok = repr(e), t[1], False
                if not ok:
                    bad += 1
                    print("FAIL", p["slug"], "|", w["name"], "|", t[0][:60], "| got", str(plain(got) if not isinstance(got, str) else got)[:120], "| want", want)
            steps = []
            try:
                run(p, w, p["tests"][0], steps)
            except Exception as e:
                print("TRACE", p["slug"], w["name"], e)
            rec["ways"].append(dict(name=w["name"], way=w["way"], time=w["time"], space=w["space"], idea=w["idea"],
                                    code=w["src"], dry=steps[:MAX_STEPS], cut=len(steps) > MAX_STEPS))
        out[p["slug"]] = rec
        folder = sol / f"{topics.index(p['topic']) + 1:02d}-{re.sub('[^a-z0-9]+', '-', p['topic'].lower()).strip('-')}"
        folder.mkdir(exist_ok=True)
        body = [f'"""{meta[1]}. {meta[2]}  ({dict(E="Easy", M="Medium", H="Hard")[meta[4]]})',
                f"https://leetcode.com/problems/{p['slug']}/", "", f"Pattern: {p['pattern']}", f"Trap:    {p['trap']}", '"""',
                "import pathlib, sys", "sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))",
                "from helpers import *", ""]
        for i, w in enumerate(p["ways"], 1):
            src = re.sub(r"\bsolve\b", f"solve_{i}", re.sub(r"\bSolve\b", f"Solve{i}", w["src"]))
            src = re.sub(r"\bDNode\b", f"DNode{i}", src)
            body += ["", f"# {i}. {w['name']}  |  time {w['time']}, space {w['space']}  |  way: {w['way']}", f"# {w['idea']}", src]
        ways = range(1, len(p["ways"]) + 1)
        body += ["", 'if __name__ == "__main__":']
        for a, b in p["tests"]:
            for i in ways:
                if p["mode"] == "ops":
                    body += [f"    init, ops = {a}", f"    obj = Solve{i}(*init)",
                             f"    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == {b}"]
                elif p["mode"] == "codec":
                    body += [f"    assert same(Solve{i}().deserialize(Solve{i}().serialize({a})), {b})"]
                elif p["mode"] == "inplace":
                    body += [f"    args = ({a},)", f"    solve_{i}(*args)", f"    assert same(args[0], {b})"]
                else:
                    body += [f"    assert same(solve_{i}({a}), ({b}), {p['mode']!r})"]
        body += ['    print("all approaches pass")', ""]
        (folder / f"{meta[1]:04d}-{p['slug']}.py").write_text("\n".join(body), encoding="utf-8")
    d = ROOT / "site/data/sol"
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True)
    for i, t in enumerate(topics):
        part = {s: r for s, r in out.items() if r["topic"] == t}
        (d / f"{i:02d}.json").write_text(json.dumps(part, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    core = [[s, topics.index(out[s]["topic"])] for s in order]
    (ROOT / "site/data/core.json").write_text(json.dumps(dict(topics=topics, core=core), ensure_ascii=False), encoding="utf-8")
    runner = "\n".join((ROOT / "tools" / f).read_text(encoding="utf-8") for f in ("helpers.py", "dryrun.py", "runner.py"))
    (ROOT / "site/data/runner.txt").write_text(runner, encoding="utf-8")
    print(f"{len(probs)} problems, {sum(len(p['ways']) for p in probs)} approaches, {runs} test runs, {bad} failures")
    return bad


if __name__ == "__main__":
    sys.exit(1 if main() else 0)
