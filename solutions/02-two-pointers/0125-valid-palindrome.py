"""125. Valid Palindrome  (Easy)
https://leetcode.com/problems/valid-palindrome/

Pattern: Compare the outside characters and walk inward.
Trap:    Skipping symbols must also check l < r or you run off the string.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Clean and reverse  |  time O(n), space O(n)  |  way: strings
# Build a cleaned copy and compare it with its reverse.
def solve_1(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]


# 2. Two pointers  |  time O(n), space O(1)  |  way: two pointers
# No copy needed: skip symbols in place.
def solve_2(s):
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l, r = l + 1, r - 1
    return True


if __name__ == "__main__":
    assert same(solve_1("No, on!"), (True), '')
    assert same(solve_2("No, on!"), (True), '')
    assert same(solve_1("race a car"), (False), '')
    assert same(solve_2("race a car"), (False), '')
    print("all approaches pass")
