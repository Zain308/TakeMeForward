"""208. Implement Trie (Prefix Tree)  (Medium)
https://leetcode.com/problems/implement-trie-prefix-tree/

Pattern: Words share their common prefixes as one path.
Trap:    search needs an end mark; startsWith does not.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Set of words  |  time O(n · L) prefix, space O(n · L)  |  way: hash set
# Search is easy, prefix search is slow.
class Solve1:
    def __init__(self):
        self.words = set()
    def insert(self, w):
        self.words.add(w)
    def search(self, w):
        return w in self.words
    def startsWith(self, p):
        return any(w.startswith(p) for w in self.words)


# 2. Trie of dictionaries  |  time O(L) each, space O(total letters)  |  way: tries
# The cost depends only on the word's length, not on how many words you hold.
class Solve2:
    def __init__(self):
        self.root = {}
    def insert(self, w):
        node = self.root
        for ch in w:
            node = node.setdefault(ch, {})
        node["end"] = True
    def _walk(self, w):
        node = self.root
        for ch in w:
            if ch not in node:
                return None
            node = node[ch]
        return node
    def search(self, w):
        node = self._walk(w)
        return node is not None and "end" in node
    def startsWith(self, p):
        return self._walk(p) is not None


if __name__ == "__main__":
    init, ops = [],[("insert","apple"),("search","apple"),("search","app"),("startsWith","app"),("insert","app"),("search","app")]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,True,False,True,None,True]
    init, ops = [],[("insert","apple"),("search","apple"),("search","app"),("startsWith","app"),("insert","app"),("search","app")]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,True,False,True,None,True]
    print("all approaches pass")
