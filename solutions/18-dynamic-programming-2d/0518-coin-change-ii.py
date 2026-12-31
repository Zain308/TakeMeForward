"""518. Coin Change II  (Medium)
https://leetcode.com/problems/coin-change-ii/

Pattern: Count combinations: coins in the outer loop, amounts inside.
Trap:    Swap the loops and you count orders instead.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized choices  |  time O(coins · amount), space O(coins · amount)  |  way: dynamic programming
# Use this coin again or move to the next.
def solve_1(amount, coins):
    @cache
    def ways(i, left):
        if left == 0:
            return 1
        if i == len(coins) or left < 0:
            return 0
        return ways(i, left - coins[i]) + ways(i + 1, left)
    return ways(0, amount)


# 2. One array  |  time O(coins · amount), space O(amount)  |  way: dynamic programming
# Each coin improves the same row.
def solve_2(amount, coins):
    dp = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]


if __name__ == "__main__":
    assert same(solve_1(5,[1,2,5]), (4), '')
    assert same(solve_2(5,[1,2,5]), (4), '')
    assert same(solve_1(3,[2]), (0), '')
    assert same(solve_2(3,[2]), (0), '')
    print("all approaches pass")
