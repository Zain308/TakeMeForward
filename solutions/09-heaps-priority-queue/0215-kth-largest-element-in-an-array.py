"""215. Kth Largest Element in an Array  (Medium)
https://leetcode.com/problems/kth-largest-element-in-an-array/

Pattern: You need one position, not a full sort.
Trap:    The kth largest sits at index n − k in sorted order.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sort  |  time O(n log n), space O(1)  |  way: sorting
# The baseline.
def solve_1(nums, k):
    return sorted(nums)[-k]


# 2. Min-heap of size k  |  time O(n log k), space O(k)  |  way: heap
# The top of the heap is the kth largest.
def solve_2(nums, k):
    h = nums[:k]
    heapq.heapify(h)
    for x in nums[k:]:
        if x > h[0]:
            heapq.heapreplace(h, x)
    return h[0]


# 3. Quickselect  |  time O(n) average, space O(n)  |  way: divide and conquer
# Partition around a pivot and keep only the side that holds the answer.
def solve_3(nums, k):
    pivot = nums[len(nums) // 2]
    big = [x for x in nums if x > pivot]
    same = [x for x in nums if x == pivot]
    if k <= len(big):
        return solve_3(big, k)
    if k <= len(big) + len(same):
        return pivot
    return solve_3([x for x in nums if x < pivot], k - len(big) - len(same))


if __name__ == "__main__":
    assert same(solve_1([3,2,1,5,6,4],2), (5), '')
    assert same(solve_2([3,2,1,5,6,4],2), (5), '')
    assert same(solve_3([3,2,1,5,6,4],2), (5), '')
    assert same(solve_1([1],1), (1), '')
    assert same(solve_2([1],1), (1), '')
    assert same(solve_3([1],1), (1), '')
    print("all approaches pass")
