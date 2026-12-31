"""49. Group Anagrams  (Medium)
https://leetcode.com/problems/group-anagrams/

Pattern: Give every word a key that is identical for all its anagrams, then bucket by key.
Trap:    Lists cannot be dictionary keys; use a tuple or string.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sorted word as key  |  time O(n · k log k), space O(n · k)  |  way: arrays
# "eat", "tea" and "ate" all sort to "aet".
def solve_1(strs):
    groups = defaultdict(list)
    for w in strs:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())


# 2. Letter count as key  |  time O(n · k), space O(n · k)  |  way: arrays
# A 26-slot count replaces the sort, removing the log factor.
def solve_2(strs):
    groups = defaultdict(list)
    for w in strs:
        count = [0] * 26
        for ch in w:
            count[ord(ch) - 97] += 1
        groups[tuple(count)].append(w)
    return list(groups.values())


if __name__ == "__main__":
    assert same(solve_1(["eat","tea","tan","ate"]), ([["ate","eat","tea"],["tan"]]), 'sortgroups')
    assert same(solve_2(["eat","tea","tan","ate"]), ([["ate","eat","tea"],["tan"]]), 'sortgroups')
    assert same(solve_1([""]), ([[""]]), 'sortgroups')
    assert same(solve_2([""]), ([[""]]), 'sortgroups')
    print("all approaches pass")
