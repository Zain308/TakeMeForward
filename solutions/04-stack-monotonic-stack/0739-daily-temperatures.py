"""739. Daily Temperatures  (Medium)
https://leetcode.com/problems/daily-temperatures/

Pattern: Keep a stack of days still waiting for a warmer day.
Trap:    Store indexes, because the answer is a distance.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Look ahead from every day.
def solve_1(t):
    out = [0] * len(t)
    for i in range(len(t)):
        for j in range(i + 1, len(t)):
            if t[j] > t[i]:
                out[i] = j - i
                break
    return out


# 2. Monotonic stack  |  time O(n), space O(n)  |  way: stack
# Each day is pushed once and popped once, when its answer arrives.
def solve_2(t):
    out, stack = [0] * len(t), []
    for i, x in enumerate(t):
        while stack and t[stack[-1]] < x:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out


if __name__ == "__main__":
    assert same(solve_1([73,74,75,71,69,72,76]), ([1,1,4,2,1,1,0]), '')
    assert same(solve_2([73,74,75,71,69,72,76]), ([1,1,4,2,1,1,0]), '')
    assert same(solve_1([30,20]), ([0,0]), '')
    assert same(solve_2([30,20]), ([0,0]), '')
    print("all approaches pass")
