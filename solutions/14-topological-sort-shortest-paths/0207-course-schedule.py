"""207. Course Schedule  (Medium)
https://leetcode.com/problems/course-schedule/

Pattern: You can finish exactly when the prerequisite graph has no cycle.
Trap:    Three states in DFS: new, in progress, done.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS cycle check  |  time O(V + E), space O(V + E)  |  way: graphs
# Reaching a node that is still in progress means a cycle.
def solve_1(n, pre):
    g = defaultdict(list)
    for a, b in pre:
        g[a].append(b)
    state = [0] * n
    def ok(x):
        if state[x]:
            return state[x] == 2
        state[x] = 1
        if not all(ok(y) for y in g[x]):
            return False
        state[x] = 2
        return True
    return all(ok(x) for x in range(n))


# 2. Kahn's algorithm  |  time O(V + E), space O(V + E)  |  way: topological sort
# Repeatedly take courses with nothing left to wait for.
def solve_2(n, pre):
    g, waiting = defaultdict(list), [0] * n
    for a, b in pre:
        g[b].append(a)
        waiting[a] += 1
    q = deque(i for i in range(n) if waiting[i] == 0)
    done = 0
    while q:
        x = q.popleft()
        done += 1
        for y in g[x]:
            waiting[y] -= 1
            if waiting[y] == 0:
                q.append(y)
    return done == n


if __name__ == "__main__":
    assert same(solve_1(3,[[1,0],[2,1]]), (True), '')
    assert same(solve_2(3,[[1,0],[2,1]]), (True), '')
    assert same(solve_1(2,[[1,0],[0,1]]), (False), '')
    assert same(solve_2(2,[[1,0],[0,1]]), (False), '')
    print("all approaches pass")
