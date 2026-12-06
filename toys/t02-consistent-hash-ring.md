---
id: t02-consistent-hash-ring
title: T02 · Consistent hash ring
track: toys
sessions: 1
stories: n04, n03
summary: A ring with virtual nodes. Measure how many keys move when a node joins, compared with modulo hashing.
---
# T02 · Consistent hash ring

## Build
A ring mapping keys to nodes, with configurable virtual nodes per physical node.

## Milestones
1. `Add(node)`, `Remove(node)`, `Get(key)` using a sorted slice of hashes and binary search.
2. Virtual nodes (for example 100 per node).
3. A `GetN(key, n)` returning n distinct physical nodes (for replication).

## Prove it
- 100,000 keys over 4 nodes: report per-node load with 1, 10 and 100 virtual nodes (standard deviation).
- Add a 5th node: what fraction of keys moved? Compare with `hash % N`, where about 80% move.

## Stretch
Implement jump consistent hash (Lamping and Veach, 2014) and compare balance and speed. When can't you use it? (It doesn't support removing arbitrary nodes.)
