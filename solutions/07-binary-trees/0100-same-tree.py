"""100. Same Tree  (Easy)
https://leetcode.com/problems/same-tree/

Pattern: Same value here, same left, same right.
Trap:    Handle "one is empty" before reading .val.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Recursive  |  time O(n), space O(h)  |  way: trees
# Compare node by node.
def solve_1(p, q):
    if not p or not q:
        return p is q
    return p.val == q.val and solve_1(p.left, q.left) and solve_1(p.right, q.right)


# 2. Iterative pairs  |  time O(n), space O(w)  |  way: trees
# Keep a stack of pairs to compare.
def solve_2(p, q):
    stack = [(p, q)]
    while stack:
        a, b = stack.pop()
        if not a and not b:
            continue
        if not a or not b or a.val != b.val:
            return False
        stack += [(a.left, b.left), (a.right, b.right)]
    return True


if __name__ == "__main__":
    assert same(solve_1(T(1,2,3),T(1,2,3)), (True), '')
    assert same(solve_2(T(1,2,3),T(1,2,3)), (True), '')
    assert same(solve_1(T(1,2),T(1,None,2)), (False), '')
    assert same(solve_2(T(1,2),T(1,None,2)), (False), '')
    print("all approaches pass")
