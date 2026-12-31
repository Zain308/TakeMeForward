"""210. Course Schedule II  (Medium)
https://leetcode.com/problems/course-schedule-ii/

Pattern: The order in which courses become free is the answer.
Trap:    Return an empty list when a cycle remains.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Kahn's algorithm  |  time O(V + E), space O(V + E)  |  way: topological sort
# Record the order while removing free courses.
def solve_1(n, pre):
    g, waiting = defaultdict(list), [0] * n
    for a, b in pre:
        g[b].append(a)
        waiting[a] += 1
    order = [i for i in range(n) if waiting[i] == 0]
    for x in order:
        for y in g[x]:
            waiting[y] -= 1
            if waiting[y] == 0:
                order.append(y)
    return order if len(order) == n else []


# 2. DFS postorder  |  time O(V + E), space O(V + E)  |  way: graphs
# A course is added after everything it needs.
def solve_2(n, pre):
    g = defaultdict(list)
    for a, b in pre:
        g[a].append(b)
    state, order = [0] * n, []
    def visit(x):
        if state[x]:
            return state[x] == 2
        state[x] = 1
        for y in g[x]:
            if not visit(y):
                return False
        state[x] = 2
        order.append(x)
        return True
    return order if all(visit(x) for x in range(n)) else []


if __name__ == "__main__":
    assert same(solve_1(3,[[1,0],[2,1]]), ([0,1,2]), '')
    assert same(solve_2(3,[[1,0],[2,1]]), ([0,1,2]), '')
    assert same(solve_1(2,[[1,0],[0,1]]), ([]), '')
    assert same(solve_2(2,[[1,0],[0,1]]), ([]), '')
    print("all approaches pass")
