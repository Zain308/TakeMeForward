"""42. Trapping Rain Water  (Hard)
https://leetcode.com/problems/trapping-rain-water/

Pattern: Water above i = min(highest left, highest right) − height[i].
Trap:    Move the side with the smaller maximum; that side's water is already decided.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Prefix and suffix maximums  |  time O(n), space O(n)  |  way: arrays
# Precompute both maximums for every bar.
def solve_1(h):
    n = len(h)
    left, right = h[:], h[:]
    for i in range(1, n):
        left[i] = max(left[i - 1], h[i])
    for i in range(n - 2, -1, -1):
        right[i] = max(right[i + 1], h[i])
    return sum(min(left[i], right[i]) - h[i] for i in range(n))


# 2. Two pointers  |  time O(n), space O(1)  |  way: two pointers
# You only need the running maximum on each side, not whole arrays.
def solve_2(h):
    l, r = 0, len(h) - 1
    lmax = rmax = water = 0
    while l < r:
        lmax, rmax = max(lmax, h[l]), max(rmax, h[r])
        if lmax < rmax:
            water += lmax - h[l]
            l += 1
        else:
            water += rmax - h[r]
            r -= 1
    return water


# 3. Monotonic stack  |  time O(n), space O(n)  |  way: stack
# Fill water layer by layer whenever a taller bar closes a pit.
def solve_3(h):
    stack, water = [], 0
    for i, x in enumerate(h):
        while stack and h[stack[-1]] < x:
            floor = h[stack.pop()]
            if not stack:
                break
            width = i - stack[-1] - 1
            water += width * (min(h[stack[-1]], x) - floor)
        stack.append(i)
    return water


if __name__ == "__main__":
    assert same(solve_1([3,0,2,0,4]), (7), '')
    assert same(solve_2([3,0,2,0,4]), (7), '')
    assert same(solve_3([3,0,2,0,4]), (7), '')
    assert same(solve_1([4,2,0,3,2,5]), (9), '')
    assert same(solve_2([4,2,0,3,2,5]), (9), '')
    assert same(solve_3([4,2,0,3,2,5]), (9), '')
    print("all approaches pass")
