"""695. Max Area of Island  (Medium)
https://leetcode.com/problems/max-area-of-island/

Pattern: Same flood fill, but each call returns how much land it covered.
Trap:    Mark visited or you count cells forever.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive DFS  |  time O(m · n), space O(m · n)  |  way: graphs
# Area = 1 + the areas from four directions.
def solve_1(grid):
    R, C = len(grid), len(grid[0])
    def area(r, c):
        if r < 0 or c < 0 or r == R or c == C or not grid[r][c]:
            return 0
        grid[r][c] = 0
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
    return max(area(r, c) for r in range(R) for c in range(C))


# 2. Iterative stack  |  time O(m · n), space O(m · n)  |  way: graphs
# Your own stack, no recursion depth errors.
def solve_2(grid):
    R, C, best = len(grid), len(grid[0]), 0
    for r in range(R):
        for c in range(C):
            stack, size = [(r, c)], 0
            while stack:
                x, y = stack.pop()
                if 0 <= x < R and 0 <= y < C and grid[x][y]:
                    grid[x][y] = 0
                    size += 1
                    stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
            best = max(best, size)
    return best


if __name__ == "__main__":
    assert same(solve_1([[1,1,0],[0,1,0],[0,0,1]]), (3), '')
    assert same(solve_2([[1,1,0],[0,1,0],[0,0,1]]), (3), '')
    assert same(solve_1([[0]]), (0), '')
    assert same(solve_2([[0]]), (0), '')
    print("all approaches pass")
