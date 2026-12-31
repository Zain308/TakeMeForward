"""150. Evaluate Reverse Polish Notation  (Medium)
https://leetcode.com/problems/evaluate-reverse-polish-notation/

Pattern: An operator always applies to the last two numbers.
Trap:    Order matters for − and ÷, and division truncates toward zero, so use int(a / b).
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Stack  |  time O(n), space O(n)  |  way: stack
# Push numbers; pop two on an operator and push the result.
def solve_1(tokens):
    stack = []
    for t in tokens:
        if t in "+-*/":
            b, a = stack.pop(), stack.pop()
            if t == "+": stack.append(a + b)
            elif t == "-": stack.append(a - b)
            elif t == "*": stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]


# 2. Recursion from the end  |  time O(n), space O(n)  |  way: recursion
# Read right to left: an operator asks for its right, then left value.
def solve_2(tokens):
    def value():
        t = tokens.pop()
        if t not in "+-*/":
            return int(t)
        b = value()
        a = value()
        return {"+": a + b, "-": a - b, "*": a * b, "/": int(a / b) if b else 0}[t]
    return value()


if __name__ == "__main__":
    assert same(solve_1(["4","13","5","/","+"]), (6), '')
    assert same(solve_2(["4","13","5","/","+"]), (6), '')
    assert same(solve_1(["2","1","+","3","*"]), (9), '')
    assert same(solve_2(["2","1","+","3","*"]), (9), '')
    print("all approaches pass")
