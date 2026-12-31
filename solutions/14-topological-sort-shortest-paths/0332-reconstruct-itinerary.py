"""332. Reconstruct Itinerary  (Hard)
https://leetcode.com/problems/reconstruct-itinerary/

Pattern: Use every ticket exactly once: an Eulerian path. Build it backwards.
Trap:    A greedy smallest-first walk can get stuck early.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Backtracking  |  time O(E^d), space O(E)  |  way: backtracking
# Try tickets in order and undo dead ends.
def solve_1(tickets):
    g = defaultdict(list)
    for a, b in sorted(tickets):
        g[a].append(b)
    path = ["JFK"]
    def go(city):
        if len(path) == len(tickets) + 1:
            return True
        for i, nxt in enumerate(list(g[city])):
            g[city].pop(i)
            path.append(nxt)
            if go(nxt):
                return True
            path.pop()
            g[city].insert(i, nxt)
        return False
    go("JFK")
    return path


# 2. Hierholzer's algorithm  |  time O(E log E), space O(E)  |  way: graphs
# Write a city down only when it has no tickets left, then reverse.
def solve_2(tickets):
    g = defaultdict(list)
    for a, b in sorted(tickets, reverse=True):
        g[a].append(b)
    out, stack = [], ["JFK"]
    while stack:
        while g[stack[-1]]:
            stack.append(g[stack[-1]].pop())
        out.append(stack.pop())
    return out[::-1]


if __name__ == "__main__":
    assert same(solve_1([["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]), (["JFK","NRT","JFK","KUL"]), '')
    assert same(solve_2([["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]), (["JFK","NRT","JFK","KUL"]), '')
    print("all approaches pass")
