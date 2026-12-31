"""217. Contains Duplicate  (Easy)
https://leetcode.com/problems/contains-duplicate/

Pattern: Ask "have I seen this before?" and let a set answer in O(1).
Trap:    Comparing every pair works but dies on 100,000 numbers.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Compare every pair.
def solve_1(nums):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False


# 2. Sort, check neighbours  |  time O(n log n), space O(n)  |  way: sorting
# After sorting, equal values sit next to each other, so one pass is enough.
def solve_2(nums):
    nums = sorted(nums)
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False


# 3. Hash set  |  time O(n), space O(n)  |  way: arrays
# Remember values in a set. Spend memory to remove the inner loop.
def solve_3(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False


if __name__ == "__main__":
    assert same(solve_1([1,2,3,1]), (True), '')
    assert same(solve_2([1,2,3,1]), (True), '')
    assert same(solve_3([1,2,3,1]), (True), '')
    assert same(solve_1([1,2,3]), (False), '')
    assert same(solve_2([1,2,3]), (False), '')
    assert same(solve_3([1,2,3]), (False), '')
    print("all approaches pass")
