"""128. Longest Consecutive Sequence  (Medium)
https://leetcode.com/problems/longest-consecutive-sequence/

Pattern: Only start counting at x when x − 1 is missing.
Trap:    Without the "is this a start?" check it silently becomes O(n²).
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sort  |  time O(n log n), space O(n)  |  way: sorting
# Walk sorted unique values and count runs.
def solve_1(nums):
    best = run = 0
    prev = None
    for x in sorted(set(nums)):
        run = run + 1 if prev is not None and x == prev + 1 else 1
        best = max(best, run)
        prev = x
    return best


# 2. Hash set, count from starts  |  time O(n), space O(n)  |  way: arrays
# Every number is visited at most twice, so the nested loop is still linear.
def solve_2(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            length = 1
            while x + length in s:
                length += 1
            best = max(best, length)
    return best


if __name__ == "__main__":
    assert same(solve_1([100,4,200,1,3,2]), (4), '')
    assert same(solve_2([100,4,200,1,3,2]), (4), '')
    assert same(solve_1([]), (0), '')
    assert same(solve_2([]), (0), '')
    print("all approaches pass")
