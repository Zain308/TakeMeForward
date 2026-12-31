"""Shared helpers for the solutions: LeetCode's node types and small builders."""
import heapq
from bisect import bisect_left, bisect_right, insort
from collections import Counter, OrderedDict, defaultdict, deque
from functools import cache
from math import inf


class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

    def __repr__(self):
        out, seen, n = [], set(), self
        while n and id(n) not in seen and len(out) < 12:
            seen.add(id(n))
            out.append(str(n.val))
            n = n.next
        return "→".join(out) + ("→…" if n else "")


class Node(ListNode):
    def __init__(self, val=0, next=None, random=None):
        self.val, self.next, self.random = val, next, random


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

    def __repr__(self):
        return f"node({self.val})"


class GNode:
    def __init__(self, val=0, neighbors=None):
        self.val, self.neighbors = val, neighbors or []

    def __repr__(self):
        return f"node({self.val})"


def L(*vals):
    """L(1, 2, 3) builds the linked list 1→2→3."""
    head = None
    for v in reversed(vals):
        head = ListNode(v, head)
    return head


def cyc(head, pos):
    """Connect the last node back to index pos."""
    nodes, n = [], head
    while n:
        nodes.append(n)
        n = n.next
    nodes[-1].next = nodes[pos]
    return head


def T(*vals):
    """T(3, 9, 20, None, None, 15, 7) builds a tree from LeetCode's level order."""
    if not vals:
        return None
    root = TreeNode(vals[0])
    q, i = deque([root]), 1
    while q and i < len(vals):
        n = q.popleft()
        for side in ("left", "right"):
            if i < len(vals) and vals[i] is not None:
                child = TreeNode(vals[i])
                setattr(n, side, child)
                q.append(child)
            i += 1
    return root


def R(pairs):
    """List with random pointers from [[value, random index], ...]."""
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        nodes[i].next = nodes[i + 1] if i + 1 < len(nodes) else None
        nodes[i].random = nodes[r] if r is not None else None
    return nodes[0] if nodes else None


def G(adj):
    """Graph from LeetCode's 1-indexed adjacency list."""
    nodes = [GNode(i + 1) for i in range(len(adj))]
    for i, ns in enumerate(adj):
        nodes[i].neighbors = [nodes[j - 1] for j in ns]
    return nodes[0] if nodes else None


def plain(x, mode=""):
    """Turn any answer into ordinary lists so answers can be compared."""
    if mode == "lca":
        return x.val
    if mode == "rand":
        nodes, n = [], x
        while n:
            nodes.append(n)
            n = n.next
        where = {id(n): i for i, n in enumerate(nodes)}
        return [[n.val, where[id(n.random)] if n.random else None] for n in nodes]
    if mode == "graph":
        seen, q = {x.val: x}, deque([x])
        while q:
            for y in q.popleft().neighbors:
                if y.val not in seen:
                    seen[y.val] = y
                    q.append(y)
        return [[y.val for y in seen[v].neighbors] for v in sorted(seen)]
    if isinstance(x, ListNode):
        out = []
        while x:
            out.append(x.val)
            x = x.next
        return out
    if isinstance(x, TreeNode):
        out, q = [], deque([x])
        while q:
            n = q.popleft()
            out.append(n.val if n else None)
            if n:
                q += [n.left, n.right]
        while out and out[-1] is None:
            out.pop()
        return out
    if mode == "sorted":
        return sorted(map(repr, x))
    if mode == "sortgroups":
        return sorted(repr(sorted(g)) for g in x)
    return x


def same(got, want, mode=""):
    if mode in ("sorted", "sortgroups"):
        return plain(got, mode) == plain(list(want), mode)
    got = plain(got, mode)
    return got == want or (got is None and want == [])
