"""50. Pow(x, n)  (Medium)
https://leetcode.com/problems/powx-n/

Pattern: x¹⁰ = (x⁵)². Halve the exponent each step.
Trap:    Negative n: use 1/x and −n.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Multiply n times  |  time O(n), space O(1)  |  way: math
# Too slow when n is two billion.
def solve_1(x, n):
    if n < 0:
        x, n = 1 / x, -n
    out = 1
    for _ in range(n):
        out *= x
    return out


# 2. Fast power  |  time O(log n), space O(1)  |  way: recursion
# Square the base; multiply in when the current bit is 1.
def solve_2(x, n):
    if n < 0:
        x, n = 1 / x, -n
    out = 1
    while n:
        if n % 2:
            out *= x
        x *= x
        n //= 2
    return out


if __name__ == "__main__":
    assert same(solve_1(2,10), (1024), '')
    assert same(solve_2(2,10), (1024), '')
    assert same(solve_1(2,-2), (0.25), '')
    assert same(solve_2(2,-2), (0.25), '')
    print("all approaches pass")
