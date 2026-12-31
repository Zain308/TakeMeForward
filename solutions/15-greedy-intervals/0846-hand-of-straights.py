"""846. Hand of Straights  (Medium)
https://leetcode.com/problems/hand-of-straights/

Pattern: The smallest card left must start a group.
Trap:    Check divisibility first.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Count and take  |  time O(n log n), space O(n)  |  way: greedy
# Remove one full group at a time from the smallest card.
def solve_1(hand, k):
    if len(hand) % k:
        return False
    count = Counter(hand)
    for x in sorted(hand):
        if count[x]:
            for y in range(x, x + k):
                if not count[y]:
                    return False
                count[y] -= 1
    return True


# 2. Open groups queue  |  time O(n log n), space O(n)  |  way: greedy
# Track how many groups are open instead of removing cards one by one.
def solve_2(hand, k):
    if len(hand) % k:
        return False
    count, starts = Counter(hand), deque()
    opened, prev = 0, None
    for x in sorted(count):
        if opened and x != prev + 1 or count[x] < opened:
            return False
        starts.append(count[x] - opened)
        opened = count[x]
        if len(starts) == k:
            opened -= starts.popleft()
        prev = x
    return opened == 0


if __name__ == "__main__":
    assert same(solve_1([1,2,3,6,2,3,4,7,8],3), (True), '')
    assert same(solve_2([1,2,3,6,2,3,4,7,8],3), (True), '')
    assert same(solve_1([1,2,3,4,5],4), (False), '')
    assert same(solve_2([1,2,3,4,5],4), (False), '')
    print("all approaches pass")
