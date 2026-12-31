"""23. Merge k Sorted Lists  (Hard)
https://leetcode.com/problems/merge-k-sorted-lists/

Pattern: The next node is always the smallest of the k heads: that is a heap's job.
Trap:    Push an index with the value so ties never compare nodes.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Merge in pairs  |  time O(N log k), space O(1) extra  |  way: linked list
# Like merge sort: halve the number of lists each round.
def solve_1(lists):
    def merge(a, b):
        dummy = tail = ListNode()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next
    while len(lists) > 1:
        lists = [merge(lists[i], lists[i + 1] if i + 1 < len(lists) else None)
                 for i in range(0, len(lists), 2)]
    return lists[0] if lists else None


# 2. Min-heap of heads  |  time O(N log k), space O(k)  |  way: heap
# Pop the smallest head, push its next. Works on streams too.
def solve_2(lists):
    heap = [(n.val, i, n) for i, n in enumerate(lists) if n]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        v, i, n = heapq.heappop(heap)
        tail.next = tail = n
        if n.next:
            heapq.heappush(heap, (n.next.val, i, n.next))
    return dummy.next


if __name__ == "__main__":
    assert same(solve_1([L(1,4),L(1,3),L(2,6)]), ([1,1,2,3,4,6]), '')
    assert same(solve_2([L(1,4),L(1,3),L(2,6)]), ([1,1,2,3,4,6]), '')
    assert same(solve_1([]), ([]), '')
    assert same(solve_2([]), ([]), '')
    print("all approaches pass")
