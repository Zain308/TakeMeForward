"""36. Valid Sudoku  (Medium)
https://leetcode.com/problems/valid-sudoku/

Pattern: Each digit may appear once per row, column and 3×3 box. Box id is (r // 3, c // 3).
Trap:    You only check what is filled in, you do not solve the board.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check rows, columns, boxes separately  |  time O(81), space O(9)  |  way: arrays
# Three clear passes with one helper.
def solve_1(board):
    def ok(cells):
        cells = [x for x in cells if x != "."]
        return len(cells) == len(set(cells))
    for i in range(9):
        if not ok(board[i]):
            return False
        if not ok([board[r][i] for r in range(9)]):
            return False
    for r in range(0, 9, 3):
        for c in range(0, 9, 3):
            if not ok([board[r + i][c + j] for i in range(3) for j in range(3)]):
                return False
    return True


# 2. One pass with sets  |  time O(81), space O(81)  |  way: arrays
# Store three facts per digit in one set; a repeat means invalid.
def solve_2(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == ".":
                continue
            facts = [("row", r, v), ("col", c, v), ("box", r // 3, c // 3, v)]
            for f in facts:
                if f in seen:
                    return False
                seen.add(f)
    return True


if __name__ == "__main__":
    assert same(solve_1([list("5...5....")]+[["."]*9 for _ in range(8)]), (False), '')
    assert same(solve_2([list("5...5....")]+[["."]*9 for _ in range(8)]), (False), '')
    assert same(solve_1([list("53..7....")]+[["."]*9 for _ in range(8)]), (True), '')
    assert same(solve_2([list("53..7....")]+[["."]*9 for _ in range(8)]), (True), '')
    print("all approaches pass")
