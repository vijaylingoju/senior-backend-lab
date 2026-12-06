---
id: t05-mini-kafka
title: T05 · Mini Kafka
track: toys
sessions: 2
stories: n05, n06
summary: An append-only partitioned log with offsets, segment files and consumer groups. The best possible warm-up before P05.
---
# T05 · Mini Kafka

## Build
A single-process broker library (no network needed, or a small HTTP API if you like).

## Milestones
1. `Append(topic, partition, record) (offset, error)` to segment files with a sparse offset index; `Read(topic, partition, offset, max)`.
2. Partitioner: by key hash, or round robin when the key is empty.
3. Consumer groups: members join, partitions are assigned (range assignment), committed offsets stored per group and partition. A member leaving triggers reassignment.
4. Retention: delete whole segments older than a limit.

## Prove it
- Records with the same key always land in the same partition and are read in order.
- A consumer that crashes and restarts resumes from its committed offset, re-reading anything after it (at-least-once, observed).
- After a member leaves, every partition is owned by exactly one remaining member.

## Stretch
Add a producer sequence number per producer ID and partition, and reject duplicates, which is the core of Kafka's idempotent producer.
