"""167. Two Sum II - Input Array Is Sorted  (Medium)
https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/

Pattern: Sorted input: too small → move left up, too big → move right down.
Trap:    The answer is 1-indexed.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Binary search the partner  |  time O(n log n), space O(1)  |  way: binary search
# For each number, binary search target − x to its right.
def solve_1(nums, target):
    for i, x in enumerate(nums):
        j = bisect_left(nums, target - x, i + 1)
        if j < len(nums) and nums[j] == target - x:
            return [i + 1, j + 1]


# 2. Two pointers  |  time O(n), space O(1)  |  way: two pointers
# Each step safely discards one number for good.
def solve_2(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        total = nums[l] + nums[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1


if __name__ == "__main__":
    assert same(solve_1([1,3,4,6,9],10), ([1,5]), '')
    assert same(solve_2([1,3,4,6,9],10), ([1,5]), '')
    assert same(solve_1([2,7,11,15],9), ([1,2]), '')
    assert same(solve_2([2,7,11,15],9), ([1,2]), '')
    print("all approaches pass")
