"""138. Copy List with Random Pointer  (Medium)
https://leetcode.com/problems/copy-list-with-random-pointer/

Pattern: Map each old node to its copy, then connect copies through the map.
Trap:    random can point to a node you have not copied yet, so create all copies first.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Hash map  |  time O(n), space O(n)  |  way: hash map
# Pass one creates, pass two connects.
def solve_1(head):
    copy = {None: None}
    cur = head
    while cur:
        copy[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        copy[cur].next = copy[cur.next]
        copy[cur].random = copy[cur.random]
        cur = cur.next
    return copy[head]


# 2. Interleave the copies  |  time O(n), space O(1) extra  |  way: linked list
# Put each copy right after its original, so "next" acts as the map.
def solve_2(head):
    cur = head
    while cur:
        cur.next = Node(cur.val, cur.next)
        cur = cur.next.next
    cur = head
    while cur:
        if cur.random:
            cur.next.random = cur.random.next
        cur = cur.next.next
    dummy = tail = Node(0)
    cur = head
    while cur:
        tail.next = tail = cur.next
        cur.next = cur.next.next
        cur = cur.next
    return dummy.next


if __name__ == "__main__":
    assert same(solve_1(R([[7,None],[13,0],[11,1]])), ([[7,None],[13,0],[11,1]]), 'rand')
    assert same(solve_2(R([[7,None],[13,0],[11,1]])), ([[7,None],[13,0],[11,1]]), 'rand')
    print("all approaches pass")
