"""5. Longest Palindromic Substring  (Medium)
https://leetcode.com/problems/longest-palindromic-substring/

Pattern: Every palindrome grows from a centre: a letter or a gap.
Trap:    There are 2n − 1 centres; do not forget even lengths.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DP table  |  time O(n²), space O(n²)  |  way: dynamic programming
# s[i..j] is a palindrome if the ends match and the inside is one.
def solve_1(s):
    n, best = len(s), s[:1]
    pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):
                pal[i][j] = True
                if j - i + 1 > len(best):
                    best = s[i:j + 1]
    return best


# 2. Expand around the centre  |  time O(n²), space O(1)  |  way: two pointers
# Same time without the table.
def solve_2(s):
    best = ""
    for i in range(len(s)):
        for l, r in ((i, i), (i, i + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l, r = l - 1, r + 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best


if __name__ == "__main__":
    assert same(solve_1("cbbd"), ("bb"), '')
    assert same(solve_2("cbbd"), ("bb"), '')
    assert same(solve_1("racecars"), ("racecar"), '')
    assert same(solve_2("racecars"), ("racecar"), '')
    print("all approaches pass")
