"""973. K Closest Points to Origin  (Medium)
https://leetcode.com/problems/k-closest-points-to-origin/

Pattern: Compare x² + y²; the square root changes nothing.
Trap:    Use a max-heap of size k to drop the farthest.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sort by distance  |  time O(n log n), space O(n)  |  way: sorting
# Short and usually good enough.
def solve_1(points, k):
    return sorted(points, key=lambda p: p[0] ** 2 + p[1] ** 2)[:k]


# 2. Heap of size k  |  time O(n log k), space O(k)  |  way: heap
# Better when k is small or points stream in.
def solve_2(points, k):
    h = []
    for x, y in points:
        heapq.heappush(h, (-(x * x + y * y), x, y))
        if len(h) > k:
            heapq.heappop(h)
    return [[x, y] for _, x, y in h]


if __name__ == "__main__":
    assert same(solve_1([[1,3],[-2,2],[5,5]],1), ([[-2,2]]), 'sorted')
    assert same(solve_2([[1,3],[-2,2],[5,5]],1), ([[-2,2]]), 'sorted')
    assert same(solve_1([[3,3],[5,-1],[-2,4]],2), ([[-2,4],[3,3]]), 'sorted')
    assert same(solve_2([[3,3],[5,-1],[-2,4]],2), ([[-2,4],[3,3]]), 'sorted')
    print("all approaches pass")
