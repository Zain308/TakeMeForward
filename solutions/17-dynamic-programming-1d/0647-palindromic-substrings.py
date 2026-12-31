"""647. Palindromic Substrings  (Medium)
https://leetcode.com/problems/palindromic-substrings/

Pattern: Count one for every successful expansion.
Trap:    Odd and even centres again.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DP table  |  time O(n²), space O(n²)  |  way: dynamic programming
# Count the true cells.
def solve_1(s):
    n, count = len(s), 0
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):
                pal[i][j] = True
                count += 1
    return count


# 2. Expand around the centre  |  time O(n²), space O(1)  |  way: two pointers
# No table needed.
def solve_2(s):
    count = 0
    for c in range(2 * len(s) - 1):
        l, r = c // 2, (c + 1) // 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            count += 1
            l, r = l - 1, r + 1
    return count


if __name__ == "__main__":
    assert same(solve_1("aaa"), (6), '')
    assert same(solve_2("aaa"), (6), '')
    assert same(solve_1("abc"), (3), '')
    assert same(solve_2("abc"), (3), '')
    print("all approaches pass")
