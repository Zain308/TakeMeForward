"""199. Binary Tree Right Side View  (Medium)
https://leetcode.com/problems/binary-tree-right-side-view/

Pattern: The right view is the last node of every level.
Trap:    A left node is visible when the right side is shorter.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. BFS, keep the last  |  time O(n), space O(w)  |  way: trees
# Take the last value of each level.
def solve_1(root):
    out, level = [], [root] if root else []
    while level:
        out.append(level[-1].val)
        level = [c for n in level for c in (n.left, n.right) if c]
    return out


# 2. DFS, right first  |  time O(n), space O(h)  |  way: trees
# The first node you meet at each depth is the visible one.
def solve_2(root):
    out = []
    def go(n, d):
        if not n:
            return
        if d == len(out):
            out.append(n.val)
        go(n.right, d + 1)
        go(n.left, d + 1)
    go(root, 0)
    return out


if __name__ == "__main__":
    assert same(solve_1(T(1,2,3,None,5)), ([1,3,5]), '')
    assert same(solve_2(T(1,2,3,None,5)), ([1,3,5]), '')
    assert same(solve_1(T()), ([]), '')
    assert same(solve_2(T()), ([]), '')
    print("all approaches pass")
