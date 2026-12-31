"""994. Rotting Oranges  (Medium)
https://leetcode.com/problems/rotting-oranges/

Pattern: Start BFS from all rotten oranges at once; each layer is one minute.
Trap:    Check for fresh oranges that can never be reached.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Simulate each minute  |  time O((m · n)²), space O(m · n)  |  way: arrays
# Scan the full grid every minute.
def solve_1(grid):
    R, C, time = len(grid), len(grid[0]), 0
    while True:
        new = [(r, c) for r in range(R) for c in range(C) if grid[r][c] == 1 and any(
            0 <= r + a < R and 0 <= c + b < C and grid[r + a][c + b] == 2
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        if not new:
            break
        for r, c in new:
            grid[r][c] = 2
        time += 1
    return -1 if any(1 in row for row in grid) else time


# 2. Multi-source BFS  |  time O(m · n), space O(m · n)  |  way: graphs
# Only look at oranges that rotted in the last minute.
def solve_2(grid):
    R, C = len(grid), len(grid[0])
    q = [(r, c) for r in range(R) for c in range(C) if grid[r][c] == 2]
    fresh = sum(row.count(1) for row in grid)
    time = 0
    while q and fresh:
        time += 1
        nxt = []
        for r, c in q:
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < R and 0 <= y < C and grid[x][y] == 1:
                    grid[x][y] = 2
                    fresh -= 1
                    nxt.append((x, y))
        q = nxt
    return -1 if fresh else time


if __name__ == "__main__":
    assert same(solve_1([[2,1,1],[1,1,0],[0,1,1]]), (4), '')
    assert same(solve_2([[2,1,1],[1,1,0],[0,1,1]]), (4), '')
    assert same(solve_1([[2,0,1]]), (-1), '')
    assert same(solve_2([[2,0,1]]), (-1), '')
    print("all approaches pass")
