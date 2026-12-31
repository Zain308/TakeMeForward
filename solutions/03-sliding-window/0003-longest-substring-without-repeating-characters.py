"""3. Longest Substring Without Repeating Characters  (Medium)
https://leetcode.com/problems/longest-substring-without-repeating-characters/

Pattern: Grow right; when a letter repeats, move left past its previous position.
Trap:    left must never move backwards, hence the max().
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Window with a set  |  time O(n), space O(k)  |  way: sliding window
# Shrink from the left until the repeat is gone.
def solve_1(s):
    window, l, best = set(), 0, 0
    for r, ch in enumerate(s):
        while ch in window:
            window.remove(s[l])
            l += 1
        window.add(ch)
        best = max(best, r - l + 1)
    return best


# 2. Jump with last index  |  time O(n), space O(k)  |  way: sliding window
# Store the last index of each letter and jump left directly instead of stepping.
def solve_2(s):
    last, l, best = {}, 0, 0
    for r, ch in enumerate(s):
        if ch in last:
            l = max(l, last[ch] + 1)
        last[ch] = r
        best = max(best, r - l + 1)
    return best


if __name__ == "__main__":
    assert same(solve_1("abcab"), (3), '')
    assert same(solve_2("abcab"), (3), '')
    assert same(solve_1("abba"), (2), '')
    assert same(solve_2("abba"), (2), '')
    assert same(solve_1(""), (0), '')
    assert same(solve_2(""), (0), '')
    print("all approaches pass")
