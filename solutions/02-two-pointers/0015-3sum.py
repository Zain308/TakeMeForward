"""15. 3Sum  (Medium)
https://leetcode.com/problems/3sum/

Pattern: Sort, fix one number, then run two-sum with two pointers on the rest.
Trap:    Skip duplicates at all three positions.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Fix one + hash set  |  time O(n²), space O(n)  |  way: arrays
# Two-sum with a set inside a loop, and a set of results to remove repeats.
def solve_1(nums):
    nums.sort()
    out = set()
    for i in range(len(nums)):
        seen = set()
        for j in range(i + 1, len(nums)):
            need = -nums[i] - nums[j]
            if need in seen:
                out.add((nums[i], need, nums[j]))
            seen.add(nums[j])
    return [list(t) for t in out]


# 2. Sort + two pointers  |  time O(n²), space O(1) extra  |  way: two pointers
# Same time, but no sets: sorted order makes skipping duplicates easy.
def solve_2(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if nums[i] > 0:
            break
        if i and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return out


if __name__ == "__main__":
    assert same(solve_1([-1,0,1,2,-1]), ([[-1,-1,2],[-1,0,1]]), 'sortgroups')
    assert same(solve_2([-1,0,1,2,-1]), ([[-1,-1,2],[-1,0,1]]), 'sortgroups')
    assert same(solve_1([0,0,0,0]), ([[0,0,0]]), 'sortgroups')
    assert same(solve_2([0,0,0,0]), ([[0,0,0]]), 'sortgroups')
    print("all approaches pass")
