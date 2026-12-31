"""202. Happy Number  (Easy)
https://leetcode.com/problems/happy-number/

Pattern: Numbers either reach 1 or loop, so this is cycle detection.
Trap:    Remember what you have seen, or you loop forever.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Set of seen numbers  |  time O(log n), space O(log n)  |  way: hash set
# Stop on a repeat.
def solve_1(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1


# 2. Fast and slow  |  time O(log n), space O(1)  |  way: two pointers
# The linked-list cycle trick without a list.
def solve_2(n):
    def step(x):
        total = 0
        while x:
            x, d = divmod(x, 10)
            total += d * d
        return total
    slow, fast = n, step(n)
    while fast != 1 and slow != fast:
        slow = step(slow)
        fast = step(step(fast))
    return fast == 1


if __name__ == "__main__":
    assert same(solve_1(19), (True), '')
    assert same(solve_2(19), (True), '')
    assert same(solve_1(2), (False), '')
    assert same(solve_2(2), (False), '')
    print("all approaches pass")
