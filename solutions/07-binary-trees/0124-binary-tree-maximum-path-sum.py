"""124. Binary Tree Maximum Path Sum  (Hard)
https://leetcode.com/problems/binary-tree-maximum-path-sum/

Pattern: A node may bend the path once, but can only pass one side up to its parent.
Trap:    Drop negative sides with max(0, …); start best at the lowest value.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Best downward path everywhere  |  time O(n²), space O(h)  |  way: trees
# Recompute the downward gain at each node.
def solve_1(root):
    def gain(n):
        return max(0, n.val + max(gain(n.left), gain(n.right))) if n else 0
    if not root:
        return -inf
    bend = root.val + gain(root.left) + gain(root.right)
    return max(bend, solve_1(root.left), solve_1(root.right))


# 2. One DFS  |  time O(n), space O(h)  |  way: trees
# Update the bend answer while returning the one-sided gain.
def solve_2(root):
    best = -inf
    def gain(n):
        nonlocal best
        if not n:
            return 0
        l, r = max(0, gain(n.left)), max(0, gain(n.right))
        best = max(best, n.val + l + r)
        return n.val + max(l, r)
    gain(root)
    return best


if __name__ == "__main__":
    assert same(solve_1(T(-10,9,20,None,None,15,7)), (42), '')
    assert same(solve_2(T(-10,9,20,None,None,15,7)), (42), '')
    assert same(solve_1(T(-3)), (-3), '')
    assert same(solve_2(T(-3)), (-3), '')
    print("all approaches pass")
