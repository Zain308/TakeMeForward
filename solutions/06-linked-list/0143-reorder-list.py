"""143. Reorder List  (Medium)
https://leetcode.com/problems/reorder-list/

Pattern: Find the middle, reverse the second half, weave the halves together.
Trap:    Cut the first half's end or you create a cycle.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Store nodes in an array  |  time O(n), space O(n)  |  way: arrays
# With random access, take from both ends.
def solve_1(head):
    nodes = []
    while head:
        nodes.append(head)
        head = head.next
    l, r = 0, len(nodes) - 1
    while l < r:
        nodes[l].next = nodes[r]
        l += 1
        if l == r:
            break
        nodes[r].next = nodes[l]
        r -= 1
    nodes[l].next = None


# 2. Middle, reverse, weave  |  time O(n), space O(1)  |  way: linked list
# Three small known problems joined together.
def solve_2(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    prev = None
    while second:
        second.next, prev, second = prev, second, second.next
    first = head
    while prev:
        a, b = first.next, prev.next
        first.next, prev.next = prev, a
        first, prev = a, b


if __name__ == "__main__":
    args = (L(1,2,3,4,5),)
    solve_1(*args)
    assert same(args[0], [1,5,2,4,3])
    args = (L(1,2,3,4,5),)
    solve_2(*args)
    assert same(args[0], [1,5,2,4,3])
    args = (L(1,2),)
    solve_1(*args)
    assert same(args[0], [1,2])
    args = (L(1,2),)
    solve_2(*args)
    assert same(args[0], [1,2])
    print("all approaches pass")
