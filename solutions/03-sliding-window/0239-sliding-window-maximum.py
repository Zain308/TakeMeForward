"""239. Sliding Window Maximum  (Hard)
https://leetcode.com/problems/sliding-window-maximum/

Pattern: Keep a deque of useful indexes with decreasing values; the front is the maximum.
Trap:    Store indexes, not values, so you know when the front expires.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Heap with lazy deletion  |  time O(n log n), space O(n)  |  way: heap
# Pop the top only when it has left the window.
def solve_1(nums, k):
    heap, out = [], []
    for i, x in enumerate(nums):
        heapq.heappush(heap, (-x, i))
        if i >= k - 1:
            while heap[0][1] <= i - k:
                heapq.heappop(heap)
            out.append(-heap[0][0])
    return out


# 2. Monotonic deque  |  time O(n), space O(k)  |  way: sliding window
# A smaller older value can never be the maximum again, so throw it away.
def solve_2(nums, k):
    q, out = deque(), []
    for i, x in enumerate(nums):
        while q and nums[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] == i - k:
            q.popleft()
        if i >= k - 1:
            out.append(nums[q[0]])
    return out


if __name__ == "__main__":
    assert same(solve_1([1,3,-1,-3,5,3],3), ([3,3,5,5]), '')
    assert same(solve_2([1,3,-1,-3,5,3],3), ([3,3,5,5]), '')
    assert same(solve_1([1],1), ([1]), '')
    assert same(solve_2([1],1), ([1]), '')
    print("all approaches pass")
