"""73. Set Matrix Zeroes  (Medium)
https://leetcode.com/problems/set-matrix-zeroes/

Pattern: Find the zeros first, change cells later.
Trap:    Zeroing while scanning spreads wrong zeros.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Remember rows and columns  |  time O(m · n), space O(m + n)  |  way: matrix
# Two sets are enough.
def solve_1(m):
    rows = {r for r in range(len(m)) if 0 in m[r]}
    cols = {c for c in range(len(m[0])) if any(row[c] == 0 for row in m)}
    for r in range(len(m)):
        for c in range(len(m[0])):
            if r in rows or c in cols:
                m[r][c] = 0


# 2. Use the first row and column  |  time O(m · n), space O(1)  |  way: matrix
# Store the marks inside the matrix, plus one flag for the first column.
def solve_2(m):
    R, C = len(m), len(m[0])
    first = any(m[r][0] == 0 for r in range(R))
    for r in range(R):
        for c in range(1, C):
            if m[r][c] == 0:
                m[r][0] = m[0][c] = 0
    for r in range(R - 1, -1, -1):
        for c in range(C - 1, 0, -1):
            if m[r][0] == 0 or m[0][c] == 0:
                m[r][c] = 0
        if first:
            m[r][0] = 0


if __name__ == "__main__":
    args = ([[1,1,1],[1,0,1],[1,1,1]],)
    solve_1(*args)
    assert same(args[0], [[1,0,1],[0,0,0],[1,0,1]])
    args = ([[1,1,1],[1,0,1],[1,1,1]],)
    solve_2(*args)
    assert same(args[0], [[1,0,1],[0,0,0],[1,0,1]])
    args = ([[0,1],[1,1]],)
    solve_1(*args)
    assert same(args[0], [[0,0],[0,1]])
    args = ([[0,1],[1,1]],)
    solve_2(*args)
    assert same(args[0], [[0,0],[0,1]])
    print("all approaches pass")
