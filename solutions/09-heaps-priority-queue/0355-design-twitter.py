"""355. Design Twitter  (Medium)
https://leetcode.com/problems/design-twitter/

Pattern: Each user's posts are already sorted by time: merge k sorted lists.
Trap:    A user always sees their own posts.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from helpers import *


# 1. Collect and sort  |  time O(T log T) feed, space O(T)  |  way: hash map
# Gather every visible tweet and sort.
class Solve1:
    def __init__(self):
        self.t, self.posts, self.follows = 0, defaultdict(list), defaultdict(set)
    def postTweet(self, u, tweet):
        self.t += 1
        self.posts[u].append((self.t, tweet))
    def getNewsFeed(self, u):
        seen = [p for f in self.follows[u] | {u} for p in self.posts[f]]
        return [tw for _, tw in sorted(seen, reverse=True)[:10]]
    def follow(self, a, b):
        self.follows[a].add(b)
    def unfollow(self, a, b):
        self.follows[a].discard(b)


# 2. Heap merge  |  time O(k + 10 log k) feed, space O(T)  |  way: heap
# Only look at the newest unseen post of each followed user.
class Solve2:
    def __init__(self):
        self.t, self.posts, self.follows = 0, defaultdict(list), defaultdict(set)
    def postTweet(self, u, tweet):
        self.t -= 1
        self.posts[u].append((self.t, tweet))
    def getNewsFeed(self, u):
        h = [(*self.posts[f][-1], f, len(self.posts[f]) - 1)
             for f in self.follows[u] | {u} if self.posts[f]]
        heapq.heapify(h)
        out = []
        while h and len(out) < 10:
            _, tweet, f, i = heapq.heappop(h)
            out.append(tweet)
            if i:
                heapq.heappush(h, (*self.posts[f][i - 1], f, i - 1))
        return out
    def follow(self, a, b):
        self.follows[a].add(b)
    def unfollow(self, a, b):
        self.follows[a].discard(b)


if __name__ == "__main__":
    init, ops = [],[("postTweet",1,5),("follow",1,2),("postTweet",2,6),("getNewsFeed",1),("unfollow",1,2),("getNewsFeed",1)]
    obj = Solve1(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,[6,5],None,[5]]
    init, ops = [],[("postTweet",1,5),("follow",1,2),("postTweet",2,6),("getNewsFeed",1),("unfollow",1,2),("getNewsFeed",1)]
    obj = Solve2(*init)
    assert [getattr(obj, o[0])(*o[1:]) for o in ops] == [None,None,None,[6,5],None,[5]]
    print("all approaches pass")
