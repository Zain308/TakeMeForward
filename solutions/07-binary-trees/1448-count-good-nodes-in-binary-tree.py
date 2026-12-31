"""1448. Count Good Nodes in Binary Tree  (Medium)
https://leetcode.com/problems/count-good-nodes-in-binary-tree/

Pattern: Carry the biggest value on the path down.
Trap:    Equal to the maximum still counts as good.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive DFS  |  time O(n), space O(h)  |  way: trees
# Pass the path maximum as a parameter.
def solve_1(root):
    def go(n, high):
        if not n:
            return 0
        high = max(high, n.val)
        return (n.val == high) + go(n.left, high) + go(n.right, high)
    return go(root, root.val)


# 2. Iterative stack  |  time O(n), space O(h)  |  way: trees
# Store (node, maximum so far) on your own stack.
def solve_2(root):
    stack, good = [(root, root.val)], 0
    while stack:
        n, high = stack.pop()
        if n.val >= high:
            good += 1
        for c in (n.left, n.right):
            if c:
                stack.append((c, max(high, n.val)))
    return good


if __name__ == "__main__":
    assert same(solve_1(T(3,1,4,3,None,1,5)), (4), '')
    assert same(solve_2(T(3,1,4,3,None,1,5)), (4), '')
    assert same(solve_1(T(1)), (1), '')
    assert same(solve_2(T(1)), (1), '')
    print("all approaches pass")
