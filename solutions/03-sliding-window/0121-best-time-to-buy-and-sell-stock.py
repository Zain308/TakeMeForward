"""121. Best Time to Buy and Sell Stock  (Easy)
https://leetcode.com/problems/best-time-to-buy-and-sell-stock/

Pattern: Best profit today = today's price − cheapest price so far.
Trap:    You must buy before you sell, so never use a later minimum.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Brute force  |  time O(n²), space O(1)  |  way: arrays
# Try every buy and sell day.
def solve_1(prices):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best


# 2. Track the cheapest day  |  time O(n), space O(1)  |  way: sliding window
# The window's left edge jumps to every new minimum.
def solve_2(prices):
    low, best = prices[0], 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best


if __name__ == "__main__":
    assert same(solve_1([7,1,5,3,6,4]), (5), '')
    assert same(solve_2([7,1,5,3,6,4]), (5), '')
    assert same(solve_1([5,4,3]), (0), '')
    assert same(solve_2([5,4,3]), (0), '')
    print("all approaches pass")
