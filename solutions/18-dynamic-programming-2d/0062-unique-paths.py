"""62. Unique Paths  (Medium)
https://leetcode.com/problems/unique-paths/

Pattern: Paths to a cell = paths from above + paths from the left.
Trap:    The first row and column are all 1.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DP by row  |  time O(m · n), space O(n)  |  way: dynamic programming
# One row is enough: add the left cell to the old value.
def solve_1(m, n):
    row = [1] * n
    for _ in range(m - 1):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]


# 2. Combinatorics  |  time O(min(m, n)), space O(1)  |  way: math
# Choose which of the m + n − 2 moves go down.
def solve_2(m, n):
    out = 1
    for i in range(1, min(m, n)):
        out = out * (max(m, n) - 1 + i) // i
    return out


if __name__ == "__main__":
    assert same(solve_1(3,4), (10), '')
    assert same(solve_2(3,4), (10), '')
    assert same(solve_1(1,1), (1), '')
    assert same(solve_2(1,1), (1), '')
    print("all approaches pass")
