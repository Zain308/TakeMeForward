"""19. Remove Nth Node From End of List  (Medium)
https://leetcode.com/problems/remove-nth-node-from-end-of-list/

Pattern: Keep two pointers n apart; when the first ends, the second is at the target.
Trap:    A dummy head handles removing the first node.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Count, then remove  |  time O(n), space O(1)  |  way: linked list
# Two passes: length first, then walk length − n.
def solve_1(head, n):
    size, cur = 0, head
    while cur:
        size, cur = size + 1, cur.next
    dummy = cur = ListNode(0, head)
    for _ in range(size - n):
        cur = cur.next
    cur.next = cur.next.next
    return dummy.next


# 2. One pass with a gap  |  time O(n), space O(1)  |  way: linked list
# The fixed gap replaces counting.
def solve_2(head, n):
    dummy = slow = ListNode(0, head)
    fast = head
    for _ in range(n):
        fast = fast.next
    while fast:
        slow, fast = slow.next, fast.next
    slow.next = slow.next.next
    return dummy.next


if __name__ == "__main__":
    assert same(solve_1(L(1,2,3,4,5),2), ([1,2,3,5]), '')
    assert same(solve_2(L(1,2,3,4,5),2), ([1,2,3,5]), '')
    assert same(solve_1(L(1),1), ([]), '')
    assert same(solve_2(L(1),1), ([]), '')
    print("all approaches pass")
