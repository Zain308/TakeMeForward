"""51. N-Queens  (Hard)
https://leetcode.com/problems/n-queens/

Pattern: One queen per row; a column and two diagonals must be free.
Trap:    Diagonals are identified by r + c and r − c.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check the board each time  |  time O(n · n!), space O(n)  |  way: backtracking
# Compare with every queen already placed.
def solve_1(n):
    out = []
    def go(cols):
        r = len(cols)
        if r == n:
            out.append(["." * c + "Q" + "." * (n - c - 1) for c in cols])
            return
        for c in range(n):
            if all(c != pc and abs(c - pc) != r - pr for pr, pc in enumerate(cols)):
                go(cols + [c])
    go([])
    return out


# 2. Sets for O(1) checks  |  time O(n!), space O(n)  |  way: backtracking
# Remember used columns and diagonals.
def solve_2(n):
    out, cols, d1, d2, cur = [], set(), set(), set(), []
    def go(r):
        if r == n:
            out.append(["." * c + "Q" + "." * (n - c - 1) for c in cur])
            return
        for c in range(n):
            if c in cols or r + c in d1 or r - c in d2:
                continue
            cols.add(c); d1.add(r + c); d2.add(r - c); cur.append(c)
            go(r + 1)
            cols.remove(c); d1.remove(r + c); d2.remove(r - c); cur.pop()
    go(0)
    return out


if __name__ == "__main__":
    assert same(solve_1(4), (["..Q.","Q...","...Q",".Q.."],[".Q..","...Q","Q...","..Q."]), 'sorted')
    assert same(solve_2(4), (["..Q.","Q...","...Q",".Q.."],[".Q..","...Q","Q...","..Q."]), 'sorted')
    assert same(solve_1(1), ([["Q"]]), 'sorted')
    assert same(solve_2(1), ([["Q"]]), 'sorted')
    print("all approaches pass")
