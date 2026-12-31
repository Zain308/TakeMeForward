"""25. Reverse Nodes in k-Group  (Hard)
https://leetcode.com/problems/reverse-nodes-in-k-group/

Pattern: Check that k nodes exist, reverse them, connect to what comes next.
Trap:    A last group shorter than k stays as it is.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive  |  time O(n), space O(n / k)  |  way: recursion
# Reverse the first k and recurse for the rest.
def solve_1(head, k):
    node = head
    for _ in range(k):
        if not node:
            return head
        node = node.next
    prev, cur = solve_1(node, k), head
    for _ in range(k):
        cur.next, prev, cur = prev, cur, cur.next
    return prev


# 2. Iterative  |  time O(n), space O(1)  |  way: linked list
# Remember the node before each group and reconnect in place.
def solve_2(head, k):
    dummy = before = ListNode(0, head)
    while True:
        end = before
        for _ in range(k):
            end = end.next
            if not end:
                return dummy.next
        after = end.next
        start = cur = before.next
        prev = after
        while cur is not after:
            cur.next, prev, cur = prev, cur, cur.next
        before.next = end
        before = start


if __name__ == "__main__":
    assert same(solve_1(L(1,2,3,4,5),2), ([2,1,4,3,5]), '')
    assert same(solve_2(L(1,2,3,4,5),2), ([2,1,4,3,5]), '')
    assert same(solve_1(L(1,2,3),3), ([3,2,1]), '')
    assert same(solve_2(L(1,2,3),3), ([3,2,1]), '')
    print("all approaches pass")
