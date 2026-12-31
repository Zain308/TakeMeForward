"""39. Combination Sum  (Medium)
https://leetcode.com/problems/combination-sum/

Pattern: You may reuse a number, so stay on the same index after taking it.
Trap:    Never go back to earlier indexes, or you get the same set in other orders.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Take or skip  |  time O(2^(t/min)), space O(t/min)  |  way: backtracking
# At each index: use it again, or move on.
def solve_1(nums, target):
    out, cur = [], []
    def go(i, left):
        if left == 0:
            out.append(cur[:])
            return
        if i == len(nums) or left < 0:
            return
        cur.append(nums[i])
        go(i, left - nums[i])
        cur.pop()
        go(i + 1, left)
    go(0, target)
    return out


# 2. Sort and prune  |  time O(2^(t/min)), space O(t/min)  |  way: backtracking
# Sorted input lets the loop stop at the first number that is too big.
def solve_2(nums, target):
    nums.sort()
    out = []
    def go(start, left, cur):
        if left == 0:
            out.append(cur)
        for i in range(start, len(nums)):
            if nums[i] > left:
                break
            go(i, left - nums[i], cur + [nums[i]])
    go(0, target, [])
    return out


if __name__ == "__main__":
    assert same(solve_1([2,3,5],5), ([[2,3],[5]]), 'sortgroups')
    assert same(solve_2([2,3,5],5), ([[2,3],[5]]), 'sortgroups')
    assert same(solve_1([2],1), ([]), 'sortgroups')
    assert same(solve_2([2],1), ([]), 'sortgroups')
    print("all approaches pass")
