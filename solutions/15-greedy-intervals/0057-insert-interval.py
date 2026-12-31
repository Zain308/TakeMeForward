"""57. Insert Interval  (Medium)
https://leetcode.com/problems/insert-interval/

Pattern: Three parts: before, overlapping (merge), after.
Trap:    Overlap is start ≤ new end and end ≥ new start.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Append, sort, merge  |  time O(n log n), space O(n)  |  way: sorting
# Reuse merge intervals.
def solve_1(iv, new):
    out = []
    for a, b in sorted(iv + [new]):
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


# 2. One pass  |  time O(n), space O(n)  |  way: intervals
# The input is already sorted, so no sort is needed.
def solve_2(iv, new):
    out, i = [], 0
    while i < len(iv) and iv[i][1] < new[0]:
        out.append(iv[i])
        i += 1
    while i < len(iv) and iv[i][0] <= new[1]:
        new = [min(new[0], iv[i][0]), max(new[1], iv[i][1])]
        i += 1
    return out + [new] + iv[i:]


if __name__ == "__main__":
    assert same(solve_1([[1,3],[6,9]],[2,5]), ([[1,5],[6,9]]), '')
    assert same(solve_2([[1,3],[6,9]],[2,5]), ([[1,5],[6,9]]), '')
    assert same(solve_1([],[5,7]), ([[5,7]]), '')
    assert same(solve_2([],[5,7]), ([[5,7]]), '')
    print("all approaches pass")
