"""1143. Longest Common Subsequence  (Medium)
https://leetcode.com/problems/longest-common-subsequence/

Pattern: Same letter: take it and move both. Different: move one, take the better.
Trap:    Subsequence, not substring: gaps are allowed.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Full table  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# dp[i][j] for the suffixes starting at i and j.
def solve_1(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            if a[i] == b[j]:
                dp[i][j] = 1 + dp[i + 1][j + 1]
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j + 1])
    return dp[0][0]


# 2. One row  |  time O(m · n), space O(min(m, n))  |  way: dynamic programming
# Only the previous row is needed.
def solve_2(a, b):
    if len(b) > len(a):
        a, b = b, a
    prev = [0] * (len(b) + 1)
    for x in a:
        cur = [0]
        for j, y in enumerate(b):
            cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))
        prev = cur
    return prev[-1]


if __name__ == "__main__":
    assert same(solve_1("abcde","ace"), (3), '')
    assert same(solve_2("abcde","ace"), (3), '')
    assert same(solve_1("ab","cd"), (0), '')
    assert same(solve_2("ab","cd"), (0), '')
    print("all approaches pass")
