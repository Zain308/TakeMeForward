"""238. Product of Array Except Self  (Medium)
https://leetcode.com/problems/product-of-array-except-self/

Pattern: answer[i] = (product of everything left) × (product of everything right).
Trap:    Division breaks as soon as there is a zero.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1) extra  |  way: arrays
# Multiply all others for each index.
def solve_1(nums):
    out = []
    for i in range(len(nums)):
        p = 1
        for j in range(len(nums)):
            if i != j:
                p *= nums[j]
        out.append(p)
    return out


# 2. Prefix and suffix  |  time O(n), space O(1) extra  |  way: arrays
# Fill left products going right, then multiply in right products going left.
def solve_2(nums):
    out = [1] * len(nums)
    left = 1
    for i in range(len(nums)):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out


if __name__ == "__main__":
    assert same(solve_1([1,2,3,4]), ([24,12,8,6]), '')
    assert same(solve_2([1,2,3,4]), ([24,12,8,6]), '')
    assert same(solve_1([0,2,3]), ([6,0,0]), '')
    assert same(solve_2([0,2,3]), ([6,0,0]), '')
    print("all approaches pass")
