---
id: n02-bigtable-lsm
title: Bigtable and the LSM tree: turning random writes into sequential ones
track: stories
kind: innovation
year: 2006
company: Google, and a 1996 paper
tags: storage engines, LSM, write amplification
builds: t06
summary: Why Cassandra, RocksDB, ScyllaDB and many time-series databases write the way they do.
---
# Bigtable and the LSM tree: turning random writes into sequential ones

## The problem

Disks (spinning ones especially) are fast at **sequential** writes and slow at **random** ones. A B-tree, the classic database index, updates pages in place, all over the disk. For write-heavy workloads such as web crawls, logs and metrics, that's a bottleneck.

## The idea

In 1996, Patrick O'Neil and colleagues published **"The Log-Structured Merge-Tree"**. The idea: never update in place.

1. Writes go to an **in-memory** sorted structure (the **memtable**), and to a **write-ahead log** on disk for durability.
2. When the memtable is full, write it out in one sequential pass as an **immutable sorted file** (an SSTable).
3. Reads check the memtable, then SSTables from newest to oldest.
4. In the background, **compaction** merges SSTables, dropping overwritten values and deleted keys (deletes are written as **tombstones**).

Random writes become sequential ones. The cost moves to reads (several files to check) and to background compaction work.

## Bigtable (2006)

Google's **Bigtable** paper (Chang, Dean, Ghemawat and others) described a distributed storage system for structured data built on GFS, storing data in SSTables with memtables and compactions, plus a Bloom filter per SSTable so most reads for missing keys skip the disk entirely. It powered web indexing, Google Earth and more.

## What came after

- **LevelDB** (2011), an embedded LSM store by Jeff Dean and Sanjay Ghemawat, open-sourced by Google.
- **RocksDB** (2012), Facebook's fork optimised for flash storage; now inside many databases.
- **Cassandra** (2008, Facebook), combining Bigtable's storage model with Dynamo's distribution ([n03](n03-dynamo.md)). **HBase**, the open-source Bigtable on Hadoop.

## The trade-off triangle

Storage engines juggle three amplifications: **write amplification** (bytes written to disk per byte you wrote), **read amplification** (files checked per read) and **space amplification** (disk used versus live data). LSM trees reduce random writes at the cost of compaction work. B-trees ([n35](n35-btree.md)) are better for reads and range scans with fewer surprises. Neither wins everywhere, which is why Postgres (B-tree) and Cassandra (LSM) both exist.

## Why it matters to you

When [Discord's Cassandra cluster](../incidents/i16-discord-hot-partitions.md) struggled with compaction, or when [Roblox's BoltDB](../incidents/i14-roblox-73-hour-outage.md) struggled with its freelist, these internals decided the outcome. Seniors don't need to write storage engines, but they need to know what one will do under their workload.

## Build the toy

[T06 LSM key-value store](../../toys/t06-lsm-kv-store.md): WAL, memtable, SSTables, compaction, and a crash test.

## Ask yourself

1. Why does an LSM tree need a write-ahead log if it writes SSTables anyway?
2. What happens to read latency when compaction falls behind?
3. For your P08 ad-click events (append-only, read by time range), would you pick LSM or B-tree storage?

*Sources: O'Neil et al., "The Log-Structured Merge-Tree (LSM-Tree)" (1996); Chang et al., "Bigtable: A Distributed Storage System for Structured Data" (OSDI 2006).*
