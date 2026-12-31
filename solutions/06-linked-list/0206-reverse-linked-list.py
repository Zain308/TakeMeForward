"""206. Reverse Linked List  (Easy)
https://leetcode.com/problems/reverse-linked-list/

Pattern: Save next, flip the arrow, step forward.
Trap:    Lose "next" before saving it and the rest of the list is gone.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive  |  time O(n), space O(n)  |  way: recursion
# Reverse the rest first, then hook yourself on its end.
def solve_1(head):
    if not head or not head.next:
        return head
    new = solve_1(head.next)
    head.next.next = head
    head.next = None
    return new


# 2. Iterative  |  time O(n), space O(1)  |  way: linked list
# Three pointers, no call stack.
def solve_2(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev


if __name__ == "__main__":
    assert same(solve_1(L(1,2,3)), ([3,2,1]), '')
    assert same(solve_2(L(1,2,3)), ([3,2,1]), '')
    assert same(solve_1(L()), ([]), '')
    assert same(solve_2(L()), ([]), '')
    print("all approaches pass")
