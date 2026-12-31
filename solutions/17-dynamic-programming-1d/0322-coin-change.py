"""322. Coin Change  (Medium)
https://leetcode.com/problems/coin-change/

Pattern: Fewest coins for amount a = 1 + the best of a − coin.
Trap:    Greedy (largest coin first) fails, for example coins 1, 3, 4 and amount 6.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Bottom-up DP  |  time O(amount · coins), space O(amount)  |  way: dynamic programming
# Solve every smaller amount first.
def solve_1(coins, amount):
    dp = [0] + [inf] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] < inf else -1


# 2. BFS on amounts  |  time O(amount · coins), space O(amount)  |  way: graphs
# Each level is one more coin; the first time you reach the amount is optimal, and you may stop early.
def solve_2(coins, amount):
    level, seen, steps = {0}, {0}, 0
    while level:
        if amount in level:
            return steps
        level = {a + c for a in level for c in coins if a + c <= amount} - seen
        seen |= level
        steps += 1
    return -1


if __name__ == "__main__":
    assert same(solve_1([1,3,4],6), (2), '')
    assert same(solve_2([1,3,4],6), (2), '')
    assert same(solve_1([2],3), (-1), '')
    assert same(solve_2([2],3), (-1), '')
    print("all approaches pass")
