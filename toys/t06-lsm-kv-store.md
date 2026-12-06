---
id: t06-lsm-kv-store
title: T06 · LSM-tree key-value store
track: toys
sessions: 2
stories: n02, n23
summary: Write-ahead log, in-memory memtable, immutable sorted files on disk, and compaction. The storage engine behind Bigtable, RocksDB and Cassandra.
---
# T06 · LSM-tree key-value store

## Build
1. **WAL**: every write appended and fsynced before it's acknowledged; replayed on start.
2. **Memtable**: an in-memory sorted structure (a skip list, or a sorted map).
3. **Flush**: when the memtable passes a size, write it as an immutable sorted file (SSTable) with an index block, then truncate the WAL.
4. **Reads**: memtable, then SSTables newest to oldest. Deletes are tombstones.
5. **Compaction**: merge SSTables, drop overwritten values and tombstones.

## Prove it
- Kill the process (`os.Exit` mid-run) and restart: no acknowledged write lost.
- A Bloom filter per SSTable (from T03) cuts disk reads for missing keys: measure it.
- Write amplification: bytes written to disk divided by bytes written by the user, before and after compaction.

## Stretch
Compare with a B-tree: which one wins on random writes, and which on range scans? Relate this to why Postgres uses B-trees.
