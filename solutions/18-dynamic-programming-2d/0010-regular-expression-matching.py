"""10. Regular Expression Matching  (Hard)
https://leetcode.com/problems/regular-expression-matching/

Pattern: A star means: skip the pair, or use it once and stay.
Trap:    Look at the character before the star; they belong together.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# Match s[i:] with p[j:].
def solve_1(s, p):
    @cache
    def ok(i, j):
        if j == len(p):
            return i == len(s)
        first = i < len(s) and p[j] in (s[i], ".")
        if j + 1 < len(p) and p[j + 1] == "*":
            return ok(i, j + 2) or (first and ok(i + 1, j))
        return first and ok(i + 1, j + 1)
    return ok(0, 0)


# 2. Bottom-up table  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# The same rule from the end, without recursion.
def solve_2(s, p):
    dp = [[False] * (len(p) + 1) for _ in range(len(s) + 1)]
    dp[-1][-1] = True
    for i in range(len(s), -1, -1):
        for j in range(len(p) - 1, -1, -1):
            first = i < len(s) and p[j] in (s[i], ".")
            if j + 1 < len(p) and p[j + 1] == "*":
                dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j])
            else:
                dp[i][j] = first and dp[i + 1][j + 1]
    return dp[0][0]


if __name__ == "__main__":
    assert same(solve_1("aab","c*a*b"), (True), '')
    assert same(solve_2("aab","c*a*b"), (True), '')
    assert same(solve_1("aa","a"), (False), '')
    assert same(solve_2("aa","a"), (False), '')
    print("all approaches pass")
