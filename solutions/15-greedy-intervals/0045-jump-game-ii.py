"""45. Jump Game II  (Medium)
https://leetcode.com/problems/jump-game-ii/

Pattern: Think in ranges: everything reachable with j jumps, then with j + 1.
Trap:    Loop to n − 2; the last index needs no jump.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Dynamic programming  |  time O(n²), space O(n)  |  way: dynamic programming
# Minimum jumps to each index.
def solve_1(nums):
    dp = [0] + [inf] * (len(nums) - 1)
    for i, x in enumerate(nums):
        for j in range(i + 1, min(len(nums), i + x + 1)):
            dp[j] = min(dp[j], dp[i] + 1)
    return dp[-1]


# 2. Greedy ranges  |  time O(n), space O(1)  |  way: greedy
# When you hit the end of the current range, you must jump once more.
def solve_2(nums):
    jumps = end = far = 0
    for i in range(len(nums) - 1):
        far = max(far, i + nums[i])
        if i == end:
            jumps += 1
            end = far
    return jumps


if __name__ == "__main__":
    assert same(solve_1([2,3,1,1,4]), (2), '')
    assert same(solve_2([2,3,1,1,4]), (2), '')
    assert same(solve_1([0]), (0), '')
    assert same(solve_2([0]), (0), '')
    print("all approaches pass")
