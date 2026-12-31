"""213. House Robber II  (Medium)
https://leetcode.com/problems/house-robber-ii/

Pattern: First and last are neighbours, so solve twice: without the first, without the last.
Trap:    One house is a special case.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized with a flag  |  time O(n), space O(n)  |  way: dynamic programming
# Carry whether the first house was robbed.
def solve_1(nums):
    if len(nums) == 1:
        return nums[0]
    @cache
    def go(i, first):
        if i >= len(nums) or (i == len(nums) - 1 and first):
            return 0
        return max(go(i + 1, first), nums[i] + go(i + 2, first or i == 0))
    return go(0, False)


# 2. House robber twice  |  time O(n), space O(1)  |  way: dynamic programming
# Reuse the straight-line solution on two ranges.
def solve_2(nums):
    def line(a):
        prev = cur = 0
        for x in a:
            prev, cur = cur, max(cur, prev + x)
        return cur
    return max(nums[0], line(nums[1:]), line(nums[:-1]))


if __name__ == "__main__":
    assert same(solve_1([2,3,2]), (3), '')
    assert same(solve_2([2,3,2]), (3), '')
    assert same(solve_1([1,2,3,1]), (4), '')
    assert same(solve_2([1,2,3,1]), (4), '')
    print("all approaches pass")
