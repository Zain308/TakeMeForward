"""371. Sum of Two Integers  (Medium)
https://leetcode.com/problems/sum-of-two-integers/

Pattern: XOR adds without carry; AND shifted left is the carry.
Trap:    Python integers are endless, so mask to 32 bits.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Bit by bit adder  |  time O(32), space O(1)  |  way: bit manipulation
# The full adder from digital logic.
def solve_1(a, b):
    out = carry = 0
    for i in range(32):
        x, y = (a >> i) & 1, (b >> i) & 1
        out |= (x ^ y ^ carry) << i
        carry = (x & y) | (carry & (x ^ y))
    return out if out < 2 ** 31 else out - 2 ** 32


# 2. XOR and carry  |  time O(32), space O(1)  |  way: bit manipulation
# Repeat until no carry is left; usually only a few rounds.
def solve_2(a, b):
    mask = 0xFFFFFFFF
    a, b = a & mask, b & mask
    while b:
        a, b = a ^ b, ((a & b) << 1) & mask
    return a if a < 2 ** 31 else ~(a ^ mask)


if __name__ == "__main__":
    assert same(solve_1(2,3), (5), '')
    assert same(solve_2(2,3), (5), '')
    assert same(solve_1(-2,1), (-1), '')
    assert same(solve_2(-2,1), (-1), '')
    print("all approaches pass")
