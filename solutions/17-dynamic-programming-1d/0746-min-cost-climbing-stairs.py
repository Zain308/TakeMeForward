"""746. Min Cost Climbing Stairs  (Easy)
https://leetcode.com/problems/min-cost-climbing-stairs/

Pattern: Cost to stand here = my cost + the cheaper of the last two.
Trap:    The top is one step after the last stair.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(n), space O(n)  |  way: dynamic programming
# Cost to reach step i.
def solve_1(cost):
    @cache
    def reach(i):
        if i <= 1:
            return 0
        return min(reach(i - 1) + cost[i - 1], reach(i - 2) + cost[i - 2])
    return reach(len(cost))


# 2. Two variables  |  time O(n), space O(1)  |  way: dynamic programming
# Keep only the last two totals.
def solve_2(cost):
    a = b = 0
    for c in cost:
        a, b = b, min(a, b) + c
    return min(a, b)


if __name__ == "__main__":
    assert same(solve_1([10,15,20]), (15), '')
    assert same(solve_2([10,15,20]), (15), '')
    assert same(solve_1([1,100,1,1,1,100,1,1,100,1]), (6), '')
    assert same(solve_2([1,100,1,1,1,100,1,1,100,1]), (6), '')
    print("all approaches pass")
