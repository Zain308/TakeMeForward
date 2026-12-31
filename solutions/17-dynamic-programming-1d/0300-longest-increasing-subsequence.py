"""300. Longest Increasing Subsequence  (Medium)
https://leetcode.com/problems/longest-increasing-subsequence/

Pattern: Keep the smallest possible tail for every length.
Trap:    tails is not the real subsequence, only its length is right.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DP over pairs  |  time O(n²), space O(n)  |  way: dynamic programming
# Best ending at i extends a smaller earlier number.
def solve_1(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)


# 2. Tails + binary search  |  time O(n log n), space O(n)  |  way: binary search
# Replace the first tail that is ≥ x, found with bisect.
def solve_2(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)


if __name__ == "__main__":
    assert same(solve_1([10,9,2,5,3,7,101,18]), (4), '')
    assert same(solve_2([10,9,2,5,3,7,101,18]), (4), '')
    assert same(solve_1([7,7]), (1), '')
    assert same(solve_2([7,7]), (1), '')
    print("all approaches pass")
