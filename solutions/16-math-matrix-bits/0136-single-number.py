"""136. Single Number  (Easy)
https://leetcode.com/problems/single-number/

Pattern: x ^ x = 0, so XOR of everything leaves the single one.
Trap:    Works only when all others appear exactly twice.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Hash set  |  time O(n), space O(n)  |  way: hash set
# Add on first sight, remove on second.
def solve_1(nums):
    seen = set()
    for x in nums:
        if x in seen:
            seen.remove(x)
        else:
            seen.add(x)
    return seen.pop()


# 2. XOR  |  time O(n), space O(1)  |  way: bit manipulation
# Pairs cancel each other, order does not matter.
def solve_2(nums):
    out = 0
    for x in nums:
        out ^= x
    return out


if __name__ == "__main__":
    assert same(solve_1([4,1,2,1,2]), (4), '')
    assert same(solve_2([4,1,2,1,2]), (4), '')
    assert same(solve_1([1]), (1), '')
    assert same(solve_2([1]), (1), '')
    print("all approaches pass")
