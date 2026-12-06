---
id: n06-kafka-exactly-once
title: Exactly-once in Kafka: what it really guarantees
track: stories
kind: innovation
year: 2017
company: Confluent, Apache Kafka
tags: kafka, transactions, idempotence, fencing, read_committed
builds: p08, t05
summary: Idempotent producers, transactions, epochs and read_committed: the design behind the claim that "exactly-once is possible", and where it stops.
---
# Exactly-once in Kafka: what it really guarantees

## The problem

For years, the received wisdom was "exactly-once delivery is impossible in distributed systems". In Kafka you had a choice: commit offsets before processing (at-most-once, may lose) or after (at-least-once, may duplicate). Producers retrying after a timeout could write the same message twice.

## The design (Kafka 0.11, June 2017)

Neha Narkhede's announcement was titled "Exactly-once Semantics Are Possible: Here's How Kafka Does It". The work, specified in KIP-98, had three parts.

**1. Idempotent producer.** Each producer gets a **producer ID**, and numbers its messages per partition with a **sequence number**. The broker remembers the last sequence it accepted from each producer for each partition and **discards duplicates**. A retry after a timeout no longer creates a second copy. (You'll recognise this: it's an idempotency key, per partition.)

**2. Transactions.** A producer with a configured **`transactional.id`** can write to several partitions and **commit consumer offsets** in one atomic transaction. A **transaction coordinator** on the broker side records the transaction's state in an internal log. On commit or abort, the coordinator writes **control markers** into every partition involved.

**3. Fencing with epochs.** When a producer initialises with a `transactional.id`, the coordinator bumps an **epoch** for that ID. If an old instance with the same ID (a "zombie", say paused by a long GC) wakes up and tries to write or commit, its lower epoch is rejected. This is a **fencing token** ([n09](n09-chubby-and-fencing.md)), the same idea you use when a Redis lock holder must prove it still owns the lock before writing.

**And on the reading side: `read_committed`.** Consumers with `isolation.level=read_committed` only see messages from committed transactions. They read up to the **last stable offset**, the point before which all transactions are decided, and skip aborted data.

## The precise guarantee

For a **consume → process → produce** pipeline **inside Kafka**, each input message affects the output exactly once, even with crashes and retries. That's real and useful.

What it does **not** cover: side effects outside Kafka. Sending an email, charging a card or writing to Postgres from inside the loop can still happen twice if you crash after the side effect and before the commit. For those, you still need **idempotent consumers** (dedupe by an ID, upsert by key). That boundary is the whole senior insight.

## Build it

[P08](../../problems/p08-ad-click-aggregator.md) is built around this: you'll measure double-counting with at-least-once, fix it with transactions, watch a zombie get fenced, and then make the Postgres sink idempotent because Kafka's guarantee stops at Kafka. [T05](../../toys/t05-mini-kafka.md)'s stretch goal builds the idempotent producer.

## Ask yourself

1. What does the broker store to detect a duplicate from an idempotent producer?
2. Why does fencing require a stable `transactional.id` per logical producer instance?
3. A consumer reads with `read_uncommitted`. What can it see that `read_committed` hides?

*Sources: KIP-98, "Exactly Once Delivery and Transactional Messaging"; Neha Narkhede, "Exactly-once Semantics Are Possible: Here's How Kafka Does It" (Confluent, 2017).*
