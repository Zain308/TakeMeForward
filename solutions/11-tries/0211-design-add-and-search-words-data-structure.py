"""211. Design Add and Search Words Data Structure  (Medium)
https://leetcode.com/problems/design-add-and-search-words-data-structure/

Pattern: A normal trie, but "." must try every child.
Trap:    Check the end mark only when the whole word is used.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Group by length  |  time O(n · L) search, space O(n · L)  |  way: hash map
# Compare with all words of the same length.
class Solve1:
    def __init__(self):
        self.by = defaultdict(list)
    def addWord(self, w):
        self.by[len(w)].append(w)
    def search(self, p):
        return any(all(a == "." or a == b for a, b in zip(p, w)) for w in self.by[len(p)])


# 2. Trie + DFS  |  time O(L), or O(26^dots), space O(total letters)  |  way: tries
# Only branches at dots.
class Solve2:
    def __init__(self):
        self.root = {}
    def addWord(self, w):
        node = self.root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = {}
    def search(self, p):
        def go(node, i):
            if i == len(p):
                return "$" in node
            if p[i] == ".":
                return any(go(node[ch], i + 1) for ch in node if ch != "$")
            return p[i] in node and go(node[p[i]], i + 1)
        return go(self.root, 0)


if __name__ == "__main__":
    init, ops = [],[("addWord","bad"),("addWord","dad"),("search","pad"),("search",".ad"),("search","b..")]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,False,True,True]
    init, ops = [],[("addWord","bad"),("addWord","dad"),("search","pad"),("search",".ad"),("search","b..")]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,False,True,True]
    print("all approaches pass")
