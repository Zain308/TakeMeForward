"""226. Invert Binary Tree  (Easy)
https://leetcode.com/problems/invert-binary-tree/

Pattern: Swap the two children at every node.
Trap:    Swap before or after recursing, but never in the middle.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive DFS  |  time O(n), space O(h)  |  way: trees
# Invert both sides and swap them.
def solve_1(root):
    if not root:
        return None
    root.left, root.right = solve_1(root.right), solve_1(root.left)
    return root


# 2. Iterative BFS  |  time O(n), space O(w)  |  way: trees
# A queue avoids the recursion limit on very deep trees.
def solve_2(root):
    q = deque([root] if root else [])
    while q:
        node = q.popleft()
        node.left, node.right = node.right, node.left
        q.extend(c for c in (node.left, node.right) if c)
    return root


if __name__ == "__main__":
    assert same(solve_1(T(4,2,7,1,3)), ([4,7,2,None,None,3,1]), '')
    assert same(solve_2(T(4,2,7,1,3)), ([4,7,2,None,None,3,1]), '')
    assert same(solve_1(T()), ([]), '')
    assert same(solve_2(T()), ([]), '')
    print("all approaches pass")
