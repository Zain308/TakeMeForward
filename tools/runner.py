"""Runs your code inside the website (Pyodide): checks tests or records a dry run."""
import copy, json, traceback

_BASE = {k: v for k, v in globals().items() if not k.startswith("_")}


def run_code(code, tests, mode="", dry=False):
    results, steps = [], []
    try:
        compiled = compile(code, "way", "exec")
    except SyntaxError as e:
        return json.dumps(dict(error=f"Line {e.lineno}: {e.msg}"))
    for n, (a, b) in enumerate(tests):
        g = dict(_BASE)
        out = dict(args=a, want=b)
        try:
            exec(compiled, g)
            args = eval("(" + a + ",)", dict(_BASE)) if a.strip() else ()
            if dry:
                sys.settrace(tracer(steps))
            if mode == "ops":
                obj = g["Solve"](*args[0])
                got = [getattr(obj, op[0])(*op[1:]) for op in args[1]]
            elif mode == "codec":
                got = g["Solve"]().deserialize(g["Solve"]().serialize(args[0]))
            else:
                got = g["solve"](*args)
                if mode == "inplace":
                    got = args[0]
            sys.settrace(None)
            out["ok"] = bool(same(got, eval(b, dict(_BASE)), mode)) if b else None
            out["got"] = repr(plain(got, mode if mode in ("lca", "rand", "graph") else ""))[:300]
        except Exception as e:
            sys.settrace(None)
            tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "way"]
            out.update(ok=False, got=f"{type(e).__name__}: {e}" + (f" (line {tb[-1].lineno})" if tb else ""))
        results.append(out)
        if dry:
            break
    return json.dumps(dict(results=results, steps=steps[:MAX_STEPS], cut=len(steps) > MAX_STEPS))
