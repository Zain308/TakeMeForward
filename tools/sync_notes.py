"""Turns the file you download from the site (Setup > Download my notes) into notes in this repo.

Usage: py tools/sync_notes.py [export.json] [--no-push]
Without a file it takes the newest takemeforward-*.json from your Downloads folder.
It only writes notes/problems, notes/lessons, my-solutions and notes/PROGRESS.md. Your own files in notes/own are never touched.
"""
import json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def safe(text):
    return re.sub(r"[^a-z0-9]+", "-", str(text).lower()).strip("-")[:80] or "untitled"


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n", encoding="utf-8", newline="\n")


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")


def problem_file(p):
    name = f"{int(p['id']):04d}-{safe(p['slug'] or p['title'])}" if str(p["id"]).isdigit() else safe(p["title"])
    out = [f"# {p['id']}{'. ' if p['id'] else ''}{p['title']}", "", f"{p['difficulty']}, {p['topic']}  ", f"[Problem]({p['url']})"]
    worked = next((ROOT / "solutions").glob(f"*/{name}.py"), None)
    if worked:
        out[-1] += f" | [Worked approaches](../../../{worked.relative_to(ROOT).as_posix()})"
    state = [f"solved {p['date']}".strip() if p["solved"] else "not solved yet"]
    state += [f"felt {p['rating'].lower()}"] if p["rating"] else []
    state += ["flagged for review"] if p["flagged"] else []
    out += ["", "Status: " + ", ".join(state)]
    if p["note"]:
        out += ["", "## My notes", "", p["note"]]
    if p["code"]:
        out += ["", "## My code", "", "```python", p["code"].rstrip(), "```"]
        write(ROOT / "my-solutions" / f"{name}.py", p["code"])
    if p.get("ai"):
        a = p["ai"]
        out += ["", "## Lesson from the AI teacher", "", a["checked"] or "Not tested.", "", f"Pattern: {a['pattern']}", "", f"Usual mistake: {a['trap']}"]
        for w in a["ways"]:
            out += ["", f"### {w['name']} ({w['way']})", "", f"Time {w['time']}, space {w['space']}. {w['idea']}", "", "```python", w["code"].rstrip(), "```"]
    path = ROOT / "notes" / "problems" / safe(p["topic"]) / f"{name}.md"
    write(path, "\n".join(out))
    return path


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if args:
        src = pathlib.Path(args[0])
    else:
        found = sorted((pathlib.Path.home() / "Downloads").glob("takemeforward-*.json"), key=lambda f: f.stat().st_mtime)
        if not found:
            sys.exit("No takemeforward-*.json in Downloads. On the site open Setup and press 'Download my notes' first.")
        src = found[-1]
    data = json.loads(src.read_text(encoding="utf-8"))
    print("Reading", src.name)

    topics = {}
    for p in data["problems"]:
        topics.setdefault(p["topic"], []).append((p, problem_file(p)))
    tracks = {}
    for l in data["lessons"]:
        write(ROOT / "notes" / "lessons" / f"{safe(l['id'])}.md", f"# {l['title']}\n\n{l['track']}{', done ' + l['date'] if l['date'] else ''}\n\n{l['note'] or 'No notes yet.'}")
        tracks.setdefault(l["track"], []).append(l)

    solved = sum(1 for p in data["problems"] if p["solved"])
    out = ["# Progress", "", f"Updated {data['made'][:10]}. Level {data['level']} of 100, {data['xp']} XP, {solved} problems solved, "
           f"{sum(1 for l in data['lessons'] if l['date'])} lessons done, {len(data['workouts'])} workouts.", "", "## Problems"]
    for t, items in sorted(topics.items()):
        out += ["", f"### {t}", ""] + [f"- {'[x]' if p['solved'] else '[ ]'} [{p['title']}]({f.relative_to(ROOT / 'notes').as_posix()}) {p['difficulty']} {p['date']}".rstrip() for p, f in items]
    if tracks:
        out += ["", "## Lessons"]
        for t, items in tracks.items():
            out += ["", f"### {t}", ""] + [f"- {'[x]' if l['date'] else '[ ]'} [{l['title']}](lessons/{safe(l['id'])}.md) {l['date']}".rstrip() for l in items]
    if data["devweekends"]:
        out += ["", "## DevWeekends sessions", ""] + [f"- {x['d']}: {x['t']}" for x in data["devweekends"]]
    if data["bosses"]:
        out += ["", "## Bosses beaten", ""] + [f"- {b['name']} ({b['date']})" for b in data["bosses"]]
    write(ROOT / "notes" / "PROGRESS.md", "\n".join(out))
    print(f"Wrote {len(data['problems'])} problem notes and {len(data['lessons'])} lesson notes.")

    if git("rev-parse", "--git-dir").returncode:
        return print("This folder is not a git repo, so nothing was committed.")
    paths = [p for p in ("notes", "my-solutions") if (ROOT / p).exists()]
    git("add", "--", *paths)
    if git("diff", "--cached", "--quiet", "--", *paths).returncode == 0:
        print("Nothing new to commit.")
    else:
        r = git("commit", "-m", f"Notes {data['made'][:10]}: level {data['level']}, {solved} solved", "--", *paths)
        if r.returncode:
            sys.exit("Commit failed:\n" + r.stderr + r.stdout)
        print("Committed.")
    if "--no-push" in sys.argv:
        return
    if not git("remote").stdout.strip():
        return print("No GitHub remote yet. See 'Connect GitHub' in README.md.")
    r = git("push")
    print("Pushed to GitHub." if r.returncode == 0 else "Push failed:\n" + r.stderr)


main()
