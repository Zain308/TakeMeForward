"""198. House Robber  (Medium)
https://leetcode.com/problems/house-robber/

Pattern: At each house: skip it, or rob it and add the best from two houses back.
Trap:    Greedy "every second house" is wrong.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DP array  |  time O(n), space O(n)  |  way: dynamic programming
# best[i] = max(best[i − 1], best[i − 2] + nums[i]).
def solve_1(nums):
    best = [0, 0]
    for x in nums:
        best.append(max(best[-1], best[-2] + x))
    return best[-1]


# 2. Two variables  |  time O(n), space O(1)  |  way: dynamic programming
# The array is only used two steps back.
def solve_2(nums):
    prev = cur = 0
    for x in nums:
        prev, cur = cur, max(cur, prev + x)
    return cur


if __name__ == "__main__":
    assert same(solve_1([2,7,9,3,1]), (12), '')
    assert same(solve_2([2,7,9,3,1]), (12), '')
    assert same(solve_1([2,1,1,2]), (4), '')
    assert same(solve_2([2,1,1,2]), (4), '')
    print("all approaches pass")
