"""287. Find the Duplicate Number  (Medium)
https://leetcode.com/problems/find-the-duplicate-number/

Pattern: Treat nums[i] as "next node": the duplicate is where a cycle begins.
Trap:    You may not modify the array or use extra space in the optimal version.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Hash set  |  time O(n), space O(n)  |  way: arrays
# Remember what you saw.
def solve_1(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return x
        seen.add(x)


# 2. Floyd's cycle detection  |  time O(n), space O(1)  |  way: two pointers
# Slow and fast meet inside the cycle; a second walk from the start meets at its entrance.
def solve_2(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    start = 0
    while start != slow:
        start = nums[start]
        slow = nums[slow]
    return slow


if __name__ == "__main__":
    assert same(solve_1([1,3,4,2,2]), (2), '')
    assert same(solve_2([1,3,4,2,2]), (2), '')
    assert same(solve_1([3,1,3,4,2]), (3), '')
    assert same(solve_2([3,1,3,4,2]), (3), '')
    print("all approaches pass")
