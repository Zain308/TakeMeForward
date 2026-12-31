"""155. Min Stack  (Medium)
https://leetcode.com/problems/min-stack/

Pattern: Store the minimum at each height, so popping restores the old minimum automatically.
Trap:    A single min variable cannot be undone after a pop.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Two stacks  |  time O(1) each, space O(n)  |  way: stack
# A second stack holds the minimum so far.
class Solve1:
    def __init__(self):
        self.stack, self.mins = [], []
    def push(self, x):
        self.stack.append(x)
        self.mins.append(min(x, self.mins[-1] if self.mins else x))
    def pop(self):
        self.stack.pop()
        self.mins.pop()
    def top(self):
        return self.stack[-1]
    def getMin(self):
        return self.mins[-1]


# 2. One stack of pairs  |  time O(1) each, space O(n)  |  way: stack
# Same idea, one structure: (value, minimum so far).
class Solve2:
    def __init__(self):
        self.stack = []
    def push(self, x):
        low = min(x, self.stack[-1][1]) if self.stack else x
        self.stack.append((x, low))
    def pop(self):
        self.stack.pop()
    def top(self):
        return self.stack[-1][0]
    def getMin(self):
        return self.stack[-1][1]


if __name__ == "__main__":
    init, ops = [],[("push",-2),("push",0),("push",-3),("getMin",),("pop",),("top",),("getMin",)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,-3,None,0,-2]
    init, ops = [],[("push",-2),("push",0),("push",-3),("getMin",),("pop",),("top",),("getMin",)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,-3,None,0,-2]
    print("all approaches pass")
