"""97. Interleaving String  (Medium)
https://leetcode.com/problems/interleaving-string/

Pattern: State = how many letters are used from each string.
Trap:    Check the lengths first.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# The next letter comes from a or from b.
def solve_1(a, b, c):
    if len(a) + len(b) != len(c):
        return False
    @cache
    def ok(i, j):
        if i + j == len(c):
            return True
        return (i < len(a) and a[i] == c[i + j] and ok(i + 1, j)) or \
               (j < len(b) and b[j] == c[i + j] and ok(i, j + 1))
    return ok(0, 0)


# 2. One row  |  time O(m · n), space O(n)  |  way: dynamic programming
# Fill the table row by row in one list.
def solve_2(a, b, c):
    if len(a) + len(b) != len(c):
        return False
    dp = [False] * (len(b) + 1)
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i == j == 0:
                dp[j] = True
                continue
            up = i > 0 and dp[j] and a[i - 1] == c[i + j - 1]
            left = j > 0 and dp[j - 1] and b[j - 1] == c[i + j - 1]
            dp[j] = up or left
    return dp[-1]


if __name__ == "__main__":
    assert same(solve_1("ab","cd","acbd"), (True), '')
    assert same(solve_2("ab","cd","acbd"), (True), '')
    assert same(solve_1("ab","cd","abdc"), (False), '')
    assert same(solve_2("ab","cd","abdc"), (False), '')
    print("all approaches pass")
