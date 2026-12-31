"""20. Valid Parentheses  (Easy)
https://leetcode.com/problems/valid-parentheses/

Pattern: The most recent open bracket must close first: that is a stack.
Trap:    An empty stack on a closing bracket is invalid, and leftovers at the end are too.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Keep deleting pairs  |  time O(n²), space O(n)  |  way: strings
# Remove (), [], {} until nothing changes.
def solve_1(s):
    prev = None
    while s != prev:
        prev = s
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""


# 2. Stack  |  time O(n), space O(n)  |  way: stack
# Push opens, match closes against the top.
def solve_2(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return False
        else:
            stack.append(ch)
    return not stack


if __name__ == "__main__":
    assert same(solve_1("([]{})"), (True), '')
    assert same(solve_2("([]{})"), (True), '')
    assert same(solve_1("([)]"), (False), '')
    assert same(solve_2("([)]"), (False), '')
    assert same(solve_1("]"), (False), '')
    assert same(solve_2("]"), (False), '')
    print("all approaches pass")
