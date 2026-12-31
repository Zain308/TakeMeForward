"""146. LRU Cache  (Medium)
https://leetcode.com/problems/lru-cache/

Pattern: A hash map finds the node; a doubly linked list keeps the use order.
Trap:    get also counts as "used", so it must move the key too.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. OrderedDict  |  time O(1) each, space O(capacity)  |  way: hash map
# Python's OrderedDict already is a map plus a linked list.
class Solve1:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]
    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)


# 2. Map + doubly linked list  |  time O(1) each, space O(capacity)  |  way: linked list
# The version interviewers want: you build the order yourself.
class DNode2:
    def __init__(self, k=0, v=0):
        self.k, self.v, self.prev, self.next = k, v, None, None
class Solve2:
    def __init__(self, capacity):
        self.cap, self.map = capacity, {}
        self.old, self.new = DNode2(), DNode2()
        self.old.next, self.new.prev = self.new, self.old
    def _remove(self, n):
        n.prev.next, n.next.prev = n.next, n.prev
    def _add(self, n):
        last = self.new.prev
        last.next = self.new.prev = n
        n.prev, n.next = last, self.new
    def get(self, key):
        if key not in self.map:
            return -1
        n = self.map[key]
        self._remove(n)
        self._add(n)
        return n.v
    def put(self, key, value):
        if key in self.map:
            self._remove(self.map[key])
        n = self.map[key] = DNode2(key, value)
        self._add(n)
        if len(self.map) > self.cap:
            lru = self.old.next
            self._remove(lru)
            del self.map[lru.k]


if __name__ == "__main__":
    init, ops = [2],[("put",1,1),("put",2,2),("get",1),("put",3,3),("get",2),("get",3)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,1,None,-1,3]
    init, ops = [2],[("put",1,1),("put",2,2),("get",1),("put",3,3),("get",2),("get",3)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,1,None,-1,3]
    print("all approaches pass")
