"""981. Time Based Key-Value Store  (Medium)
https://leetcode.com/problems/time-based-key-value-store/

Pattern: Timestamps arrive in increasing order, so each key's list is already sorted.
Trap:    You want the last time ≤ t: bisect_right minus one.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Scan backwards  |  time O(n) get, space O(n)  |  way: hash map
# Walk from the newest value.
class Solve1:
    def __init__(self):
        self.store = defaultdict(list)
    def set(self, key, value, t):
        self.store[key].append((t, value))
    def get(self, key, t):
        for time, value in reversed(self.store[key]):
            if time <= t:
                return value
        return ""


# 2. Binary search  |  time O(log n) get, space O(n)  |  way: binary search
# Sorted timestamps allow bisect.
class Solve2:
    def __init__(self):
        self.times, self.values = defaultdict(list), defaultdict(list)
    def set(self, key, value, t):
        self.times[key].append(t)
        self.values[key].append(value)
    def get(self, key, t):
        i = bisect_right(self.times[key], t)
        return self.values[key][i - 1] if i else ""


if __name__ == "__main__":
    init, ops = [],[("set","a","x",1),("get","a",1),("get","a",3),("set","a","y",4),("get","a",4),("get","a",0)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,"x","x",None,"y",""]
    init, ops = [],[("set","a","x",1),("get","a",1),("get","a",3),("set","a","y",4),("get","a",4),("get","a",0)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,"x","x",None,"y",""]
    print("all approaches pass")
