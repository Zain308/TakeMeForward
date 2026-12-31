"""494. Target Sum  (Medium)
https://leetcode.com/problems/target-sum/

Pattern: Give each number + or −; many paths share the same running sum.
Trap:    Zeros count twice, because +0 and −0 are different.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Map of sums  |  time O(n · sum), space O(sum)  |  way: dynamic programming
# For every reachable sum store the number of ways.
def solve_1(nums, target):
    ways = {0: 1}
    for x in nums:
        nxt = defaultdict(int)
        for s, n in ways.items():
            nxt[s + x] += n
            nxt[s - x] += n
        ways = nxt
    return ways.get(target, 0)


# 2. Subset sum  |  time O(n · sum), space O(sum)  |  way: dynamic programming
# The plus group must equal (total + target) / 2, so it is a knapsack count.
def solve_2(nums, target):
    total = sum(nums) + target
    if total % 2 or total < 0:
        return 0
    half = total // 2
    dp = [1] + [0] * half
    for x in nums:
        for s in range(half, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[half]


if __name__ == "__main__":
    assert same(solve_1([1,1,1],1), (3), '')
    assert same(solve_2([1,1,1],1), (3), '')
    assert same(solve_1([1],2), (0), '')
    assert same(solve_2([1],2), (0), '')
    print("all approaches pass")
