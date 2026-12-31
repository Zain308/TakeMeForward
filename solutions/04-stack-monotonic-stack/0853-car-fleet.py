"""853. Car Fleet  (Medium)
https://leetcode.com/problems/car-fleet/

Pattern: Sort by position from the front; a car that would arrive sooner than the fleet ahead joins it.
Trap:    Compare arrival times, not speeds.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Stack of arrival times  |  time O(n log n), space O(n)  |  way: stack
# Pop a car that catches the one ahead.
def solve_1(target, position, speed):
    stack = []
    for p, s in sorted(zip(position, speed), reverse=True):
        stack.append((target - p) / s)
        if len(stack) >= 2 and stack[-1] <= stack[-2]:
            stack.pop()
    return len(stack)


# 2. Only the slowest time  |  time O(n log n), space O(1) extra  |  way: greedy
# Only the last fleet's time matters, so the stack becomes one variable.
def solve_2(target, position, speed):
    fleets, slowest = 0, 0
    for p, s in sorted(zip(position, speed), reverse=True):
        time = (target - p) / s
        if time > slowest:
            fleets += 1
            slowest = time
    return fleets


if __name__ == "__main__":
    assert same(solve_1(12,[10,8,0,5,3],[2,4,1,1,3]), (3), '')
    assert same(solve_2(12,[10,8,0,5,3],[2,4,1,1,3]), (3), '')
    assert same(solve_1(10,[3],[3]), (1), '')
    assert same(solve_2(10,[3],[3]), (1), '')
    print("all approaches pass")
