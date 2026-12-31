"""153. Find Minimum in Rotated Sorted Array  (Medium)
https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/

Pattern: Compare the middle with the right end to know which half holds the drop.
Trap:    Compare with nums[r], not nums[l], to handle the unrotated case.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Linear scan  |  time O(n), space O(1)  |  way: arrays
# Find where the order breaks.
def solve_1(nums):
    for i in range(1, len(nums)):
        if nums[i] < nums[i - 1]:
            return nums[i]
    return nums[0]


# 2. Binary search  |  time O(log n), space O(1)  |  way: binary search
# If mid is bigger than the right end, the minimum is to the right.
def solve_2(nums):
    l, r = 0, len(nums) - 1
    while l < r:
        mid = (l + r) // 2
        if nums[mid] > nums[r]:
            l = mid + 1
        else:
            r = mid
    return nums[l]


if __name__ == "__main__":
    assert same(solve_1([4,5,6,7,0,1,2]), (0), '')
    assert same(solve_2([4,5,6,7,0,1,2]), (0), '')
    assert same(solve_1([1,2,3]), (1), '')
    assert same(solve_2([1,2,3]), (1), '')
    print("all approaches pass")
