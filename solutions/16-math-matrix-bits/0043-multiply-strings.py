"""43. Multiply Strings  (Medium)
https://leetcode.com/problems/multiply-strings/

Pattern: digit i × digit j lands in positions i + j and i + j + 1.
Trap:    Strip leading zeros, but keep one "0".
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. School method, row by row  |  time O(m · n), space O(m + n)  |  way: strings
# Multiply by one digit at a time and add shifted rows.
def solve_1(a, b):
    total = 0
    for i, d in enumerate(reversed(b)):
        row, place = 0, 1
        for x in reversed(a):
            row += int(x) * int(d) * place
            place *= 10
        total += row * 10 ** i
    return str(total)


# 2. Position array  |  time O(m · n), space O(m + n)  |  way: math
# No big integers at all; this is what the interviewer wants.
def solve_2(a, b):
    pos = [0] * (len(a) + len(b))
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            cur = int(a[i]) * int(b[j]) + pos[i + j + 1]
            pos[i + j + 1] = cur % 10
            pos[i + j] += cur // 10
    return "".join(map(str, pos)).lstrip("0") or "0"


if __name__ == "__main__":
    assert same(solve_1("12","34"), ("408"), '')
    assert same(solve_2("12","34"), ("408"), '')
    assert same(solve_1("0","99"), ("0"), '')
    assert same(solve_2("0","99"), ("0"), '')
    print("all approaches pass")
