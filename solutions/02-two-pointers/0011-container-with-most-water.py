"""11. Container With Most Water  (Medium)
https://leetcode.com/problems/container-with-most-water/

Pattern: The shorter wall limits the area, so only moving the shorter wall can help.
Trap:    Moving the taller wall can never improve the answer.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Try every pair of walls.
def solve_1(h):
    best = 0
    for i in range(len(h)):
        for j in range(i + 1, len(h)):
            best = max(best, (j - i) * min(h[i], h[j]))
    return best


# 2. Two pointers  |  time O(n), space O(1)  |  way: two pointers
# Start widest, drop the shorter wall each step.
def solve_2(h):
    l, r = 0, len(h) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(h[l], h[r]))
        if h[l] < h[r]:
            l += 1
        else:
            r -= 1
    return best


if __name__ == "__main__":
    assert same(solve_1([1,8,6,2,5,7]), (28), '')
    assert same(solve_2([1,8,6,2,5,7]), (28), '')
    assert same(solve_1([1,1]), (1), '')
    assert same(solve_2([1,1]), (1), '')
    print("all approaches pass")
