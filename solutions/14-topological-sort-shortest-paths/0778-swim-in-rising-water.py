"""778. Swim in Rising Water  (Hard)
https://leetcode.com/problems/swim-in-rising-water/

Pattern: Minimise the highest cell on the path.
Trap:    The cost is max(cells), not the sum.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Binary search the time  |  time O(n² log n), space O(n²)  |  way: binary search
# Can I cross at time t? Yes stays yes, so binary search t.
def solve_1(g):
    n = len(g)
    def cross(t):
        if g[0][0] > t:
            return False
        seen, stack = {(0, 0)}, [(0, 0)]
        while stack:
            r, c = stack.pop()
            if r == c == n - 1:
                return True
            for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= x < n and 0 <= y < n and (x, y) not in seen and g[x][y] <= t:
                    seen.add((x, y))
                    stack.append((x, y))
        return False
    l, r = 0, n * n - 1
    while l < r:
        mid = (l + r) // 2
        if cross(mid):
            r = mid
        else:
            l = mid + 1
    return l


# 2. Dijkstra on the maximum  |  time O(n² log n), space O(n²)  |  way: shortest paths
# Always step to the lowest reachable cell and remember the highest one used.
def solve_2(g):
    n = len(g)
    heap, seen, time = [(g[0][0], 0, 0)], {(0, 0)}, 0
    while heap:
        h, r, c = heapq.heappop(heap)
        time = max(time, h)
        if r == c == n - 1:
            return time
        for x, y in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= x < n and 0 <= y < n and (x, y) not in seen:
                seen.add((x, y))
                heapq.heappush(heap, (g[x][y], x, y))


if __name__ == "__main__":
    assert same(solve_1([[0,2],[1,3]]), (3), '')
    assert same(solve_2([[0,2],[1,3]]), (3), '')
    assert same(solve_1([[0]]), (0), '')
    assert same(solve_2([[0]]), (0), '')
    print("all approaches pass")
