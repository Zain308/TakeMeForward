"""70. Climbing Stairs  (Easy)
https://leetcode.com/problems/climbing-stairs/

Pattern: ways(n) = ways(n − 1) + ways(n − 2).
Trap:    Get the two base cases right.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized recursion  |  time O(n), space O(n)  |  way: dynamic programming
# Without the cache this is exponential.
def solve_1(n):
    @cache
    def ways(k):
        return 1 if k <= 1 else ways(k - 1) + ways(k - 2)
    return ways(n)


# 2. Two variables  |  time O(n), space O(1)  |  way: dynamic programming
# Only the last two answers are needed.
def solve_2(n):
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b


if __name__ == "__main__":
    assert same(solve_1(5), (8), '')
    assert same(solve_2(5), (8), '')
    assert same(solve_1(1), (1), '')
    assert same(solve_2(1), (1), '')
    print("all approaches pass")
