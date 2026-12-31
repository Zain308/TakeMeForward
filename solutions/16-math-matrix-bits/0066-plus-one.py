"""66. Plus One  (Easy)
https://leetcode.com/problems/plus-one/

Pattern: A 9 becomes 0 and carries; anything else ends the work.
Trap:    All nines need one extra digit.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Through an integer  |  time O(n), space O(n)  |  way: math
# Fine in Python, overflows elsewhere.
def solve_1(digits):
    n = int("".join(map(str, digits))) + 1
    return [int(d) for d in str(n)]


# 2. Carry from the right  |  time O(n), space O(1)  |  way: arrays
# Usually stops after one step.
def solve_2(digits):
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits


if __name__ == "__main__":
    assert same(solve_1([1,2,9]), ([1,3,0]), '')
    assert same(solve_2([1,2,9]), ([1,3,0]), '')
    assert same(solve_1([9,9]), ([1,0,0]), '')
    assert same(solve_2([9,9]), ([1,0,0]), '')
    print("all approaches pass")
