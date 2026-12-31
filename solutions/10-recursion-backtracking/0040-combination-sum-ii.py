"""40. Combination Sum II  (Medium)
https://leetcode.com/problems/combination-sum-ii/

Pattern: Each number once, and equal numbers must not start the same branch twice.
Trap:    The duplicate check is i > start, not i > 0.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. All subsets, dedupe with a set  |  time O(n · 2ⁿ), space O(n · 2ⁿ)  |  way: backtracking
# Correct but generates repeats and throws them away.
def solve_1(nums, target):
    nums.sort()
    out = set()
    def go(i, left, cur):
        if left == 0:
            out.add(cur)
            return
        if i == len(nums) or left < 0:
            return
        go(i + 1, left - nums[i], cur + (nums[i],))
        go(i + 1, left, cur)
    go(0, target, ())
    return [list(t) for t in out]


# 2. Skip duplicates at the branch  |  time O(2ⁿ), space O(n)  |  way: backtracking
# Never create the repeat in the first place.
def solve_2(nums, target):
    nums.sort()
    out = []
    def go(start, left, cur):
        if left == 0:
            out.append(cur)
            return
        for i in range(start, len(nums)):
            if nums[i] > left:
                break
            if i > start and nums[i] == nums[i - 1]:
                continue
            go(i + 1, left - nums[i], cur + [nums[i]])
    go(0, target, [])
    return out


if __name__ == "__main__":
    assert same(solve_1([2,1,2,3],5), ([[1,2,2],[2,3]]), 'sortgroups')
    assert same(solve_2([2,1,2,3],5), ([[1,2,2],[2,3]]), 'sortgroups')
    assert same(solve_1([1,1],2), ([[1,1]]), 'sortgroups')
    assert same(solve_2([1,1],2), ([[1,1]]), 'sortgroups')
    print("all approaches pass")
