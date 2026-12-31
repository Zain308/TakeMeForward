"""104. Maximum Depth of Binary Tree  (Easy)
https://leetcode.com/problems/maximum-depth-of-binary-tree/

Pattern: Depth = 1 + the deeper child.
Trap:    An empty tree has depth 0.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive DFS  |  time O(n), space O(h)  |  way: trees
# Ask each child for its depth.
def solve_1(root):
    if not root:
        return 0
    return 1 + max(solve_1(root.left), solve_1(root.right))


# 2. Level by level  |  time O(n), space O(w)  |  way: trees
# Count how many levels BFS processes.
def solve_2(root):
    level, depth = [root] if root else [], 0
    while level:
        depth += 1
        level = [c for n in level for c in (n.left, n.right) if c]
    return depth


if __name__ == "__main__":
    assert same(solve_1(T(3,9,20,None,None,15,7)), (3), '')
    assert same(solve_2(T(3,9,20,None,None,15,7)), (3), '')
    assert same(solve_1(T()), (0), '')
    assert same(solve_2(T()), (0), '')
    print("all approaches pass")
