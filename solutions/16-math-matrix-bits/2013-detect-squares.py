"""2013. Detect Squares  (Medium)
https://leetcode.com/problems/detect-squares/

Pattern: Choose the diagonal point; the other two corners are then fixed.
Trap:    Count duplicates by multiplying, and skip zero-size squares.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Check stored points  |  time O(points), space O(points)  |  way: hash map
# Every stored point could be the diagonal.
class Solve1:
    def __init__(self):
        self.pts, self.count = [], Counter()
    def add(self, p):
        self.pts.append(p)
        self.count[tuple(p)] += 1
    def count_(self, p):
        x, y = p
        return sum(self.count[(a, y)] * self.count[(x, b)]
                   for a, b in self.pts if a != x and abs(a - x) == abs(b - y))


# 2. Only the same column  |  time O(points in the column), space O(points)  |  way: hash map
# A same-column point fixes the side length; then test left and right.
class Solve2:
    def __init__(self):
        self.col = defaultdict(Counter)
    def add(self, p):
        self.col[p[0]][p[1]] += 1
    def count_(self, p):
        x, y = p
        total = 0
        for b, n in list(self.col[x].items()):
            d = b - y
            if d:
                for a in (x + d, x - d):
                    if a in self.col:
                        total += n * self.col[a][y] * self.col[a][b]
        return total


if __name__ == "__main__":
    init, ops = [],[("add",[3,10]),("add",[11,2]),("add",[3,2]),("count_",[11,10]),("add",[11,2]),("count_",[11,10])]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,1,None,2]
    init, ops = [],[("add",[3,10]),("add",[11,2]),("add",[3,2]),("count_",[11,10]),("add",[11,2]),("count_",[11,10])]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,1,None,2]
    print("all approaches pass")
