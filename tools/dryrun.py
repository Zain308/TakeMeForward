"""Records a dry run: which line ran and which variables changed."""
import sys

MAX_STEPS = 60


def show(v):
    if callable(v) and not isinstance(v, type):
        return None
    if type(v).__name__ in ("module", "type"):
        return None
    try:
        if type(v).__name__ in ("Solve", "DNode"):
            return None
        if isinstance(v, dict) and not type(v) is dict:
            v = dict(v)
        elif type(v).__name__ == "deque":
            v = list(v)
        elif "iterator" in type(v).__name__ or type(v).__name__ == "generator":
            return None
        s = repr(v)
    except Exception:
        return None
    if " object at 0x" in s:
        return None
    s = s.replace("defaultdict(<class 'list'>, ", "(")
    return s if len(s) <= 90 else s[:87] + "…"


def tracer(steps):
    state = {}

    def local(frame, event, arg):
        if len(steps) >= MAX_STEPS + 1:
            return None
        fid = id(frame)
        last, line = state.get(fid, ({}, None))
        now = {}
        for k, v in frame.f_locals.items():
            if k == "self":
                for a, b in vars(v).items():
                    s = show(b)
                    if s is not None:
                        now["self." + a] = s
                continue
            s = show(v)
            if s is not None:
                now[k] = s
        diff = {k: v for k, v in now.items() if last.get(k) != v}
        if line is not None:
            step = [line, diff]
            if event == "return":
                r = show(arg)
                step.append(r if r is not None else "None")
            steps.append(step)
        state[fid] = (now, frame.f_lineno)
        return local

    def glob(frame, event, arg):
        if frame.f_code.co_filename != "way" or frame.f_code.co_name.startswith("<"):
            return None
        params = {k: show(v) for k, v in frame.f_locals.items()
                  if k in frame.f_code.co_varnames[:frame.f_code.co_argcount] and show(v) is not None}
        steps.append([frame.f_code.co_firstlineno, params, None, frame.f_code.co_name])
        state[id(frame)] = (dict(params), None)
        return local
    return glob
