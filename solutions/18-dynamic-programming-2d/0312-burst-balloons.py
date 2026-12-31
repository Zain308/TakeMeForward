"""312. Burst Balloons  (Hard)
https://leetcode.com/problems/burst-balloons/

Pattern: Decide which balloon bursts LAST in a range; then its neighbours are fixed.
Trap:    Thinking about the first burst makes the halves depend on each other.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized intervals  |  time O(n³), space O(n²)  |  way: dynamic programming
# Best for the open range (l, r).
def solve_1(nums):
    a = [1] + nums + [1]
    @cache
    def go(l, r):
        return max((a[l] * a[k] * a[r] + go(l, k) + go(k, r) for k in range(l + 1, r)), default=0)
    return go(0, len(a) - 1)


# 2. Bottom-up by length  |  time O(n³), space O(n²)  |  way: dynamic programming
# Small ranges first; same complexity, but much faster in practice.
def solve_2(nums):
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for size in range(2, n):
        for l in range(n - size):
            r = l + size
            for k in range(l + 1, r):
                dp[l][r] = max(dp[l][r], dp[l][k] + dp[k][r] + a[l] * a[k] * a[r])
    return dp[0][-1]


if __name__ == "__main__":
    assert same(solve_1([3,1,5]), (35), '')
    assert same(solve_2([3,1,5]), (35), '')
    assert same(solve_1([3,1,5,8]), (167), '')
    assert same(solve_2([3,1,5,8]), (167), '')
    print("all approaches pass")
