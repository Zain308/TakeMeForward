"""127. Word Ladder  (Hard)
https://leetcode.com/problems/word-ladder/

Pattern: Words are nodes, one-letter changes are edges, BFS gives the shortest path.
Trap:    Count words, not steps: start at 1.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. BFS with patterns  |  time O(n · L²), space O(n · L²)  |  way: graphs
# Bucket words by patterns such as h*t to find neighbours quickly.
def solve_1(begin, end, words):
    if end not in words:
        return 0
    bucket = defaultdict(list)
    for w in words:
        for i in range(len(w)):
            bucket[w[:i] + "*" + w[i + 1:]].append(w)
    q, seen = deque([(begin, 1)]), {begin}
    while q:
        w, steps = q.popleft()
        if w == end:
            return steps
        for i in range(len(w)):
            for n in bucket[w[:i] + "*" + w[i + 1:]]:
                if n not in seen:
                    seen.add(n)
                    q.append((n, steps + 1))
    return 0


# 2. Bidirectional BFS  |  time O(n · L · 26), space O(n)  |  way: graphs
# Search from both ends and always grow the smaller side. Two small circles beat one big one.
def solve_2(begin, end, words):
    left = set(words)
    if end not in left:
        return 0
    a, b, steps = {begin}, {end}, 1
    while a and b:
        if len(a) > len(b):
            a, b = b, a
        steps += 1
        nxt = set()
        for w in a:
            for i in range(len(w)):
                for ch in "abcdefghijklmnopqrstuvwxyz":
                    n = w[:i] + ch + w[i + 1:]
                    if n in b:
                        return steps
                    if n in left:
                        left.remove(n)
                        nxt.add(n)
        a = nxt
    return 0


if __name__ == "__main__":
    assert same(solve_1("hit","cog",["hot","dot","dog","lot","log","cog"]), (5), '')
    assert same(solve_2("hit","cog",["hot","dot","dog","lot","log","cog"]), (5), '')
    assert same(solve_1("hit","cog",["hot"]), (0), '')
    assert same(solve_2("hit","cog",["hot"]), (0), '')
    print("all approaches pass")
