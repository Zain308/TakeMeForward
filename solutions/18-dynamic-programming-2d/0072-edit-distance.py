"""72. Edit Distance  (Medium)
https://leetcode.com/problems/edit-distance/

Pattern: Letters match: free. Otherwise 1 + the best of insert, delete, replace.
Trap:    The first row and column count pure inserts and deletes.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Full table  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# dp[i][j] turns the first i letters into the first j.
def solve_1(a, b):
    dp = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[-1][-1]


# 2. One row  |  time O(m · n), space O(n)  |  way: dynamic programming
# Keep only the previous row.
def solve_2(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(prev[j - 1] if x == y else 1 + min(prev[j], cur[j - 1], prev[j - 1]))
        prev = cur
    return prev[-1]


if __name__ == "__main__":
    assert same(solve_1("horse","ros"), (3), '')
    assert same(solve_2("horse","ros"), (3), '')
    assert same(solve_1("","ab"), (2), '')
    assert same(solve_2("","ab"), (2), '')
    print("all approaches pass")
