"""102. Binary Tree Level Order Traversal  (Medium)
https://leetcode.com/problems/binary-tree-level-order-traversal/

Pattern: BFS with a queue, one full level at a time.
Trap:    Take the level size before you start adding children.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. BFS  |  time O(n), space O(w)  |  way: trees
# Process exactly len(queue) nodes per level.
def solve_1(root):
    out, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft()
            level.append(n.val)
            if n.left:
                q.append(n.left)
            if n.right:
                q.append(n.right)
        out.append(level)
    return out


# 2. DFS with depth  |  time O(n), space O(h)  |  way: trees
# Carry the depth and append to that level's list.
def solve_2(root):
    out = []
    def go(n, d):
        if not n:
            return
        if d == len(out):
            out.append([])
        out[d].append(n.val)
        go(n.left, d + 1)
        go(n.right, d + 1)
    go(root, 0)
    return out


if __name__ == "__main__":
    assert same(solve_1(T(3,9,20,None,None,15,7)), ([[3],[9,20],[15,7]]), '')
    assert same(solve_2(T(3,9,20,None,None,15,7)), ([[3],[9,20],[15,7]]), '')
    assert same(solve_1(T()), ([]), '')
    assert same(solve_2(T()), ([]), '')
    print("all approaches pass")
