"""133. Clone Graph  (Medium)
https://leetcode.com/problems/clone-graph/

Pattern: Map each original node to its copy; the map also stops infinite loops.
Trap:    Save the copy in the map before visiting neighbours.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. DFS  |  time O(V + E), space O(V)  |  way: graphs
# Copy the node, then copy its neighbours recursively.
def solve_1(node):
    copy = {}
    def go(n):
        if n in copy:
            return copy[n]
        copy[n] = GNode(n.val)
        copy[n].neighbors = [go(x) for x in n.neighbors]
        return copy[n]
    return go(node) if node else None


# 2. BFS  |  time O(V + E), space O(V)  |  way: graphs
# The same map with a queue.
def solve_2(node):
    if not node:
        return None
    copy, q = {node: GNode(node.val)}, deque([node])
    while q:
        n = q.popleft()
        for x in n.neighbors:
            if x not in copy:
                copy[x] = GNode(x.val)
                q.append(x)
            copy[n].neighbors.append(copy[x])
    return copy[node]


if __name__ == "__main__":
    assert same(solve_1(G([[2,4],[1,3],[2,4],[1,3]])), ([[2,4],[1,3],[2,4],[1,3]]), 'graph')
    assert same(solve_2(G([[2,4],[1,3],[2,4],[1,3]])), ([[2,4],[1,3],[2,4],[1,3]]), 'graph')
    print("all approaches pass")
