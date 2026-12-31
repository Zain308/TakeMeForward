"""295. Find Median from Data Stream  (Hard)
https://leetcode.com/problems/find-median-from-data-stream/

Pattern: Keep the small half in a max-heap and the big half in a min-heap; the median is at the tops.
Trap:    Rebalance so sizes differ by at most one.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Sorted insert  |  time O(n) per add, space O(n)  |  way: arrays
# bisect finds the place fast, but inserting shifts elements.
class Solve1:
    def __init__(self):
        self.a = []
    def addNum(self, x):
        insort(self.a, x)
    def findMedian(self):
        n = len(self.a)
        return (self.a[(n - 1) // 2] + self.a[n // 2]) / 2


# 2. Two heaps  |  time O(log n) per add, space O(n)  |  way: heap
# Only the middle matters, so never fully sort.
class Solve2:
    def __init__(self):
        self.low, self.high = [], []
    def addNum(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (self.high[0] - self.low[0]) / 2


if __name__ == "__main__":
    init, ops = [],[("addNum",1),("addNum",2),("findMedian",),("addNum",3),("findMedian",)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,1.5,None,2]
    init, ops = [],[("addNum",1),("addNum",2),("findMedian",),("addNum",3),("findMedian",)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,1.5,None,2]
    print("all approaches pass")
