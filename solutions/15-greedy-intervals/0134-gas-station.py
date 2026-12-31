"""134. Gas Station  (Medium)
https://leetcode.com/problems/gas-station/

Pattern: If the total gas is enough, a solution exists; restart after every failure.
Trap:    If you fail at i, no station between start and i works either.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Try every start  |  time O(n²), space O(1)  |  way: arrays
# Simulate the whole trip.
def solve_1(gas, cost):
    n = len(gas)
    for s in range(n):
        tank = 0
        for k in range(n):
            i = (s + k) % n
            tank += gas[i] - cost[i]
            if tank < 0:
                break
        else:
            return s
    return -1


# 2. Greedy  |  time O(n), space O(1)  |  way: greedy
# One pass, because failed starts eliminate whole ranges.
def solve_2(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank, start = 0, i + 1
    return start


if __name__ == "__main__":
    assert same(solve_1([1,2,3,4,5],[3,4,5,1,2]), (3), '')
    assert same(solve_2([1,2,3,4,5],[3,4,5,1,2]), (3), '')
    assert same(solve_1([2],[3]), (-1), '')
    assert same(solve_2([2],[3]), (-1), '')
    print("all approaches pass")
