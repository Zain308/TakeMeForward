"""704. Binary Search  (Easy)
https://leetcode.com/problems/binary-search/

Pattern: Look at the middle and throw away the half that cannot contain the target.
Trap:    Use l <= r with mid ± 1, or you loop forever.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Linear scan  |  time O(n), space O(1)  |  way: arrays
# Ignores that the list is sorted.
def solve_1(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1


# 2. Binary search  |  time O(log n), space O(1)  |  way: binary search
# Halve the range each step.
def solve_2(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1


if __name__ == "__main__":
    assert same(solve_1([-1,0,3,5,9,12],9), (4), '')
    assert same(solve_2([-1,0,3,5,9,12],9), (4), '')
    assert same(solve_1([1,3],2), (-1), '')
    assert same(solve_2([1,3],2), (-1), '')
    print("all approaches pass")
