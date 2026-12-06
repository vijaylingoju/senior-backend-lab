---
id: n05-kafka
title: Kafka: LinkedIn turns the log into a product
track: stories
kind: innovation
year: 2011
company: LinkedIn
tags: kafka, logs, streaming, messaging
builds: t05, p05, p08
summary: Why three LinkedIn engineers built a messaging system around an append-only file, and why that simple idea scaled where queues didn't.
---
# Kafka: LinkedIn turns the log into a product

## The problem

Around 2010, LinkedIn had a data plumbing problem. Activity events (page views, searches, clicks) and operational metrics needed to flow from many services into many destinations: Hadoop for batch analysis, search indexes, monitoring, recommendation systems. Each pair had its own custom pipeline. Existing message queues weren't built for the volume, and they deleted messages once consumed, so a new consumer couldn't replay history.

## The idea

Jay Kreps, Neha Narkhede and Jun Rao built **Kafka**, open-sourced in 2011. (Kreps has said he named it after the writer Franz Kafka because it is a system optimised for writing.) The core idea: a message system should be a **distributed, append-only log**.

- A **topic** is split into **partitions**. Each partition is an ordered log on disk; every message gets an increasing **offset**.
- Producers append to the end. Consumers **pull** and track their own offset. Reading doesn't delete anything; retention is by time or size.
- **Consumer groups** split a topic's partitions among members, so a group processes a topic in parallel, and different groups read the same data independently.

The performance came from embracing simple things operating systems do well: **sequential disk I/O**, the **page cache** instead of a custom in-memory buffer, **batching**, and **zero-copy** transfers from the page cache to the network socket.

In 2013, Kreps wrote an essay, "The Log: What every software engineer should know about real-time data's unifying abstraction", arguing that the log is the core abstraction behind databases, replication and stream processing. It's still one of the best things to read on the topic.

## What came after

- Kafka became an Apache project; its creators founded **Confluent** in 2014.
- **Replication**, **exactly-once semantics** ([n06](n06-kafka-exactly-once.md)), **Kafka Streams** and **Connect** followed.
- Kafka originally used ZooKeeper for metadata; **KRaft** (Kafka's own Raft-based metadata quorum, [n08](n08-paxos-to-raft.md)) replaced it.

## Why it matters to you

The log gives you three properties queues don't: **replay** (rebuild a read model from offset 0, as in P09), **multiple independent consumers**, and **ordering per partition**. It also gives you the hard parts: choosing partition keys, managing consumer lag, handling rebalances and duplicates. [P05](../../problems/p05-notification-platform.md) is where you learn them.

## Build the toy

[T05 Mini Kafka](../../toys/t05-mini-kafka.md): segments, offsets, consumer groups and committed offsets, in one process.

## Ask yourself

1. Why does pulling (consumer-controlled) scale better than pushing for a system like this?
2. Why is ordering guaranteed per partition but not per topic?
3. When is a Postgres job queue a better choice than Kafka? (See trade-off 10.)

*Sources: Kreps, Narkhede and Rao, "Kafka: a Distributed Messaging System for Log Processing" (NetDB 2011); Jay Kreps, "The Log" (2013).*
