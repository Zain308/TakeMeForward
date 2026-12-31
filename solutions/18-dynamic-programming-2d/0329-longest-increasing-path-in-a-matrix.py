"""329. Longest Increasing Path in a Matrix  (Hard)
https://leetcode.com/problems/longest-increasing-path-in-a-matrix/

Pattern: The path strictly increases, so it can never loop: DFS with a cache.
Trap:    No visited set is needed.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS + memo  |  time O(m · n), space O(m · n)  |  way: dynamic programming
# Longest path starting at each cell, computed once.
def solve_1(m):
    R, C = len(m), len(m[0])
    @cache
    def go(r, c):
        best = 1
        for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= x < R and 0 <= y < C and m[x][y] > m[r][c]:
                best = max(best, 1 + go(x, y))
        return best
    return max(go(r, c) for r in range(R) for c in range(C))


# 2. Fill from large to small  |  time O(m · n · log(m · n)), space O(m · n)  |  way: dynamic programming
# Sort the cells so bigger neighbours are ready first. No recursion.
def solve_2(m):
    R, C = len(m), len(m[0])
    dp = [[1] * C for _ in range(R)]
    for v, r, c in sorted(((m[r][c], r, c) for r in range(R) for c in range(C)), reverse=True):
        for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= x < R and 0 <= y < C and m[x][y] > v:
                dp[r][c] = max(dp[r][c], 1 + dp[x][y])
    return max(map(max, dp))


if __name__ == "__main__":
    assert same(solve_1([[9,9,4],[6,6,8],[2,1,1]]), (4), '')
    assert same(solve_2([[9,9,4],[6,6,8],[2,1,1]]), (4), '')
    assert same(solve_1([[1]]), (1), '')
    assert same(solve_2([[1]]), (1), '')
    print("all approaches pass")
