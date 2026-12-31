"""417. Pacific Atlantic Water Flow  (Medium)
https://leetcode.com/problems/pacific-atlantic-water-flow/

Pattern: Walk uphill from each ocean; the answer is where both walks meet.
Trap:    Going from oceans inward, the next cell must be ≥ the current one.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS from every cell  |  time O((m · n)²), space O(m · n)  |  way: graphs
# Follow the water down from each cell.
def solve_1(h):
    R, C = len(h), len(h[0])
    def reach(r, c):
        seen, stack, pac, atl = {(r, c)}, [(r, c)], False, False
        while stack:
            x, y = stack.pop()
            pac = pac or x == 0 or y == 0
            atl = atl or x == R - 1 or y == C - 1
            for i, j in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= i < R and 0 <= j < C and (i, j) not in seen and h[i][j] <= h[x][y]:
                    seen.add((i, j))
                    stack.append((i, j))
        return pac and atl
    return [[r, c] for r in range(R) for c in range(C) if reach(r, c)]


# 2. Reverse flow from the oceans  |  time O(m · n), space O(m · n)  |  way: graphs
# Two flood fills instead of one per cell.
def solve_2(h):
    R, C = len(h), len(h[0])
    def climb(starts):
        seen, stack = set(starts), list(starts)
        while stack:
            x, y = stack.pop()
            for i, j in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= i < R and 0 <= j < C and (i, j) not in seen and h[i][j] >= h[x][y]:
                    seen.add((i, j))
                    stack.append((i, j))
        return seen
    pac = climb([(0, c) for c in range(C)] + [(r, 0) for r in range(R)])
    atl = climb([(R - 1, c) for c in range(C)] + [(r, C - 1) for r in range(R)])
    return [list(x) for x in pac & atl]


if __name__ == "__main__":
    assert same(solve_1([[1,2],[4,3]]), ([[0,1],[1,0],[1,1]]), 'sorted')
    assert same(solve_2([[1,2],[4,3]]), ([[0,1],[1,0],[1,1]]), 'sorted')
    assert same(solve_1([[1]]), ([[0,0]]), 'sorted')
    assert same(solve_2([[1]]), ([[0,0]]), 'sorted')
    print("all approaches pass")
