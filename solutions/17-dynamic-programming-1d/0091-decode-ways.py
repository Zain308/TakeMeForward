"""91. Decode Ways  (Medium)
https://leetcode.com/problems/decode-ways/

Pattern: One digit (1–9) or two digits (10–26): add the ways of both.
Trap:    A 0 can never stand alone.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(n), space O(n)  |  way: dynamic programming
# Ways to decode from position i.
def solve_1(s):
    @cache
    def ways(i):
        if i == len(s):
            return 1
        if s[i] == "0":
            return 0
        total = ways(i + 1)
        if i + 1 < len(s) and int(s[i:i + 2]) <= 26:
            total += ways(i + 2)
        return total
    return ways(0)


# 2. Two variables  |  time O(n), space O(1)  |  way: dynamic programming
# Go left to right keeping the last two answers.
def solve_2(s):
    prev, cur = 1, int(s[0] != "0")
    for i in range(1, len(s)):
        new = cur if s[i] != "0" else 0
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            new += prev
        prev, cur = cur, new
    return cur


if __name__ == "__main__":
    assert same(solve_1("226"), (3), '')
    assert same(solve_2("226"), (3), '')
    assert same(solve_1("06"), (0), '')
    assert same(solve_2("06"), (0), '')
    assert same(solve_1("10"), (1), '')
    assert same(solve_2("10"), (1), '')
    print("all approaches pass")
