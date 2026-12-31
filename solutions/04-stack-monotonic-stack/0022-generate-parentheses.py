"""22. Generate Parentheses  (Medium)
https://leetcode.com/problems/generate-parentheses/

Pattern: Add "(" while you have some left; add ")" only when it closes something.
Trap:    The two rules (open < n, close < open) are the entire pruning.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Backtracking  |  time O(4ⁿ / √n), space O(n)  |  way: backtracking
# Build one character at a time, never creating an invalid prefix.
def solve_1(n):
    out = []
    def build(cur, opened, closed):
        if len(cur) == 2 * n:
            out.append(cur)
            return
        if opened < n:
            build(cur + "(", opened + 1, closed)
        if closed < opened:
            build(cur + ")", opened, closed + 1)
    build("", 0, 0)
    return out


# 2. Dynamic programming  |  time O(4ⁿ / √n), space O(4ⁿ / √n)  |  way: dynamic programming
# Every answer looks like ( A ) B with sizes adding to n − 1.
def solve_2(n):
    dp = [[""]]
    for size in range(1, n + 1):
        cur = []
        for a in range(size):
            for x in dp[a]:
                for y in dp[size - 1 - a]:
                    cur.append("(" + x + ")" + y)
        dp.append(cur)
    return dp[n]


if __name__ == "__main__":
    assert same(solve_1(2), (["(())","()()"]), 'sorted')
    assert same(solve_2(2), (["(())","()()"]), 'sorted')
    assert same(solve_1(3), (["((()))","(()())","(())()","()(())","()()()"]), 'sorted')
    assert same(solve_2(3), (["((()))","(()())","(())()","()(())","()()()"]), 'sorted')
    print("all approaches pass")
