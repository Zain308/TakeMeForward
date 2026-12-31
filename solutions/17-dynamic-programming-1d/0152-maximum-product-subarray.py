"""152. Maximum Product Subarray  (Medium)
https://leetcode.com/problems/maximum-product-subarray/

Pattern: Keep the maximum and the minimum: a negative number swaps them.
Trap:    Zero resets both.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# All subarrays with a running product.
def solve_1(nums):
    best = -inf
    for i in range(len(nums)):
        p = 1
        for j in range(i, len(nums)):
            p *= nums[j]
            best = max(best, p)
    return best


# 2. Track both extremes  |  time O(n), space O(1)  |  way: dynamic programming
# Today's biggest may come from yesterday's smallest.
def solve_2(nums):
    best = high = low = nums[0]
    for x in nums[1:]:
        options = (x, high * x, low * x)
        high, low = max(options), min(options)
        best = max(best, high)
    return best


if __name__ == "__main__":
    assert same(solve_1([2,3,-2,4,-1]), (48), '')
    assert same(solve_2([2,3,-2,4,-1]), (48), '')
    assert same(solve_1([-2,0,-1]), (0), '')
    assert same(solve_2([-2,0,-1]), (0), '')
    print("all approaches pass")
