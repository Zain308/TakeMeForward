"""17. Letter Combinations of a Phone Number  (Medium)
https://leetcode.com/problems/letter-combinations-of-a-phone-number/

Pattern: One digit = one position with 3 or 4 choices.
Trap:    Empty input must return an empty list.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Backtracking  |  time O(n · 4ⁿ), space O(n)  |  way: backtracking
# Choose a letter for each digit.
def solve_1(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    out = []
    def go(i, cur):
        if i == len(digits):
            out.append(cur)
            return
        for ch in keys[digits[i]]:
            go(i + 1, cur + ch)
    if digits:
        go(0, "")
    return out


# 2. Build level by level  |  time O(n · 4ⁿ), space O(4ⁿ)  |  way: arrays
# Extend every partial word by each letter of the next digit.
def solve_2(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    out = [""] if digits else []
    for d in digits:
        out = [w + ch for w in out for ch in keys[d]]
    return out


if __name__ == "__main__":
    assert same(solve_1("23"), (["ad","ae","af","bd","be","bf","cd","ce","cf"]), 'sorted')
    assert same(solve_2("23"), (["ad","ae","af","bd","be","bf","cd","ce","cf"]), 'sorted')
    assert same(solve_1(""), ([]), 'sorted')
    assert same(solve_2(""), ([]), 'sorted')
    print("all approaches pass")
