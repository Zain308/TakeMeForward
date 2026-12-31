"""543. Diameter of Binary Tree  (Easy)
https://leetcode.com/problems/diameter-of-binary-tree/

Pattern: The longest path through a node = left height + right height.
Trap:    The answer may not pass through the root.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Height at every node  |  time O(n²), space O(h)  |  way: trees
# Recalculate heights again and again.
def solve_1(root):
    def height(n):
        return 1 + max(height(n.left), height(n.right)) if n else 0
    if not root:
        return 0
    through = height(root.left) + height(root.right)
    return max(through, solve_1(root.left), solve_1(root.right))


# 2. One DFS  |  time O(n), space O(h)  |  way: trees
# Return the height upward and update the best on the way.
def solve_2(root):
    best = 0
    def height(n):
        nonlocal best
        if not n:
            return 0
        l, r = height(n.left), height(n.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best


if __name__ == "__main__":
    assert same(solve_1(T(1,2,3,4,5)), (3), '')
    assert same(solve_2(T(1,2,3,4,5)), (3), '')
    assert same(solve_1(T(1,2)), (1), '')
    assert same(solve_2(T(1,2)), (1), '')
    print("all approaches pass")
