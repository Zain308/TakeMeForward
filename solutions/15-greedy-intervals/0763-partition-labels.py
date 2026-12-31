"""763. Partition Labels  (Medium)
https://leetcode.com/problems/partition-labels/

Pattern: A piece can end only where every letter in it has finished.
Trap:    Precompute each letter's last index.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Last index  |  time O(n), space O(26)  |  way: greedy
# Stretch the end to the last index of each letter you meet.
def solve_1(s):
    last = {ch: i for i, ch in enumerate(s)}
    out, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            out.append(i - start + 1)
            start = i + 1
    return out


# 2. Merge letter intervals  |  time O(n), space O(26)  |  way: intervals
# Each letter is an interval [first, last]; overlapping ones merge.
def solve_2(s):
    first, last = {}, {}
    for i, ch in enumerate(s):
        first.setdefault(ch, i)
        last[ch] = i
    merged = []
    for ch in first:
        if merged and first[ch] < merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], last[ch])
        else:
            merged.append([first[ch], last[ch]])
    return [b - a + 1 for a, b in merged]


if __name__ == "__main__":
    assert same(solve_1("ababcbacade"), ([9,1,1]), '')
    assert same(solve_2("ababcbacade"), ([9,1,1]), '')
    assert same(solve_1("ab"), ([1,1]), '')
    assert same(solve_2("ab"), ([1,1]), '')
    print("all approaches pass")
