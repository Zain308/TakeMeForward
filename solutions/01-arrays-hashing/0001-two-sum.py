"""1. Two Sum  (Easy)
https://leetcode.com/problems/two-sum/

Pattern: For each x, the partner must be target − x. Look it up instead of searching.
Trap:    Storing x before checking lets a number pair with itself.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Try every pair.
def solve_1(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]


# 2. Hash map, one pass  |  time O(n), space O(n)  |  way: arrays
# Map value → index of everything already passed. The partner lookup is O(1).
def solve_2(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i


# 3. Sort + two pointers  |  time O(n log n), space O(n)  |  way: two pointers
# Sort (value, index) pairs and squeeze from both ends. Useful when the input is already sorted.
def solve_3(nums, target):
    pairs = sorted((x, i) for i, x in enumerate(nums))
    l, r = 0, len(pairs) - 1
    while l < r:
        total = pairs[l][0] + pairs[r][0]
        if total == target:
            return sorted([pairs[l][1], pairs[r][1]])
        if total < target:
            l += 1
        else:
            r -= 1


if __name__ == "__main__":
    assert same(solve_1([2,11,7,15],9), ([0,2]), '')
    assert same(solve_2([2,11,7,15],9), ([0,2]), '')
    assert same(solve_3([2,11,7,15],9), ([0,2]), '')
    assert same(solve_1([3,3],6), ([0,1]), '')
    assert same(solve_2([3,3],6), ([0,1]), '')
    assert same(solve_3([3,3],6), ([0,1]), '')
    print("all approaches pass")
