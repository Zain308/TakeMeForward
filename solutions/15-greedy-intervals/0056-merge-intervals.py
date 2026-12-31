"""56. Merge Intervals  (Medium)
https://leetcode.com/problems/merge-intervals/

Pattern: Sort by start; overlap then only ever happens with the last merged one.
Trap:    Take max of the ends; one interval may sit inside another.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Compare all repeatedly  |  time O(n²), space O(n)  |  way: arrays
# Absorb every overlap into each interval.
def solve_1(iv):
    out = []
    for a, b in iv:
        keep = []
        for x, y in out:
            if y < a or x > b:
                keep.append([x, y])
            else:
                a, b = min(a, x), max(b, y)
        out = keep + [[a, b]]
    return out


# 2. Sort by start  |  time O(n log n), space O(n)  |  way: intervals
# Sorting turns all-pairs checks into one neighbour check.
def solve_2(iv):
    iv.sort()
    out = [iv[0]]
    for a, b in iv[1:]:
        if a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


if __name__ == "__main__":
    assert same(solve_1([[1,3],[2,6],[8,10],[9,12]]), ([[1,6],[8,12]]), 'sorted')
    assert same(solve_2([[1,3],[2,6],[8,10],[9,12]]), ([[1,6],[8,12]]), 'sorted')
    assert same(solve_1([[1,4],[2,3]]), ([[1,4]]), 'sorted')
    assert same(solve_2([[1,4],[2,3]]), ([[1,4]]), 'sorted')
    print("all approaches pass")
