"""309. Best Time to Buy and Sell Stock with Cooldown  (Medium)
https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/

Pattern: Three states each day: holding, just sold, resting.
Trap:    You can buy only from resting.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Memoized decisions  |  time O(n), space O(n)  |  way: dynamic programming
# On each day: act or wait.
def solve_1(prices):
    @cache
    def go(i, holding):
        if i >= len(prices):
            return 0
        wait = go(i + 1, holding)
        if holding:
            return max(wait, prices[i] + go(i + 2, False))
        return max(wait, go(i + 1, True) - prices[i])
    return go(0, False)


# 2. State machine  |  time O(n), space O(1)  |  way: dynamic programming
# Three numbers updated each day.
def solve_2(prices):
    hold, sold, rest = -inf, 0, 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)


if __name__ == "__main__":
    assert same(solve_1([1,2,3,0,2]), (3), '')
    assert same(solve_2([1,2,3,0,2]), (3), '')
    assert same(solve_1([1]), (0), '')
    assert same(solve_2([1]), (0), '')
    print("all approaches pass")
