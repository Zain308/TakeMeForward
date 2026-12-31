"""787. Cheapest Flights Within K Stops  (Medium)
https://leetcode.com/problems/cheapest-flights-within-k-stops/

Pattern: k stops means at most k + 1 flights.
Trap:    Copy the prices each round, or one round uses two flights.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Bellman-Ford, k + 1 rounds  |  time O(k · E), space O(V)  |  way: shortest paths
# Each round allows one more flight.
def solve_1(n, flights, src, dst, k):
    cost = [inf] * n
    cost[src] = 0
    for _ in range(k + 1):
        nxt = cost[:]
        for u, v, w in flights:
            nxt[v] = min(nxt[v], cost[u] + w)
        cost = nxt
    return cost[dst] if cost[dst] < inf else -1


# 2. BFS by number of flights  |  time O(k · E), space O(V + E)  |  way: graphs
# Only expand cities whose price improved in the last round.
def solve_2(n, flights, src, dst, k):
    g = defaultdict(list)
    for u, v, w in flights:
        g[u].append((v, w))
    best, level = {src: 0}, {src: 0}
    for _ in range(k + 1):
        nxt = {}
        for u, c in level.items():
            for v, w in g[u]:
                if c + w < best.get(v, inf):
                    best[v] = nxt[v] = c + w
        level = nxt
    return best.get(dst, -1)


if __name__ == "__main__":
    assert same(solve_1(3,[[0,1,100],[1,2,100],[0,2,500]],0,2,1), (200), '')
    assert same(solve_2(3,[[0,1,100],[1,2,100],[0,2,500]],0,2,1), (200), '')
    assert same(solve_1(3,[[0,1,100],[1,2,100],[0,2,500]],0,2,0), (500), '')
    assert same(solve_2(3,[[0,1,100],[1,2,100],[0,2,500]],0,2,0), (500), '')
    print("all approaches pass")
