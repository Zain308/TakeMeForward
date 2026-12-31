"""424. Longest Repeating Character Replacement  (Medium)
https://leetcode.com/problems/longest-repeating-character-replacement/

Pattern: A window is valid when length − (count of most common letter) ≤ k.
Trap:    maxf never needs to decrease; only a bigger maxf can improve the answer.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recount every window  |  time O(26 · n), space O(26)  |  way: sliding window
# Take max(count) each step.
def solve_1(s, k):
    count, l, best = Counter(), 0, 0
    for r, ch in enumerate(s):
        count[ch] += 1
        while (r - l + 1) - max(count.values()) > k:
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best


# 2. Keep the best frequency  |  time O(n), space O(26)  |  way: sliding window
# Keep the highest frequency ever seen, dropping the 26-letter scan.
def solve_2(s, k):
    count, l, maxf = {}, 0, 0
    for r, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        maxf = max(maxf, count[ch])
        if (r - l + 1) - maxf > k:
            count[s[l]] -= 1
            l += 1
    return len(s) - l


if __name__ == "__main__":
    assert same(solve_1("AABAB",1), (4), '')
    assert same(solve_2("AABAB",1), (4), '')
    assert same(solve_1("ABAB",2), (4), '')
    assert same(solve_2("ABAB",2), (4), '')
    print("all approaches pass")
