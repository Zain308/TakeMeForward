"""200. Number of Islands  (Medium)
https://leetcode.com/problems/number-of-islands/

Pattern: Each unvisited land cell starts one island; flood it completely.
Trap:    Mark cells when you add them, not when you process them.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS flood fill  |  time O(m · n), space O(m · n)  |  way: graphs
# Sink the island as you walk it.
def solve_1(grid):
    R, C, count = len(grid), len(grid[0]), 0
    def sink(r, c):
        if r < 0 or c < 0 or r == R or c == C or grid[r][c] != "1":
            return
        grid[r][c] = "0"
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sink(r + a, c + b)
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                sink(r, c)
    return count


# 2. BFS  |  time O(m · n), space O(min(m, n))  |  way: graphs
# No recursion limit on huge grids, and a smaller frontier.
def solve_2(grid):
    R, C, count = len(grid), len(grid[0]), 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] != "1":
                continue
            count += 1
            grid[r][c] = "0"
            q = deque([(r, c)])
            while q:
                x, y = q.popleft()
                for i, j in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= i < R and 0 <= j < C and grid[i][j] == "1":
                        grid[i][j] = "0"
                        q.append((i, j))
    return count


# 3. Union find  |  time O(m · n), space O(m · n)  |  way: union find
# Start with every land cell alone and merge neighbours. Best when land is added over time.
def solve_3(grid):
    R, C = len(grid), len(grid[0])
    land = [(r, c) for r in range(R) for c in range(C) if grid[r][c] == "1"]
    parent = {x: x for x in land}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    count = len(land)
    for r, c in land:
        for n in ((r + 1, c), (r, c + 1)):
            if n in parent and find(n) != find((r, c)):
                parent[find(n)] = find((r, c))
                count -= 1
    return count


if __name__ == "__main__":
    assert same(solve_1([["1","1"],["0","0"],["0","1"]]), (2), '')
    assert same(solve_2([["1","1"],["0","0"],["0","1"]]), (2), '')
    assert same(solve_3([["1","1"],["0","0"],["0","1"]]), (2), '')
    assert same(solve_1([["0"]]), (0), '')
    assert same(solve_2([["0"]]), (0), '')
    assert same(solve_3([["0"]]), (0), '')
    print("all approaches pass")
