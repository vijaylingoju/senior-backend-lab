---
id: numbers
title: Numbers for estimation
track: guides
order: 3
summary: Back-of-the-envelope numbers, rules of thumb and worked conversions for capacity estimates.
---
# Numbers for estimation

Estimates are for **orders of magnitude**. Being within 2x to 3x is enough to choose a design. Say "roughly" and move on.

## Time conversions

| Quantity | Value | Use |
|---|---|---|
| Seconds per day | 86,400, about 10^5 | 1 million requests a day is about 12 per second |
| Seconds per month | about 2.6 million | 100 million a month is about 40 per second |
| Peak factor | 2x to 5x average | Use 3x unless told otherwise; 10x+ for flash sales |

## Latency, roughly

| Operation | Typical |
|---|---|
| Main memory reference | about 100 ns |
| Redis GET over the LAN, warm | 0.2 to 1 ms |
| Postgres indexed point query, warm cache | 0.5 to 2 ms |
| Postgres transaction with a commit (fsync) | 1 to 5 ms on SSD |
| Round trip within one datacenter | about 0.5 ms |
| Round trip India to US East | about 200 to 250 ms |
| Call to a third-party API (payment gateway, LLM) | 100 ms to many seconds |

## Throughput rules of thumb

Real numbers depend on hardware and query shape, so always measure in your lab. These are starting points for estimates:

| Component | Rough capacity |
|---|---|
| One Go HTTP service instance, simple handler | 10k to 50k requests/s per few cores |
| Redis, one instance (single-threaded command execution) | about 100k simple ops/s |
| Postgres, simple indexed reads | thousands to tens of thousands per second on one node |
| Postgres writes with commits | low thousands per second before tuning or batching |
| Kafka partition | roughly 10 MB/s per partition is a safe planning number |
| One WebSocket server | tens of thousands to a few hundred thousand idle connections, memory-bound |

## Little's Law: the most useful formula you'll use

**Concurrency = throughput × latency** (L = λW).

- 2,000 requests/s, each holding a DB connection for 5 ms: 2,000 × 0.005 = **10 connections busy on average**. A pool of 20 gives headroom; a pool of 200 only adds contention.
- 500 webhook deliveries/s, each taking 300 ms: **150 deliveries in flight**. That is your worker count, or your semaphore size.
- The same law explains pool exhaustion: if latency jumps from 5 ms to 500 ms (a slow query, a lock wait), required concurrency jumps 100x and the pool drains.

## Storage

| Item | Size |
|---|---|
| UUID | 16 bytes binary, 36 as text |
| A typical row with a few columns | 100 to 500 bytes plus about 25% index overhead per index |
| A tweet-sized post with metadata | about 1 KB |
| An image thumbnail | 20 to 50 KB |
| 1 million rows of 500 bytes | about 0.5 GB before indexes |

## Powers you'll use

| Power | Value | Example |
|---|---|---|
| 62^6 | about 57 billion | 6-character base62 codes |
| 62^7 | about 3.5 trillion | 7-character base62 codes |
| 2^32 | about 4.3 billion | 32-bit counter |
| 2^41 ms | about 69 years | Snowflake timestamp bits |

## A worked example

"100 million new short links a month, 100 reads per write, keep for 5 years."

- Writes: 100M / 2.6M s = **about 40/s**, peak about 120/s. One Postgres primary is plenty.
- Reads: 40 × 100 = **4,000/s**, peak 12,000/s. Cache is needed; Redis handles it.
- Storage: 100M × 12 × 5 = 6 billion links × 500 bytes = **3 TB**. Now a single node is uncomfortable within a couple of years: plan partitioning (see [P14](../problems/p14-live-sharding-migration.md)).
- Codes: 6 billion needs 7 base62 characters (3.5 trillion space) with room to spare.

Notice how each number changed a design choice. That is the point of estimating.
