"""139. Word Break  (Medium)
https://leetcode.com/problems/word-break/

Pattern: Position i is reachable if some word ends there and starts at a reachable position.
Trap:    Greedy longest-word-first fails.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(n · words · L), space O(n)  |  way: dynamic programming
# Can the rest from i be split?
def solve_1(s, words):
    @cache
    def ok(i):
        return i == len(s) or any(s.startswith(w, i) and ok(i + len(w)) for w in words)
    return ok(0)


# 2. Bottom-up DP  |  time O(n · L²), space O(n)  |  way: dynamic programming
# Only look back as far as the longest word.
def solve_2(s, words):
    words, longest = set(words), max(map(len, words))
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(max(0, i - longest), i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[-1]


if __name__ == "__main__":
    assert same(solve_1("applepen",["apple","pen"]), (True), '')
    assert same(solve_2("applepen",["apple","pen"]), (True), '')
    assert same(solve_1("catsandog",["cats","dog","sand","and","cat"]), (False), '')
    assert same(solve_2("catsandog",["cats","dog","sand","and","cat"]), (False), '')
    print("all approaches pass")
