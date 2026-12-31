"""338. Counting Bits  (Easy)
https://leetcode.com/problems/counting-bits/

Pattern: bits(i) = bits(i without its last bit) + the last bit.
Trap:    i >> 1 is always smaller, so it is already solved.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Count each number  |  time O(n log n), space O(1) extra  |  way: bit manipulation
# Reuse number of 1 bits.
def solve_1(n):
    out = []
    for i in range(n + 1):
        c, x = 0, i
        while x:
            x &= x - 1
            c += 1
        out.append(c)
    return out


# 2. Reuse earlier answers  |  time O(n), space O(1) extra  |  way: dynamic programming
# dp[i] = dp[i >> 1] + (i & 1).
def solve_2(n):
    dp = [0] * (n + 1)
    for i in range(1, n + 1):
        dp[i] = dp[i >> 1] + (i & 1)
    return dp


if __name__ == "__main__":
    assert same(solve_1(5), ([0,1,1,2,1,2]), '')
    assert same(solve_2(5), ([0,1,1,2,1,2]), '')
    assert same(solve_1(0), ([0]), '')
    assert same(solve_2(0), ([0]), '')
    print("all approaches pass")
