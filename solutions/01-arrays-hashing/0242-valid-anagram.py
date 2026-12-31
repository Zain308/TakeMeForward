"""242. Valid Anagram  (Easy)
https://leetcode.com/problems/valid-anagram/

Pattern: Two strings are anagrams when their letter counts match.
Trap:    Forgetting the length check first.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sort both  |  time O(n log n), space O(n)  |  way: sorting
# Same letters sorted give the same string.
def solve_1(s, t):
    return sorted(s) == sorted(t)


# 2. Count letters  |  time O(n), space O(1)  |  way: arrays
# Count up for s, down for t. At most 26 keys, so memory is constant.
def solve_2(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for a, b in zip(s, t):
        count[a] = count.get(a, 0) + 1
        count[b] = count.get(b, 0) - 1
    return all(v == 0 for v in count.values())


if __name__ == "__main__":
    assert same(solve_1("cat","act"), (True), '')
    assert same(solve_2("cat","act"), (True), '')
    assert same(solve_1("rat","car"), (False), '')
    assert same(solve_2("rat","car"), (False), '')
    assert same(solve_1("a","ab"), (False), '')
    assert same(solve_2("a","ab"), (False), '')
    print("all approaches pass")
