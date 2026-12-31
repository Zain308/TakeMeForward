"""567. Permutation in String  (Medium)
https://leetcode.com/problems/permutation-in-string/

Pattern: A permutation has the same letter counts, so slide a window of len(s1).
Trap:    Compare counts, never generate permutations.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Compare counts each step  |  time O(26 · n), space O(26)  |  way: sliding window
# Add the new letter, drop the old one, compare.
def solve_1(s1, s2):
    k = len(s1)
    need, have = Counter(s1), Counter()
    for r, ch in enumerate(s2):
        have[ch] += 1
        if r >= k:
            out = s2[r - k]
            have[out] -= 1
            if have[out] == 0:
                del have[out]
        if have == need:
            return True
    return False


# 2. Shrink on excess  |  time O(n), space O(26)  |  way: sliding window
# Spend from a budget; when a letter goes negative, shrink until it is fixed.
def solve_2(s1, s2):
    budget = Counter(s1)
    l = 0
    for r, ch in enumerate(s2):
        budget[ch] -= 1
        while budget[ch] < 0:
            budget[s2[l]] += 1
            l += 1
        if r - l + 1 == len(s1):
            return True
    return False


if __name__ == "__main__":
    assert same(solve_1("ab","eidba"), (True), '')
    assert same(solve_2("ab","eidba"), (True), '')
    assert same(solve_1("ab","eidboaoo"), (False), '')
    assert same(solve_2("ab","eidboaoo"), (False), '')
    print("all approaches pass")
