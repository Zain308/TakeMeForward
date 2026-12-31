"""347. Top K Frequent Elements  (Medium)
https://leetcode.com/problems/top-k-frequent-elements/

Pattern: Count, then find the k largest counts without fully sorting.
Trap:    Bucket index is the count, and counts go up to n, so you need n + 1 buckets.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Count + sort  |  time O(n log n), space O(n)  |  way: arrays
# Sort the distinct values by count.
def solve_1(nums, k):
    count = Counter(nums)
    return sorted(count, key=lambda x: -count[x])[:k]


# 2. Bucket sort  |  time O(n), space O(n)  |  way: arrays
# A count can never exceed n, so index buckets by count and read from the top.
def solve_2(nums, k):
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in count.items():
        buckets[c].append(x)
    out = []
    for c in range(len(buckets) - 1, 0, -1):
        out.extend(buckets[c])
        if len(out) >= k:
            return out[:k]


# 3. Heap of size k  |  time O(n log k), space O(n)  |  way: heap
# Keep only the best k. Best when k is tiny and data is streaming.
def solve_3(nums, k):
    count = Counter(nums)
    heap = []
    for x, c in count.items():
        heapq.heappush(heap, (c, x))
        if len(heap) > k:
            heapq.heappop(heap)
    return [x for c, x in heap]


if __name__ == "__main__":
    assert same(solve_1([1,1,1,2,2,3],2), ([1,2]), 'sorted')
    assert same(solve_2([1,1,1,2,2,3],2), ([1,2]), 'sorted')
    assert same(solve_3([1,1,1,2,2,3],2), ([1,2]), 'sorted')
    assert same(solve_1([4],1), ([4]), 'sorted')
    assert same(solve_2([4],1), ([4]), 'sorted')
    assert same(solve_3([4],1), ([4]), 'sorted')
    print("all approaches pass")
