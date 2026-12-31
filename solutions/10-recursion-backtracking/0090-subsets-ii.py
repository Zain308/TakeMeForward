"""90. Subsets II  (Medium)
https://leetcode.com/problems/subsets-ii/

Pattern: Sort, then a repeated number may only extend the subsets made with its twin.
Trap:    Skipping only works after sorting.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Backtracking with skip  |  time O(n · 2ⁿ), space O(n)  |  way: backtracking
# The same i > start rule as combination sum II.
def solve_1(nums):
    nums.sort()
    out = []
    def go(start, cur):
        out.append(cur)
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            go(i + 1, cur + [nums[i]])
    go(0, [])
    return out


# 2. Iterative growth  |  time O(n · 2ⁿ), space O(1) extra  |  way: arrays
# For a duplicate, extend only the subsets created in the last step.
def solve_2(nums):
    nums.sort()
    out, prev = [[]], 0
    for i, x in enumerate(nums):
        start = prev if i and x == nums[i - 1] else 0
        prev = len(out)
        for j in range(start, prev):
            out.append(out[j] + [x])
    return out


if __name__ == "__main__":
    assert same(solve_1([1,2,2]), ([[],[1],[1,2],[1,2,2],[2],[2,2]]), 'sortgroups')
    assert same(solve_2([1,2,2]), ([[],[1],[1,2],[1,2,2],[2],[2,2]]), 'sortgroups')
    assert same(solve_1([0]), ([[],[0]]), 'sortgroups')
    assert same(solve_2([0]), ([[],[0]]), 'sortgroups')
    print("all approaches pass")
