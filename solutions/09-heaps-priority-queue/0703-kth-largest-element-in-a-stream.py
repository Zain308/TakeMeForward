"""703. Kth Largest Element in a Stream  (Easy)
https://leetcode.com/problems/kth-largest-element-in-a-stream/

Pattern: Keep only the k largest; the smallest of those is the answer.
Trap:    Use a min-heap, not a max-heap.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Keep a sorted list  |  time O(n) per add, space O(n)  |  way: arrays
# Insert in order and index from the end.
class Solve1:
    def __init__(self, k, nums):
        self.k, self.a = k, sorted(nums)
    def add(self, x):
        insort(self.a, x)
        return self.a[-self.k]


# 2. Min-heap of size k  |  time O(log k) per add, space O(k)  |  way: heap
# Anything below the top k can be forgotten forever.
class Solve2:
    def __init__(self, k, nums):
        self.k, self.h = k, []
        for x in nums:
            self.add(x)
    def add(self, x):
        heapq.heappush(self.h, x)
        if len(self.h) > self.k:
            heapq.heappop(self.h)
        return self.h[0]


if __name__ == "__main__":
    init, ops = [3,[4,5,8,2]],[("add",3),("add",5),("add",10)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [4,5,5]
    init, ops = [3,[4,5,8,2]],[("add",3),("add",5),("add",10)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [4,5,5]
    print("all approaches pass")
