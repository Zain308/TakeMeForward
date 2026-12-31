"""53. Maximum Subarray  (Medium)
https://leetcode.com/problems/maximum-subarray/

Pattern: A negative running sum can only hurt what comes next, so restart.
Trap:    Start best at the first number, not 0, for all-negative input.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Extend from every start.
def solve_1(nums):
    best = -inf
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best


# 2. Kadane  |  time O(n), space O(1)  |  way: greedy
# Either extend the previous run or start fresh here.
def solve_2(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best


if __name__ == "__main__":
    assert same(solve_1([-2,1,-3,4,-1,2,1,-5,4]), (6), '')
    assert same(solve_2([-2,1,-3,4,-1,2,1,-5,4]), (6), '')
    assert same(solve_1([-1]), (-1), '')
    assert same(solve_2([-1]), (-1), '')
    print("all approaches pass")
