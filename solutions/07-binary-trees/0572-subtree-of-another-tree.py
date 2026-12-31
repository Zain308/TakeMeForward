"""572. Subtree of Another Tree  (Easy)
https://leetcode.com/problems/subtree-of-another-tree/

Pattern: At each node ask "is this the same tree?".
Trap:    In the string version, mark empty children and separate values clearly.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Same-tree at every node  |  time O(m · n), space O(h)  |  way: trees
# Reuse the same-tree check.
def solve_1(root, sub):
    def same(a, b):
        if not a or not b:
            return a is b
        return a.val == b.val and same(a.left, b.left) and same(a.right, b.right)
    if not root:
        return sub is None
    return same(root, sub) or solve_1(root.left, sub) or solve_1(root.right, sub)


# 2. Serialize and search  |  time O(m + n) typical, space O(m + n)  |  way: strings
# Turn both trees into text; a subtree becomes a substring.
def solve_2(root, sub):
    def text(n):
        return f"^{n.val}{text(n.left)}{text(n.right)}" if n else "#"
    return text(sub) in text(root)


if __name__ == "__main__":
    assert same(solve_1(T(3,4,5,1,2),T(4,1,2)), (True), '')
    assert same(solve_2(T(3,4,5,1,2),T(4,1,2)), (True), '')
    assert same(solve_1(T(12),T(2)), (False), '')
    assert same(solve_2(T(12),T(2)), (False), '')
    print("all approaches pass")
