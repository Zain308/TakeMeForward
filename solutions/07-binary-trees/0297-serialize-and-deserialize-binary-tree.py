"""297. Serialize and Deserialize Binary Tree  (Hard)
https://leetcode.com/problems/serialize-and-deserialize-binary-tree/

Pattern: Write empty children too; then one traversal is enough to rebuild.
Trap:    Negative and multi-digit values need a separator.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Preorder DFS  |  time O(n), space O(n)  |  way: trees
# Root, left, right with # for empty. Reading back follows the same order.
class Solve1:
    def serialize(self, root):
        if not root:
            return "#"
        return f"{root.val},{self.serialize(root.left)},{self.serialize(root.right)}"
    def deserialize(self, data):
        vals = iter(data.split(","))
        def build():
            v = next(vals)
            if v == "#":
                return None
            return TreeNode(int(v), build(), build())
        return build()


# 2. Level order BFS  |  time O(n), space O(n)  |  way: trees
# The format LeetCode itself prints; no recursion depth problem.
class Solve2:
    def serialize(self, root):
        out, q = [], deque([root])
        while q:
            n = q.popleft()
            out.append(str(n.val) if n else "#")
            if n:
                q += [n.left, n.right]
        return ",".join(out)
    def deserialize(self, data):
        vals = data.split(",")
        if vals[0] == "#":
            return None
        root = TreeNode(int(vals[0]))
        q, i = deque([root]), 1
        while q:
            n = q.popleft()
            for side in ("left", "right"):
                if vals[i] != "#":
                    child = TreeNode(int(vals[i]))
                    setattr(n, side, child)
                    q.append(child)
                i += 1
        return root


if __name__ == "__main__":
    assert same(Solve1().deserialize(Solve1().serialize(T(1,2,3,None,None,-4,5))), [1,2,3,None,None,-4,5])
    assert same(Solve2().deserialize(Solve2().serialize(T(1,2,3,None,None,-4,5))), [1,2,3,None,None,-4,5])
    assert same(Solve1().deserialize(Solve1().serialize(T())), [])
    assert same(Solve2().deserialize(Solve2().serialize(T())), [])
    print("all approaches pass")
