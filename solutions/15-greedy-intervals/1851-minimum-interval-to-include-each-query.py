"""1851. Minimum Interval to Include Each Query  (Hard)
https://leetcode.com/problems/minimum-interval-to-include-each-query/

Pattern: Handle queries in sorted order and keep open intervals in a heap by size.
Trap:    Restore the original query order at the end.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check every interval  |  time O(n · q), space O(1)  |  way: arrays
# Direct from the definition.
def solve_1(iv, queries):
    return [min((b - a + 1 for a, b in iv if a <= q <= b), default=-1) for q in queries]


# 2. Sort + heap  |  time O((n + q) log n), space O(n + q)  |  way: heap
# Each interval enters and leaves the heap once.
def solve_2(iv, queries):
    iv.sort()
    heap, ans, i = [], {}, 0
    for q in sorted(queries):
        while i < len(iv) and iv[i][0] <= q:
            a, b = iv[i]
            heapq.heappush(heap, (b - a + 1, b))
            i += 1
        while heap and heap[0][1] < q:
            heapq.heappop(heap)
        ans[q] = heap[0][0] if heap else -1
    return [ans[q] for q in queries]


if __name__ == "__main__":
    assert same(solve_1([[1,4],[2,4],[3,6],[4,4]],[2,3,4,5]), ([3,3,1,4]), '')
    assert same(solve_2([[1,4],[2,4],[3,6],[4,4]],[2,3,4,5]), ([3,3,1,4]), '')
    assert same(solve_1([[1,2]],[5]), ([-1]), '')
    assert same(solve_2([[1,2]],[5]), ([-1]), '')
    print("all approaches pass")
