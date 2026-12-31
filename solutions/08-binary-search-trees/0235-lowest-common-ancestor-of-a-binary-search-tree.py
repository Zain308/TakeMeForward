"""235. Lowest Common Ancestor of a Binary Search Tree  (Medium)
https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/

Pattern: The answer is the first node where p and q go different ways.
Trap:    A node can be its own ancestor.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Any binary tree  |  time O(n), space O(h)  |  way: trees
# Ignores the ordering; works on every tree.
def solve_1(root, p, q):
    if not root or root.val in (p.val, q.val):
        return root
    l, r = solve_1(root.left, p, q), solve_1(root.right, p, q)
    return root if l and r else l or r


# 2. Use the BST order  |  time O(h), space O(1)  |  way: binary search trees
# Both smaller → left, both bigger → right, otherwise you found it.
def solve_2(root, p, q):
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.left
        elif p.val > root.val and q.val > root.val:
            root = root.right
        else:
            return root


if __name__ == "__main__":
    assert same(solve_1(T(6,2,8,0,4,7,9),TreeNode(0),TreeNode(4)), (2), 'lca')
    assert same(solve_2(T(6,2,8,0,4,7,9),TreeNode(0),TreeNode(4)), (2), 'lca')
    assert same(solve_1(T(6,2,8),TreeNode(2),TreeNode(6)), (6), 'lca')
    assert same(solve_2(T(6,2,8),TreeNode(2),TreeNode(6)), (6), 'lca')
    print("all approaches pass")
