"""105. Construct Binary Tree from Preorder and Inorder Traversal  (Medium)
https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/

Pattern: Preorder gives the root; its position in inorder splits left from right.
Trap:    Build left before right, because preorder lists left first.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Slicing  |  time O(n²), space O(n²)  |  way: trees
# Clear, but copies lists and searches each time.
def solve_1(pre, ino):
    if not pre:
        return None
    mid = ino.index(pre[0])
    return TreeNode(pre[0], solve_1(pre[1:mid + 1], ino[:mid]), solve_1(pre[mid + 1:], ino[mid + 1:]))


# 2. Index map  |  time O(n), space O(n)  |  way: trees
# A map finds the split in O(1), and indexes replace slices.
def solve_2(pre, ino):
    where = {v: i for i, v in enumerate(ino)}
    order = iter(pre)
    def build(l, r):
        if l > r:
            return None
        node = TreeNode(next(order))
        mid = where[node.val]
        node.left = build(l, mid - 1)
        node.right = build(mid + 1, r)
        return node
    return build(0, len(ino) - 1)


if __name__ == "__main__":
    assert same(solve_1([3,9,20,15,7],[9,3,15,20,7]), ([3,9,20,None,None,15,7]), '')
    assert same(solve_2([3,9,20,15,7],[9,3,15,20,7]), ([3,9,20,None,None,15,7]), '')
    assert same(solve_1([1],[1]), ([1]), '')
    assert same(solve_2([1],[1]), ([1]), '')
    print("all approaches pass")
