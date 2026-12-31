"""2. Add Two Numbers  (Medium)
https://leetcode.com/problems/add-two-numbers/

Pattern: Add digit by digit like on paper, carrying the ten.
Trap:    Keep looping while a carry is left.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Convert to integers  |  time O(n), space O(n)  |  way: math
# Easy in Python because its integers never overflow; other languages cannot do this.
def solve_1(a, b):
    def num(n):
        x, place = 0, 1
        while n:
            x, place, n = x + n.val * place, place * 10, n.next
        return x
    total = num(a) + num(b)
    dummy = tail = ListNode()
    for d in reversed(str(total)):
        tail.next = tail = ListNode(int(d))
    return dummy.next


# 2. Digit by digit  |  time O(n), space O(1) extra  |  way: linked list
# Works for any length in any language.
def solve_2(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a or b or carry:
        total = carry + (a.val if a else 0) + (b.val if b else 0)
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next


if __name__ == "__main__":
    assert same(solve_1(L(2,4,3),L(5,6,4)), ([7,0,8]), '')
    assert same(solve_2(L(2,4,3),L(5,6,4)), ([7,0,8]), '')
    assert same(solve_1(L(9,9),L(1)), ([0,0,1]), '')
    assert same(solve_2(L(9,9),L(1)), ([0,0,1]), '')
    print("all approaches pass")
