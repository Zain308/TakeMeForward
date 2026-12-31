"""141. Linked List Cycle  (Easy)
https://leetcode.com/problems/linked-list-cycle/

Pattern: A fast runner laps a slow runner only on a circular track.
Trap:    Check fast and fast.next before jumping two steps.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Hash set of nodes  |  time O(n), space O(n)  |  way: hash set
# Seeing the same node again means a cycle.
def solve_1(head):
    seen = set()
    while head:
        if id(head) in seen:
            return True
        seen.add(id(head))
        head = head.next
    return False


# 2. Fast and slow  |  time O(n), space O(1)  |  way: linked list
# Two pointers instead of a set.
def solve_2(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False


if __name__ == "__main__":
    assert same(solve_1(cyc(L(3,2,0,-4),1)), (True), '')
    assert same(solve_2(cyc(L(3,2,0,-4),1)), (True), '')
    assert same(solve_1(L(1,2)), (False), '')
    assert same(solve_2(L(1,2)), (False), '')
    print("all approaches pass")
