"""46. Permutations  (Medium)
https://leetcode.com/problems/permutations/

Pattern: Order matters: at each position try every unused number.
Trap:    Undo the choice after each recursive call.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Used flags  |  time O(n · n!), space O(n)  |  way: backtracking
# Track which indexes are already placed.
def solve_1(nums):
    out, cur, used = [], [], [False] * len(nums)
    def go():
        if len(cur) == len(nums):
            out.append(cur[:])
            return
        for i in range(len(nums)):
            if not used[i]:
                used[i] = True
                cur.append(nums[i])
                go()
                cur.pop()
                used[i] = False
    go()
    return out


# 2. Swap in place  |  time O(n · n!), space O(1) extra  |  way: backtracking
# The array itself is the state: swap a number into place, recurse, swap back.
def solve_2(nums):
    out = []
    def go(i):
        if i == len(nums):
            out.append(nums[:])
            return
        for j in range(i, len(nums)):
            nums[i], nums[j] = nums[j], nums[i]
            go(i + 1)
            nums[i], nums[j] = nums[j], nums[i]
    go(0)
    return out


if __name__ == "__main__":
    assert same(solve_1([1,2]), ([[1,2],[2,1]]), 'sorted')
    assert same(solve_2([1,2]), ([[1,2],[2,1]]), 'sorted')
    assert same(solve_1([1,2,3]), ([[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]), 'sorted')
    assert same(solve_2([1,2,3]), ([[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]), 'sorted')
    print("all approaches pass")
