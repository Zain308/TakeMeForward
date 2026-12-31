"""21. Merge Two Sorted Lists  (Easy)
https://leetcode.com/problems/merge-two-sorted-lists/

Pattern: Use a dummy head and always attach the smaller node.
Trap:    Attach the leftover list at the end.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive  |  time O(m + n), space O(m + n)  |  way: recursion
# The smaller head is first; the rest is the same problem.
def solve_1(a, b):
    if not a or not b:
        return a or b
    if a.val <= b.val:
        a.next = solve_1(a.next, b)
        return a
    b.next = solve_1(a, b.next)
    return b


# 2. Dummy node  |  time O(m + n), space O(1)  |  way: linked list
# The dummy removes the special case for the first node.
def solve_2(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next


if __name__ == "__main__":
    assert same(solve_1(L(1,2,4),L(1,3)), ([1,1,2,3,4]), '')
    assert same(solve_2(L(1,2,4),L(1,3)), ([1,1,2,3,4]), '')
    assert same(solve_1(L(),L(0)), ([0]), '')
    assert same(solve_2(L(),L(0)), ([0]), '')
    print("all approaches pass")
