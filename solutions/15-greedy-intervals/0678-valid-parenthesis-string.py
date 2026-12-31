"""678. Valid Parenthesis String  (Medium)
https://leetcode.com/problems/valid-parenthesis-string/

Pattern: Track the range of possible open brackets instead of one number.
Trap:    low never goes below 0; high below 0 means failure.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Two stacks  |  time O(n), space O(n)  |  way: stack
# Match ")" with "(" first, then with "*"; leftovers need a later star.
def solve_1(s):
    opens, stars = [], []
    for i, ch in enumerate(s):
        if ch == "(":
            opens.append(i)
        elif ch == "*":
            stars.append(i)
        elif opens:
            opens.pop()
        elif stars:
            stars.pop()
        else:
            return False
    while opens and stars:
        if opens.pop() > stars.pop():
            return False
    return not opens


# 2. Greedy range  |  time O(n), space O(1)  |  way: greedy
# A star makes the range wider: −1, 0 or +1.
def solve_2(s):
    low = high = 0
    for ch in s:
        low += 1 if ch == "(" else -1
        high += -1 if ch == ")" else 1
        if high < 0:
            return False
        low = max(low, 0)
    return low == 0


if __name__ == "__main__":
    assert same(solve_1("(*))"), (True), '')
    assert same(solve_2("(*))"), (True), '')
    assert same(solve_1("("), (False), '')
    assert same(solve_2("("), (False), '')
    assert same(solve_1("*("), (False), '')
    assert same(solve_2("*("), (False), '')
    print("all approaches pass")
