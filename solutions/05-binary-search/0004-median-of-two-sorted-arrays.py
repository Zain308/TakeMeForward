"""4. Median of Two Sorted Arrays  (Hard)
https://leetcode.com/problems/median-of-two-sorted-arrays/

Pattern: Cut both arrays so the left side has half the elements and max(left) ≤ min(right).
Trap:    Binary search the shorter array and use ±infinity at the edges.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Merge until the middle  |  time O(m + n), space O(1)  |  way: two pointers
# Walk both arrays only as far as the middle.
def solve_1(a, b):
    n = len(a) + len(b)
    i = j = 0
    prev = cur = 0
    for _ in range(n // 2 + 1):
        prev = cur
        if j == len(b) or (i < len(a) and a[i] <= b[j]):
            cur = a[i]
            i += 1
        else:
            cur = b[j]
            j += 1
    return cur if n % 2 else (prev + cur) / 2


# 2. Binary search the cut  |  time O(log min(m, n)), space O(1)  |  way: binary search
# Choosing the cut in a fixes the cut in b, so search only one position.
def solve_2(a, b):
    if len(a) > len(b):
        a, b = b, a
    half = (len(a) + len(b) + 1) // 2
    l, r = 0, len(a)
    while True:
        i = (l + r) // 2
        j = half - i
        al = a[i - 1] if i else -inf
        ar = a[i] if i < len(a) else inf
        bl = b[j - 1] if j else -inf
        br = b[j] if j < len(b) else inf
        if al <= br and bl <= ar:
            if (len(a) + len(b)) % 2:
                return max(al, bl)
            return (max(al, bl) + min(ar, br)) / 2
        if al > br:
            r = i - 1
        else:
            l = i + 1


if __name__ == "__main__":
    assert same(solve_1([1,3],[2,4,5]), (3), '')
    assert same(solve_2([1,3],[2,4,5]), (3), '')
    assert same(solve_1([1,2],[3,4]), (2.5), '')
    assert same(solve_2([1,2],[3,4]), (2.5), '')
    print("all approaches pass")
