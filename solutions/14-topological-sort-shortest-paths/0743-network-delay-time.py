"""743. Network Delay Time  (Medium)
https://leetcode.com/problems/network-delay-time/

Pattern: Shortest time to every node, then take the largest.
Trap:    Skip heap entries for nodes you already finished.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Bellman-Ford  |  time O(V · E), space O(V)  |  way: shortest paths
# Relax every edge V − 1 times. Also handles negative weights.
def solve_1(times, n, k):
    dist = [inf] * (n + 1)
    dist[k] = 0
    for _ in range(n - 1):
        for u, v, w in times:
            dist[v] = min(dist[v], dist[u] + w)
    far = max(dist[1:])
    return far if far < inf else -1


# 2. Dijkstra  |  time O(E log V), space O(V + E)  |  way: shortest paths
# Always finish the closest node next, using a heap.
def solve_2(times, n, k):
    g = defaultdict(list)
    for u, v, w in times:
        g[u].append((v, w))
    heap, dist = [(0, k)], {}
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in g[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1


if __name__ == "__main__":
    assert same(solve_1([[2,1,1],[2,3,1],[3,4,1]],4,2), (2), '')
    assert same(solve_2([[2,1,1],[2,3,1],[3,4,1]],4,2), (2), '')
    assert same(solve_1([[1,2,1]],2,2), (-1), '')
    assert same(solve_2([[1,2,1]],2,2), (-1), '')
    print("all approaches pass")
