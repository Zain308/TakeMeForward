"""110. Balanced Binary Tree  (Easy)
https://leetcode.com/problems/balanced-binary-tree/

Pattern: Heights of the two sides may differ by at most 1 at every node.
Trap:    Checking only the root is not enough.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Top down  |  time O(n²), space O(h)  |  way: trees
# Compute heights at each node separately.
def solve_1(root):
    def height(n):
        return 1 + max(height(n.left), height(n.right)) if n else 0
    if not root:
        return True
    if abs(height(root.left) - height(root.right)) > 1:
        return False
    return solve_1(root.left) and solve_1(root.right)


# 2. Bottom up  |  time O(n), space O(h)  |  way: trees
# Return −1 as "already broken" so each node is visited once.
def solve_2(root):
    def height(n):
        if not n:
            return 0
        l, r = height(n.left), height(n.right)
        if l < 0 or r < 0 or abs(l - r) > 1:
            return -1
        return 1 + max(l, r)
    return height(root) >= 0


if __name__ == "__main__":
    assert same(solve_1(T(1,2,2,3,None,None,None,4)), (False), '')
    assert same(solve_2(T(1,2,2,3,None,None,None,4)), (False), '')
    assert same(solve_1(T(3,9,20,None,None,15,7)), (True), '')
    assert same(solve_2(T(3,9,20,None,None,15,7)), (True), '')
    print("all approaches pass")
