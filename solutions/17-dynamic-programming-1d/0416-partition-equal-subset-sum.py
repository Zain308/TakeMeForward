"""416. Partition Equal Subset Sum  (Medium)
https://leetcode.com/problems/partition-equal-subset-sum/

Pattern: Can some numbers reach exactly half of the total?
Trap:    An odd total is an instant no.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Set of reachable sums  |  time O(n · sum), space O(sum)  |  way: dynamic programming
# Add each number to every sum you can already make.
def solve_1(nums):
    total = sum(nums)
    if total % 2:
        return False
    sums = {0}
    for x in nums:
        sums |= {s + x for s in sums}
    return total // 2 in sums


# 2. 0/1 knapsack array  |  time O(n · sum), space O(sum)  |  way: dynamic programming
# Go from high to low so each number is used once.
def solve_2(nums):
    total = sum(nums)
    if total % 2:
        return False
    half = total // 2
    dp = [True] + [False] * half
    for x in nums:
        for s in range(half, x - 1, -1):
            dp[s] = dp[s] or dp[s - x]
        if dp[half]:
            return True
    return False


if __name__ == "__main__":
    assert same(solve_1([1,5,11,5]), (True), '')
    assert same(solve_2([1,5,11,5]), (True), '')
    assert same(solve_1([1,2,5]), (False), '')
    assert same(solve_2([1,2,5]), (False), '')
    print("all approaches pass")
