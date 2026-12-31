"""115. Distinct Subsequences  (Hard)
https://leetcode.com/problems/distinct-subsequences/

Pattern: If letters match, either use this one or skip it: add both.
Trap:    The empty target has exactly one way.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# Ways to make t[j:] from s[i:].
def solve_1(s, t):
    @cache
    def ways(i, j):
        if j == len(t):
            return 1
        if i == len(s):
            return 0
        total = ways(i + 1, j)
        if s[i] == t[j]:
            total += ways(i + 1, j + 1)
        return total
    return ways(0, 0)


# 2. One row, right to left  |  time O(m · n), space O(n)  |  way: dynamic programming
# Update backwards so each letter of s is used once.
def solve_2(s, t):
    dp = [1] + [0] * len(t)
    for ch in s:
        for j in range(len(t), 0, -1):
            if t[j - 1] == ch:
                dp[j] += dp[j - 1]
    return dp[-1]


if __name__ == "__main__":
    assert same(solve_1("rabbb","rabb"), (3), '')
    assert same(solve_2("rabbb","rabb"), (3), '')
    assert same(solve_1("a","b"), (0), '')
    assert same(solve_2("a","b"), (0), '')
    print("all approaches pass")
