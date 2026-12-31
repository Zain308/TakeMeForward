"""1584. Min Cost to Connect All Points  (Medium)
https://leetcode.com/problems/min-cost-to-connect-all-points/

Pattern: Connect everything with the least total cost: a minimum spanning tree.
Trap:    Distance is |x1 − x2| + |y1 − y2|.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Kruskal  |  time O(n² log n), space O(n²)  |  way: union find
# Take the cheapest edges that do not close a cycle.
def solve_1(pts):
    n = len(pts)
    edges = sorted((abs(pts[i][0] - pts[j][0]) + abs(pts[i][1] - pts[j][1]), i, j)
                   for i in range(n) for j in range(i))
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    cost = 0
    for w, a, b in edges:
        if find(a) != find(b):
            parent[find(a)] = find(b)
            cost += w
    return cost


# 2. Prim without a heap  |  time O(n²), space O(n)  |  way: minimum spanning tree
# Every pair is an edge, so a plain array beats a heap.
def solve_2(pts):
    n, cost, cur = len(pts), 0, 0
    dist = {i: inf for i in range(1, n)}
    while dist:
        for i in dist:
            d = abs(pts[i][0] - pts[cur][0]) + abs(pts[i][1] - pts[cur][1])
            dist[i] = min(dist[i], d)
        cur = min(dist, key=dist.get)
        cost += dist.pop(cur)
    return cost


if __name__ == "__main__":
    assert same(solve_1([[0,0],[2,2],[3,10],[5,2],[7,0]]), (20), '')
    assert same(solve_2([[0,0],[2,2],[3,10],[5,2],[7,0]]), (20), '')
    assert same(solve_1([[0,0]]), (0), '')
    assert same(solve_2([[0,0]]), (0), '')
    print("all approaches pass")
