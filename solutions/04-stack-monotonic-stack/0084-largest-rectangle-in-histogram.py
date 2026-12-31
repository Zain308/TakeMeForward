"""84. Largest Rectangle in Histogram  (Hard)
https://leetcode.com/problems/largest-rectangle-in-histogram/

Pattern: Each bar extends until a shorter bar on both sides. A rising stack finds both ends.
Trap:    Flush the stack at the end; a sentinel 0 does it for you.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Expand from every bar  |  time O(n²), space O(1)  |  way: arrays
# Take each start and track the minimum height to the right.
def solve_1(h):
    best = 0
    for i in range(len(h)):
        low = h[i]
        for j in range(i, len(h)):
            low = min(low, h[j])
            best = max(best, low * (j - i + 1))
    return best


# 2. Monotonic stack  |  time O(n), space O(n)  |  way: stack
# When a shorter bar arrives, every taller bar on the stack is finished.
def solve_2(h):
    stack, best = [], 0
    for i, x in enumerate(h + [0]):
        while stack and h[stack[-1]] >= x:
            height = h[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best


if __name__ == "__main__":
    assert same(solve_1([2,1,5,6,2,3]), (10), '')
    assert same(solve_2([2,1,5,6,2,3]), (10), '')
    assert same(solve_1([2,4]), (4), '')
    assert same(solve_2([2,4]), (4), '')
    print("all approaches pass")
