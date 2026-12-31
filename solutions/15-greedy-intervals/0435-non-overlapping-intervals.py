"""435. Non-overlapping Intervals  (Medium)
https://leetcode.com/problems/non-overlapping-intervals/

Pattern: Keep the interval that ends first; it leaves the most room.
Trap:    Touching ends do not overlap here.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Longest chain DP  |  time O(n²), space O(n)  |  way: dynamic programming
# Find the most intervals you can keep.
def solve_1(iv):
    iv.sort()
    dp = [1] * len(iv)
    for i in range(len(iv)):
        for j in range(i):
            if iv[j][1] <= iv[i][0]:
                dp[i] = max(dp[i], dp[j] + 1)
    return len(iv) - max(dp)


# 2. Sort by end  |  time O(n log n), space O(1)  |  way: greedy
# Classic activity selection.
def solve_2(iv):
    iv.sort(key=lambda x: x[1])
    end, removed = -inf, 0
    for a, b in iv:
        if a >= end:
            end = b
        else:
            removed += 1
    return removed


if __name__ == "__main__":
    assert same(solve_1([[1,2],[2,3],[3,4],[1,3]]), (1), '')
    assert same(solve_2([[1,2],[2,3],[3,4],[1,3]]), (1), '')
    assert same(solve_1([[1,2],[1,2]]), (1), '')
    assert same(solve_2([[1,2],[1,2]]), (1), '')
    print("all approaches pass")
