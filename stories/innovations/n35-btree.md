---
id: n35-btree
title: The B-tree: a 1970 idea inside every database you use
track: stories
kind: innovation
year: 1970
company: Boeing Scientific Research Laboratories
tags: storage, indexes, Postgres, data structures
builds: t06, p01
summary: Two researchers at Boeing designed a tree for data that lives on slow disks. Over fifty years later, your Postgres indexes are still B-trees.
---
# The B-tree: a 1970 idea inside every database you use

## The problem

In 1970, data lived on disks where reading **one block** was slow and reading many small pieces was much slower. A binary search tree needs about log₂(n) reads to find a key: about 20 for a million keys, each one a separate disk access. That was far too slow.

## The idea

**Rudolf Bayer and Edward McCreight**, working at Boeing Scientific Research Laboratories, published the **B-tree** (presented in 1970, published in 1972). Instead of two children per node, each node holds **hundreds of keys** and fits exactly in one disk block. With a branching factor of a few hundred, a tree of a billion keys is only **three or four levels** deep, and the top levels usually sit in memory. A lookup becomes one or two disk reads.

The tree stays balanced on its own: when a node fills up, it **splits** and pushes a key up to its parent; the tree only grows at the root, so every leaf is always at the same depth.

The most common variant today is the **B+ tree**: all values live in the leaves, internal nodes hold only keys for navigation, and leaves are **linked** to their neighbours, so a range scan (`WHERE created_at BETWEEN ...`) walks across leaves without going back up.

In 1981, **Lehman and Yao** published a way to let many readers and writers use a B-tree concurrently with very little locking, using a "right link" on every node. PostgreSQL's B-tree index implementation (nbtree) is based on their algorithm.

## B-trees versus LSM trees

The other big storage design is the **LSM tree** ([n02](n02-bigtable-lsm.md)). The trade-off is a classic interview topic:

| | B-tree | LSM tree |
|---|---|---|
| Writes | Update in place, random I/O | Append and merge later, sequential I/O |
| Reads | Predictable, one path | May check several files (Bloom filters help) |
| Space | Some empty space in pages | Compaction rewrites data |
| Used by | Postgres, MySQL InnoDB | RocksDB, Cassandra, Bigtable |

## Why it matters to you

- **Composite index order matters**: an index on `(user_id, created_at)` serves `WHERE user_id = ? ORDER BY created_at` but not `WHERE created_at > ?` alone, because of how keys are sorted in the tree.
- **Random UUID primary keys** insert at random leaves, causing page splits and poor cache use; time-ordered IDs ([n19 Snowflake](n19-snowflake-ids.md), UUIDv7) insert at the right edge.
- **Index-only scans and covering indexes** work because leaves hold the key values.

## Build it

- [T06 LSM key-value store](../../toys/t06-lsm-kv-store.md): build the alternative, then compare write throughput against a Postgres B-tree.
- [P01 URL shortener](../../problems/p01-url-shortener.md): use `EXPLAIN (ANALYZE, BUFFERS)` to see your redirect lookup walk the B-tree, and measure random versus time-ordered keys.

## Ask yourself

1. Why does a high branching factor matter more on disk than in memory?
2. Why do random UUID keys hurt insert performance?
3. When would you choose an LSM-based store over Postgres?

*Sources: R. Bayer and E. McCreight, "Organization and Maintenance of Large Ordered Indexes" (Acta Informatica, 1972); P. Lehman and S. B. Yao, "Efficient Locking for Concurrent Operations on B-Trees" (ACM TODS, 1981); PostgreSQL nbtree README.*
