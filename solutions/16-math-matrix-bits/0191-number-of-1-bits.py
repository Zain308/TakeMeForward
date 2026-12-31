"""191. Number of 1 Bits  (Easy)
https://leetcode.com/problems/number-of-1-bits/

Pattern: n & (n − 1) removes the lowest 1.
Trap:    Loop once per 1-bit, not once per bit.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check each bit  |  time O(32), space O(1)  |  way: bit manipulation
# Look at the last bit and shift.
def solve_1(n):
    count = 0
    while n:
        count += n & 1
        n >>= 1
    return count


# 2. Drop the lowest 1  |  time O(number of 1s), space O(1)  |  way: bit manipulation
# Skips all the zeros.
def solve_2(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count


if __name__ == "__main__":
    assert same(solve_1(11), (3), '')
    assert same(solve_2(11), (3), '')
    assert same(solve_1(128), (1), '')
    assert same(solve_2(128), (1), '')
    print("all approaches pass")
