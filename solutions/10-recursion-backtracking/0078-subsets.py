"""78. Subsets  (Medium)
https://leetcode.com/problems/subsets/

Pattern: Every element is either in or out.
Trap:    Append a copy of the current list, not the list itself.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Backtracking  |  time O(n · 2ⁿ), space O(n)  |  way: backtracking
# Decide for each index: take it, then undo and skip it.
def solve_1(nums):
    out, cur = [], []
    def go(i):
        if i == len(nums):
            out.append(cur[:])
            return
        cur.append(nums[i])
        go(i + 1)
        cur.pop()
        go(i + 1)
    go(0)
    return out


# 2. Bitmask  |  time O(n · 2ⁿ), space O(1) extra  |  way: bit manipulation
# Bits of 0 … 2ⁿ − 1 say which elements are in.
def solve_2(nums):
    n = len(nums)
    return [[nums[i] for i in range(n) if mask >> i & 1] for mask in range(1 << n)]


if __name__ == "__main__":
    assert same(solve_1([1,2]), ([[],[1],[1,2],[2]]), 'sorted')
    assert same(solve_2([1,2]), ([[],[1],[1,2],[2]]), 'sorted')
    assert same(solve_1([0]), ([[],[0]]), 'sorted')
    assert same(solve_2([0]), ([[],[0]]), 'sorted')
    print("all approaches pass")
