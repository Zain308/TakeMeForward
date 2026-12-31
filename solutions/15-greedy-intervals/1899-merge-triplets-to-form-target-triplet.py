"""1899. Merge Triplets to Form Target Triplet  (Medium)
https://leetcode.com/problems/merge-triplets-to-form-target-triplet/

Pattern: Ignore any triplet with a value above the target; the rest can all be merged.
Trap:    You need each target value from a usable triplet.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Merge all usable  |  time O(n), space O(1)  |  way: greedy
# Merging usable triplets never hurts, so merge them all.
def solve_1(triplets, target):
    a = b = c = 0
    for x, y, z in triplets:
        if x <= target[0] and y <= target[1] and z <= target[2]:
            a, b, c = max(a, x), max(b, y), max(c, z)
    return [a, b, c] == target


# 2. Matched positions set  |  time O(n), space O(1)  |  way: greedy
# Collect which positions are matched and stop early.
def solve_2(triplets, target):
    good = set()
    for t in triplets:
        if any(v > w for v, w in zip(t, target)):
            continue
        good |= {i for i in range(3) if t[i] == target[i]}
        if len(good) == 3:
            return True
    return False


if __name__ == "__main__":
    assert same(solve_1([[2,5,3],[1,8,4],[1,7,5]],[2,7,5]), (True), '')
    assert same(solve_2([[2,5,3],[1,8,4],[1,7,5]],[2,7,5]), (True), '')
    assert same(solve_1([[3,4,5],[4,5,6]],[3,2,5]), (False), '')
    assert same(solve_2([[3,4,5],[4,5,6]],[3,2,5]), (False), '')
    print("all approaches pass")
