"""76. Minimum Window Substring  (Hard)
https://leetcode.com/problems/minimum-window-substring/

Pattern: Expand until the window has everything, then shrink while it still does.
Trap:    Track how many letters are still missing so validity is an O(1) check.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Compare counters  |  time O(52 · n), space O(52)  |  way: sliding window
# Check all needed letters each time.
def solve_1(s, t):
    need, have = Counter(t), Counter()
    l, best = 0, ""
    for r, ch in enumerate(s):
        have[ch] += 1
        while all(have[c] >= need[c] for c in need):
            if not best or r - l + 1 < len(best):
                best = s[l:r + 1]
            have[s[l]] -= 1
            l += 1
    return best


# 2. One "missing" counter  |  time O(n), space O(52)  |  way: sliding window
# A single number says whether the window is complete.
def solve_2(s, t):
    need = Counter(t)
    missing = len(t)
    l, best = 0, (inf, 0, 0)
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            best = min(best, (r - l + 1, l, r + 1))
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    return s[best[1]:best[2]]


if __name__ == "__main__":
    assert same(solve_1("ADOBECBANC","ABC"), ("CBA"), '')
    assert same(solve_2("ADOBECBANC","ABC"), ("CBA"), '')
    assert same(solve_1("ADOBECODEBANC","ABC"), ("BANC"), '')
    assert same(solve_2("ADOBECODEBANC","ABC"), ("BANC"), '')
    assert same(solve_1("a","aa"), (""), '')
    assert same(solve_2("a","aa"), (""), '')
    print("all approaches pass")
