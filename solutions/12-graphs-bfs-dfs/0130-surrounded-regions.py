"""130. Surrounded Regions  (Medium)
https://leetcode.com/problems/surrounded-regions/

Pattern: An O survives only if it connects to the border, so start from the border.
Trap:    Do not test each region; mark the safe ones.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS from the border  |  time O(m · n), space O(m · n)  |  way: graphs
# Mark safe cells S, then flip the rest.
def solve_1(b):
    R, C = len(b), len(b[0])
    def safe(r, c):
        if 0 <= r < R and 0 <= c < C and b[r][c] == "O":
            b[r][c] = "S"
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                safe(x, y)
    for r in range(R):
        for c in range(C):
            if r in (0, R - 1) or c in (0, C - 1):
                safe(r, c)
    for r in range(R):
        for c in range(C):
            b[r][c] = "O" if b[r][c] == "S" else "X"


# 2. Union find with a border node  |  time O(m · n), space O(m · n)  |  way: union find
# Join every border O to one virtual "safe" node.
def solve_2(b):
    R, C = len(b), len(b[0])
    parent = list(range(R * C + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for r in range(R):
        for c in range(C):
            if b[r][c] != "O":
                continue
            if r in (0, R - 1) or c in (0, C - 1):
                parent[find(r * C + c)] = find(R * C)
            for x, y in ((r + 1, c), (r, c + 1)):
                if x < R and y < C and b[x][y] == "O":
                    parent[find(x * C + y)] = find(r * C + c)
    for r in range(R):
        for c in range(C):
            if b[r][c] == "O" and find(r * C + c) != find(R * C):
                b[r][c] = "X"


if __name__ == "__main__":
    args = ([["X","X","X"],["X","O","X"],["X","O","O"]],)
    solve_1(*args)
    assert same(args[0], [["X","X","X"],["X","O","X"],["X","O","O"]])
    args = ([["X","X","X"],["X","O","X"],["X","O","O"]],)
    solve_2(*args)
    assert same(args[0], [["X","X","X"],["X","O","X"],["X","O","O"]])
    args = ([["X","X","X"],["X","O","X"],["X","X","X"]],)
    solve_1(*args)
    assert same(args[0], [["X","X","X"],["X","X","X"],["X","X","X"]])
    args = ([["X","X","X"],["X","O","X"],["X","X","X"]],)
    solve_2(*args)
    assert same(args[0], [["X","X","X"],["X","X","X"],["X","X","X"]])
    print("all approaches pass")
