"""79. Word Search  (Medium)
https://leetcode.com/problems/word-search/

Pattern: DFS from every cell, marking cells you are standing on.
Trap:    Unmark the cell when you step back.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Visited set  |  time O(m · n · 3^L), space O(L)  |  way: backtracking
# Keep the current path in a set.
def solve_1(board, word):
    R, C = len(board), len(board[0])
    path = set()
    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < R and 0 <= c < C) or (r, c) in path or board[r][c] != word[i]:
            return False
        path.add((r, c))
        ok = any(go(r + a, c + b, i + 1) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        path.remove((r, c))
        return ok
    return any(go(r, c, 0) for r in range(R) for c in range(C))


# 2. Mark in place, count first  |  time O(m · n · 3^L), space O(L)  |  way: backtracking
# Use the board as the visited marker and quit early if letters are missing.
def solve_2(board, word):
    have = Counter(ch for row in board for ch in row)
    if any(have[ch] < n for ch, n in Counter(word).items()):
        return False
    R, C = len(board), len(board[0])
    def go(r, c, i):
        if i == len(word):
            return True
        if r < 0 or c < 0 or r == R or c == C or board[r][c] != word[i]:
            return False
        board[r][c] = "#"
        ok = go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)
        board[r][c] = word[i]
        return ok
    return any(go(r, c, 0) for r in range(R) for c in range(C))


if __name__ == "__main__":
    assert same(solve_1([["A","B"],["S","C"]],"ABC"), (True), '')
    assert same(solve_2([["A","B"],["S","C"]],"ABC"), (True), '')
    assert same(solve_1([["A","B"],["S","C"]],"ABA"), (False), '')
    assert same(solve_2([["A","B"],["S","C"]],"ABA"), (False), '')
    print("all approaches pass")
