"""33. Search in Rotated Sorted Array  (Medium)
https://leetcode.com/problems/search-in-rotated-sorted-array/

Pattern: At least one half is always sorted. Check whether the target lies inside that half.
Trap:    Mind the ≤ on the sorted half's edges.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Find pivot, then search  |  time O(log n), space O(1)  |  way: binary search
# Find the minimum's index, then binary search with shifted indexes.
def solve_1(nums, target):
    n = len(nums)
    l, r = 0, n - 1
    while l < r:
        mid = (l + r) // 2
        if nums[mid] > nums[r]:
            l = mid + 1
        else:
            r = mid
    pivot, l, r = l, 0, n - 1
    while l <= r:
        mid = (l + r) // 2
        real = (mid + pivot) % n
        if nums[real] == target:
            return real
        if nums[real] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1


# 2. One pass  |  time O(log n), space O(1)  |  way: binary search
# Decide the sorted half and the target's half together.
def solve_2(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[l] <= nums[mid]:
            if nums[l] <= target < nums[mid]:
                r = mid - 1
            else:
                l = mid + 1
        else:
            if nums[mid] < target <= nums[r]:
                l = mid + 1
            else:
                r = mid - 1
    return -1


if __name__ == "__main__":
    assert same(solve_1([4,5,6,7,0,1,2],0), (4), '')
    assert same(solve_2([4,5,6,7,0,1,2],0), (4), '')
    assert same(solve_1([1],0), (-1), '')
    assert same(solve_2([1],0), (-1), '')
    print("all approaches pass")
