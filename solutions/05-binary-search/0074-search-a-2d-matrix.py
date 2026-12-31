"""74. Search a 2D Matrix  (Medium)
https://leetcode.com/problems/search-a-2d-matrix/

Pattern: Rows continue each other, so treat the grid as one sorted list: row = i // cols, col = i % cols.
Trap:    Divide by the number of columns, not rows.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Staircase from the corner  |  time O(m + n), space O(1)  |  way: arrays
# Start top right: too big → left, too small → down.
def solve_1(m, target):
    r, c = 0, len(m[0]) - 1
    while r < len(m) and c >= 0:
        if m[r][c] == target:
            return True
        if m[r][c] > target:
            c -= 1
        else:
            r += 1
    return False


# 2. Binary search as one list  |  time O(log(m · n)), space O(1)  |  way: binary search
# One normal binary search with an index conversion.
def solve_2(m, target):
    cols = len(m[0])
    l, r = 0, len(m) * cols - 1
    while l <= r:
        mid = (l + r) // 2
        x = m[mid // cols][mid % cols]
        if x == target:
            return True
        if x < target:
            l = mid + 1
        else:
            r = mid - 1
    return False


if __name__ == "__main__":
    assert same(solve_1([[1,3,5,7],[10,11,16,20]],16), (True), '')
    assert same(solve_2([[1,3,5,7],[10,11,16,20]],16), (True), '')
    assert same(solve_1([[1]],2), (False), '')
    assert same(solve_2([[1]],2), (False), '')
    print("all approaches pass")
