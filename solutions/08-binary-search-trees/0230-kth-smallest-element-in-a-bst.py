"""230. Kth Smallest Element in a BST  (Medium)
https://leetcode.com/problems/kth-smallest-element-in-a-bst/

Pattern: Inorder traversal of a BST visits values in sorted order.
Trap:    Stop at the kth; do not walk the whole tree.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Full inorder list  |  time O(n), space O(n)  |  way: binary search trees
# Build the sorted list and index it.
def solve_1(root, k):
    def inorder(n):
        return inorder(n.left) + [n.val] + inorder(n.right) if n else []
    return inorder(root)[k - 1]


# 2. Iterative, stop early  |  time O(h + k), space O(h)  |  way: binary search trees
# A stack lets you stop at exactly the kth node.
def solve_2(root, k):
    stack = []
    while True:
        while root:
            stack.append(root)
            root = root.left
        root = stack.pop()
        k -= 1
        if k == 0:
            return root.val
        root = root.right


if __name__ == "__main__":
    assert same(solve_1(T(3,1,4,None,2),2), (2), '')
    assert same(solve_2(T(3,1,4,None,2),2), (2), '')
    assert same(solve_1(T(1),1), (1), '')
    assert same(solve_2(T(1),1), (1), '')
    print("all approaches pass")
