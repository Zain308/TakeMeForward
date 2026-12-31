"""212. Word Search II  (Hard)
https://leetcode.com/problems/word-search-ii/

Pattern: Put all words in one trie and walk the board once.
Trap:    Remove found words so each is reported once.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Word search per word  |  time O(w · m · n · 3^L), space O(L)  |  way: backtracking
# Repeats the same walk for shared prefixes.
def solve_1(board, words):
    R, C = len(board), len(board[0])
    def go(r, c, w, i):
        if i == len(w):
            return True
        if r < 0 or c < 0 or r == R or c == C or board[r][c] != w[i]:
            return False
        board[r][c] = "#"
        ok = go(r + 1, c, w, i + 1) or go(r - 1, c, w, i + 1) or go(r, c + 1, w, i + 1) or go(r, c - 1, w, i + 1)
        board[r][c] = w[i]
        return ok
    return [w for w in words if any(go(r, c, w, 0) for r in range(R) for c in range(C))]


# 2. Trie + DFS  |  time O(m · n · 3^L), space O(total letters)  |  way: tries
# All words are searched at once, and dead branches are deleted.
def solve_2(board, words):
    trie = {}
    for w in words:
        node = trie
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w
    out, R, C = [], len(board), len(board[0])
    def go(r, c, node):
        ch = board[r][c]
        if ch not in node:
            return
        nxt = node[ch]
        if "$" in nxt:
            out.append(nxt.pop("$"))
        board[r][c] = "#"
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= r + a < R and 0 <= c + b < C:
                go(r + a, c + b, nxt)
        board[r][c] = ch
        if not nxt:
            del node[ch]
    for r in range(R):
        for c in range(C):
            go(r, c, trie)
    return out


if __name__ == "__main__":
    assert same(solve_1([["o","a"],["h","t"]],["oath","oat","hat"]), (["oat","oath"]), 'sorted')
    assert same(solve_2([["o","a"],["h","t"]],["oath","oat","hat"]), (["oat","oath"]), 'sorted')
    assert same(solve_1([["a"]],["b"]), ([]), 'sorted')
    assert same(solve_2([["a"]],["b"]), ([]), 'sorted')
    print("all approaches pass")
