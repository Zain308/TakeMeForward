"""621. Task Scheduler  (Medium)
https://leetcode.com/problems/task-scheduler/

Pattern: The most frequent task forces the gaps; everything else fills them.
Trap:    If there are enough other tasks, the answer is just len(tasks).
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Simulate with a heap  |  time O(time), space O(26)  |  way: heap
# Always run the task with most copies left; cooling tasks wait in a queue.
def solve_1(tasks, n):
    h = [-c for c in Counter(tasks).values()]
    heapq.heapify(h)
    wait, time = deque(), 0
    while h or wait:
        time += 1
        if h:
            left = heapq.heappop(h) + 1
            if left:
                wait.append((time + n, left))
        if wait and wait[0][0] == time:
            heapq.heappush(h, wait.popleft()[1])
    return time


# 2. Formula  |  time O(n), space O(26)  |  way: greedy
# Frames of n + 1 slots, plus the tasks tied for the maximum.
def solve_2(tasks, n):
    counts = Counter(tasks).values()
    most = max(counts)
    ties = sum(c == most for c in counts)
    return max(len(tasks), (most - 1) * (n + 1) + ties)


if __name__ == "__main__":
    assert same(solve_1(["A","A","A","B","B","B"],2), (8), '')
    assert same(solve_2(["A","A","A","B","B","B"],2), (8), '')
    assert same(solve_1(["A","B"],2), (2), '')
    assert same(solve_2(["A","B"],2), (2), '')
    print("all approaches pass")
