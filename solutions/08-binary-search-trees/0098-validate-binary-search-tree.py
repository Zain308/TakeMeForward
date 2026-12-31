"""98. Validate Binary Search Tree  (Medium)
https://leetcode.com/problems/validate-binary-search-tree/

Pattern: Every node must fit inside a range inherited from all its ancestors.
Trap:    Comparing only with the direct children is the classic mistake.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Inorder is sorted  |  time O(n), space O(n)  |  way: binary search trees
# Collect inorder and check it strictly increases.
def solve_1(root):
    vals = []
    def go(n):
        if n:
            go(n.left)
            vals.append(n.val)
            go(n.right)
    go(root)
    return all(a < b for a, b in zip(vals, vals[1:]))


# 2. Pass a range down  |  time O(n), space O(h)  |  way: binary search trees
# No list, and it stops at the first bad node.
def solve_2(root, low=-inf, high=inf):
    if not root:
        return True
    if not low < root.val < high:
        return False
    return solve_2(root.left, low, root.val) and solve_2(root.right, root.val, high)


if __name__ == "__main__":
    assert same(solve_1(T(5,1,7,None,None,4,8)), (False), '')
    assert same(solve_2(T(5,1,7,None,None,4,8)), (False), '')
    assert same(solve_1(T(2,1,3)), (True), '')
    assert same(solve_2(T(2,1,3)), (True), '')
    print("all approaches pass")
