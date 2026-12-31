"""684. Redundant Connection  (Medium)
https://leetcode.com/problems/redundant-connection/

Pattern: The first edge that joins two already-connected nodes closes the cycle.
Trap:    Compare roots, not direct parents.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS before each edge  |  time O(n²), space O(n)  |  way: graphs
# Is there already a path between the two ends?
def solve_1(edges):
    g = defaultdict(set)
    def path(a, b, seen):
        if a == b:
            return True
        seen.add(a)
        return any(path(x, b, seen) for x in g[a] if x not in seen)
    for a, b in edges:
        if path(a, b, set()):
            return [a, b]
        g[a].add(b)
        g[b].add(a)


# 2. Union find  |  time O(n α(n)), space O(n)  |  way: union find
# "Are they connected?" becomes almost constant time.
def solve_2(edges):
    parent = list(range(len(edges) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb


if __name__ == "__main__":
    assert same(solve_1([[1,2],[1,3],[2,3]]), ([2,3]), '')
    assert same(solve_2([[1,2],[1,3],[2,3]]), ([2,3]), '')
    assert same(solve_1([[1,2],[2,3],[3,4],[1,4],[1,5]]), ([1,4]), '')
    assert same(solve_2([[1,2],[2,3],[3,4],[1,4],[1,5]]), ([1,4]), '')
    print("all approaches pass")
