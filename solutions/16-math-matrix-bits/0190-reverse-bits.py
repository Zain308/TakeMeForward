"""190. Reverse Bits  (Easy)
https://leetcode.com/problems/reverse-bits/

Pattern: Take the last bit of n, push it onto the result, 32 times.
Trap:    Always do all 32 steps, even when n is 0.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Text reverse  |  time O(32), space O(32)  |  way: strings
# Pad to 32 digits and flip.
def solve_1(n):
    return int(format(n, "032b")[::-1], 2)


# 2. Shift and build  |  time O(32), space O(1)  |  way: bit manipulation
# Pure bit operations.
def solve_2(n):
    out = 0
    for _ in range(32):
        out = (out << 1) | (n & 1)
        n >>= 1
    return out


if __name__ == "__main__":
    assert same(solve_1(43261596), (964176192), '')
    assert same(solve_2(43261596), (964176192), '')
    assert same(solve_1(0), (0), '')
    assert same(solve_2(0), (0), '')
    print("all approaches pass")
