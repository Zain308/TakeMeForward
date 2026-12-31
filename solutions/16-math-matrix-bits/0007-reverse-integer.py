"""7. Reverse Integer  (Medium)
https://leetcode.com/problems/reverse-integer/

Pattern: Take the last digit and push it on the result.
Trap:    Return 0 outside the 32-bit range, and mind the sign.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. String reverse  |  time O(log n), space O(log n)  |  way: strings
# Flip the text and restore the sign.
def solve_1(x):
    y = int(str(abs(x))[::-1]) * (-1 if x < 0 else 1)
    return y if -2 ** 31 <= y < 2 ** 31 else 0


# 2. Digit by digit  |  time O(log n), space O(1)  |  way: math
# Pure arithmetic, no strings.
def solve_2(x):
    sign, x, out = (-1 if x < 0 else 1), abs(x), 0
    while x:
        x, d = divmod(x, 10)
        out = out * 10 + d
    out *= sign
    return out if -2 ** 31 <= out < 2 ** 31 else 0


if __name__ == "__main__":
    assert same(solve_1(-120), (-21), '')
    assert same(solve_2(-120), (-21), '')
    assert same(solve_1(1534236469), (0), '')
    assert same(solve_2(1534236469), (0), '')
    print("all approaches pass")
