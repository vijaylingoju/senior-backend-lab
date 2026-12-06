---
id: n23-postgres-mvcc-wal
title: Postgres, MVCC and the write-ahead log: a Berkeley project's long road
track: stories
kind: innovation
year: 1986
company: UC Berkeley, IBM, the PostgreSQL community
tags: postgres, mvcc, wal, aries, durability
builds: t06, p04, p07
summary: How a research database became the default choice for new backends, and where the two mechanisms you studied in depth, MVCC and WAL, came from.
---
# Postgres, MVCC and the write-ahead log: a Berkeley project's long road

## Berkeley (1986)

**Michael Stonebraker**, who had led the Ingres database project at UC Berkeley, started **POSTGRES** ("post-Ingres") in 1986. It explored ideas that relational databases of the time lacked: user-defined types and functions, rules and extensibility. That extensibility is why, decades later, Postgres can host extensions like **pgvector** and **PostGIS**.

In 1994 and 1995, two Berkeley students, **Andrew Yu and Jolly Chen**, replaced its query language with SQL and released **Postgres95**. In 1996 it became **PostgreSQL**, developed since by a global volunteer and company-sponsored community. Stonebraker received the **Turing Award** in 2014 for his work on database systems.

## MVCC arrives (1999)

Early PostgreSQL used heavier locking. **Multi-version concurrency control** arrived in **PostgreSQL 6.5** in 1999. Instead of overwriting a row in place, an update writes a **new version** and marks the old one as replaced. Each version carries `xmin` (the transaction that created it) and `xmax` (the transaction that deleted or replaced it), and each transaction sees the versions visible to its **snapshot**.

You know the consequences: readers don't block writers, Repeatable Read gets a stable snapshot, dead versions accumulate until **VACUUM** removes them, and long transactions hold back cleanup. You also know the sharp edge: transaction IDs are 32-bit, which leads to [wraparound](../incidents/i21-postgres-xid-wraparound.md).

## The write-ahead log (2001)

**Write-ahead logging** arrived in **PostgreSQL 7.1** in 2001. The rule: before a change to a data page is written to disk, the **log record** describing it must be safely on disk. Commit means the log is flushed; data pages can be written lazily later. After a crash, replay the log from the last checkpoint.

The idea is older than PostgreSQL. The best-known formalisation is **ARIES**, published by C. Mohan and colleagues at IBM in 1992, which defined how to recover with write-ahead logs (redo history, then undo uncommitted work) while letting the buffer manager write pages flexibly. Nearly every serious database since uses some form of it.

The WAL turned out to be useful far beyond crash recovery: **streaming replication** ships WAL to replicas, **point-in-time recovery** replays archived WAL to any moment (the thing [GitLab](../incidents/i09-gitlab-database-deletion.md) needed), and **logical decoding** turns WAL into change events for CDC, which is how tools like Debezium feed Kafka.

## Why it matters to you

You've studied these mechanisms more deeply than most engineers at your level. The history helps you explain **why** they exist: MVCC to stop readers and writers blocking each other, WAL to make commits durable without writing every page synchronously. In interviews, "the WAL is the database's own outbox" is a sentence that lands.

## Build the toy

[T06 LSM key-value store](../../toys/t06-lsm-kv-store.md) has a WAL with a crash test. [LLD-6](../../lld/lld6-kv-store-transactions.md)'s twist implements snapshot reads.

## Ask yourself

1. Why does Postgres's commit wait for the WAL flush but not the data page write?
2. How does MVCC explain table bloat?
3. How could you use the WAL instead of an outbox table to publish changes? What would you give up?

*Sources: the PostgreSQL project's history documentation; Mohan et al., "ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking and Partial Rollbacks Using Write-Ahead Logging" (ACM TODS, 1992).*
