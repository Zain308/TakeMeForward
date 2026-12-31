"""1046. Last Stone Weight  (Easy)
https://leetcode.com/problems/last-stone-weight/

Pattern: You repeatedly need the two largest: use a max-heap.
Trap:    Python has only min-heaps, so store negatives.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sort every round  |  time O(n² log n), space O(1)  |  way: sorting
# Simple simulation.
def solve_1(stones):
    while len(stones) > 1:
        stones.sort()
        a, b = stones.pop(), stones.pop()
        if a != b:
            stones.append(a - b)
    return stones[0] if stones else 0


# 2. Max-heap  |  time O(n log n), space O(n)  |  way: heap
# Each round costs only log n.
def solve_2(stones):
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        a, b = -heapq.heappop(h), -heapq.heappop(h)
        if a != b:
            heapq.heappush(h, -(a - b))
    return -h[0] if h else 0


if __name__ == "__main__":
    assert same(solve_1([2,7,4,1,8,1]), (1), '')
    assert same(solve_2([2,7,4,1,8,1]), (1), '')
    assert same(solve_1([2,2]), (0), '')
    assert same(solve_2([2,2]), (0), '')
    print("all approaches pass")
