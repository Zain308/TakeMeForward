"""54. Spiral Matrix  (Medium)
https://leetcode.com/problems/spiral-matrix/

Pattern: Four walls that move inward after each side.
Trap:    Check the walls again before going left and up.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Shrinking walls  |  time O(m · n), space O(1) extra  |  way: matrix
# Right, down, left, up, then tighten.
def solve_1(m):
    top, bot, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    out = []
    while top <= bot and left <= right:
        out += m[top][left:right + 1]
        top += 1
        for r in range(top, bot + 1):
            out.append(m[r][right])
        right -= 1
        if top <= bot:
            for c in range(right, left - 1, -1):
                out.append(m[bot][c])
            bot -= 1
        if left <= right:
            for r in range(bot, top - 1, -1):
                out.append(m[r][left])
            left += 1
    return out


# 2. Peel and rotate  |  time O(m · n) typical, space O(m · n)  |  way: matrix
# Take the top row, rotate what is left, repeat. Short and easy to remember.
def solve_2(m):
    out = []
    while m:
        out += m.pop(0)
        m = [list(row) for row in zip(*m)][::-1]
    return out


if __name__ == "__main__":
    assert same(solve_1([[1,2,3],[4,5,6],[7,8,9]]), ([1,2,3,6,9,8,7,4,5]), '')
    assert same(solve_2([[1,2,3],[4,5,6],[7,8,9]]), ([1,2,3,6,9,8,7,4,5]), '')
    assert same(solve_1([[1,2]]), ([1,2]), '')
    assert same(solve_2([[1,2]]), ([1,2]), '')
    print("all approaches pass")
