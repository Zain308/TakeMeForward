"""875. Koko Eating Bananas  (Medium)
https://leetcode.com/problems/koko-eating-bananas/

Pattern: Binary search the answer: if speed k works, every faster speed works too.
Trap:    Hours per pile round up: (p + k − 1) // k.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Try every speed  |  time O(n · max), space O(1)  |  way: arrays
# Test 1, 2, 3 … until one works.
def solve_1(piles, h):
    k = 1
    while sum((p + k - 1) // k for p in piles) > h:
        k += 1
    return k


# 2. Binary search the speed  |  time O(n log max), space O(1)  |  way: binary search
# The answers look like no no no yes yes; find the first yes.
def solve_2(piles, h):
    l, r = 1, max(piles)
    while l < r:
        k = (l + r) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            r = k
        else:
            l = k + 1
    return l


if __name__ == "__main__":
    assert same(solve_1([3,6,7,11],8), (4), '')
    assert same(solve_2([3,6,7,11],8), (4), '')
    assert same(solve_1([5],1), (5), '')
    assert same(solve_2([5],1), (5), '')
    print("all approaches pass")
