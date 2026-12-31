"""131. Palindrome Partitioning  (Medium)
https://leetcode.com/problems/palindrome-partitioning/

Pattern: Cut off every palindrome prefix and solve the rest.
Trap:    The cut must cover the whole string at the end.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check each piece  |  time O(n · 2ⁿ), space O(n)  |  way: backtracking
# Test the prefix with a reverse.
def solve_1(s):
    out = []
    def go(i, cur):
        if i == len(s):
            out.append(cur)
        for j in range(i + 1, len(s) + 1):
            piece = s[i:j]
            if piece == piece[::-1]:
                go(j, cur + [piece])
    go(0, [])
    return out


# 2. Precompute palindromes  |  time O(n · 2ⁿ), space O(n²)  |  way: dynamic programming
# A table answers "is s[i..j] a palindrome?" in O(1).
def solve_2(s):
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            pal[i][j] = s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1])
    out = []
    def go(i, cur):
        if i == n:
            out.append(cur)
        for j in range(i, n):
            if pal[i][j]:
                go(j + 1, cur + [s[i:j + 1]])
    go(0, [])
    return out


if __name__ == "__main__":
    assert same(solve_1("aab"), ([["a","a","b"],["aa","b"]]), 'sorted')
    assert same(solve_2("aab"), ([["a","a","b"],["aa","b"]]), 'sorted')
    assert same(solve_1("a"), ([["a"]]), 'sorted')
    assert same(solve_2("a"), ([["a"]]), 'sorted')
    print("all approaches pass")
