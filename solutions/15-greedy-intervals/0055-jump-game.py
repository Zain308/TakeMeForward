"""55. Jump Game  (Medium)
https://leetcode.com/problems/jump-game/

Pattern: Track the farthest index you can reach.
Trap:    Fail as soon as i passes the farthest reach.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Dynamic programming  |  time O(n²), space O(n)  |  way: dynamic programming
# Can any earlier reachable index jump here?
def solve_1(nums):
    ok = [True] + [False] * (len(nums) - 1)
    for i in range(1, len(nums)):
        ok[i] = any(ok[j] and j + nums[j] >= i for j in range(i))
    return ok[-1]


# 2. Greedy  |  time O(n), space O(1)  |  way: greedy
# One number replaces the whole table.
def solve_2(nums):
    far = 0
    for i, x in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + x)
    return True


if __name__ == "__main__":
    assert same(solve_1([2,3,1,1,4]), (True), '')
    assert same(solve_2([2,3,1,1,4]), (True), '')
    assert same(solve_1([3,2,1,0,4]), (False), '')
    assert same(solve_2([3,2,1,0,4]), (False), '')
    print("all approaches pass")
