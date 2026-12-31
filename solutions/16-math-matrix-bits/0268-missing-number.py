"""268. Missing Number  (Easy)
https://leetcode.com/problems/missing-number/

Pattern: The full sum 0..n minus the actual sum is the missing one.
Trap:    n is len(nums), not max(nums).
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sum formula  |  time O(n), space O(1)  |  way: math
# n(n + 1) / 2 minus the sum.
def solve_1(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)


# 2. XOR indexes and values  |  time O(n), space O(1)  |  way: bit manipulation
# Everything cancels except the missing one; it cannot overflow.
def solve_2(nums):
    out = len(nums)
    for i, x in enumerate(nums):
        out ^= i ^ x
    return out


if __name__ == "__main__":
    assert same(solve_1([3,0,1]), (2), '')
    assert same(solve_2([3,0,1]), (2), '')
    assert same(solve_1([0]), (1), '')
    assert same(solve_2([0]), (1), '')
    print("all approaches pass")
