"""48. Rotate Image  (Medium)
https://leetcode.com/problems/rotate-image/

Pattern: Rotate 90° = transpose, then reverse each row.
Trap:    Do it in place; the inner loop starts at r + 1.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. New matrix  |  time O(n²), space O(n²)  |  way: matrix
# Cell (r, c) moves to (c, n − 1 − r).
def solve_1(m):
    n = len(m)
    new = [[0] * n for _ in range(n)]
    for r in range(n):
        for c in range(n):
            new[c][n - 1 - r] = m[r][c]
    m[:] = new


# 2. Transpose + reverse  |  time O(n²), space O(1)  |  way: matrix
# Two easy in-place moves, no second matrix.
def solve_2(m):
    n = len(m)
    for r in range(n):
        for c in range(r + 1, n):
            m[r][c], m[c][r] = m[c][r], m[r][c]
    for row in m:
        row.reverse()


if __name__ == "__main__":
    args = ([[1,2],[3,4]],)
    solve_1(*args)
    assert same(args[0], [[3,1],[4,2]])
    args = ([[1,2],[3,4]],)
    solve_2(*args)
    assert same(args[0], [[3,1],[4,2]])
    args = ([[1,2,3],[4,5,6],[7,8,9]],)
    solve_1(*args)
    assert same(args[0], [[7,4,1],[8,5,2],[9,6,3]])
    args = ([[1,2,3],[4,5,6],[7,8,9]],)
    solve_2(*args)
    assert same(args[0], [[7,4,1],[8,5,2],[9,6,3]])
    print("all approaches pass")
