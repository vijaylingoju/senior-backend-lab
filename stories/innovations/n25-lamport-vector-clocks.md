---
id: n25-lamport-vector-clocks
title: Lamport clocks and vector clocks: ordering events without a shared clock
track: stories
kind: innovation
year: 1978
company: Leslie Lamport; Colin Fidge and Friedemann Mattern
tags: distributed systems, causality, clocks, ordering
builds: t08
summary: A 1978 paper, inspired by relativity, defined "happened before" for distributed systems, and gave a counter that respects it.
---
# Lamport clocks and vector clocks: ordering events without a shared clock

## The problem

On one machine, events have a clear order. Across machines, clocks disagree, messages take time, and "which happened first?" may have no meaningful answer. Yet distributed systems need ordering: to replicate state consistently, detect conflicts or decide who holds a lock.

## Lamport clocks (1978)

**Leslie Lamport** published "Time, Clocks, and the Ordering of Events in a Distributed System" in 1978. He has said the idea came from special relativity, where observers can disagree on the order of events that couldn't have influenced each other.

He defined the **happened-before** relation (→):

- If a and b happen in the same process and a comes first, a → b.
- If a is sending a message and b is receiving it, a → b.
- It's transitive.

If neither a → b nor b → a, the events are **concurrent**: neither could have influenced the other.

Then a simple **logical clock**: each process keeps a counter, increments it for every event, attaches it to every message, and on receiving a message sets its counter to `max(own, received) + 1`. This guarantees that if a → b, then `C(a) < C(b)`. (The reverse isn't guaranteed: a smaller number doesn't prove causality.) Breaking ties by process ID gives a **total order** that all processes agree on, which Lamport used to build a distributed mutual-exclusion algorithm in the same paper.

This paper is among the most cited in computer science. Lamport received the Turing Award in 2013.

## Vector clocks (1988)

Lamport clocks can't tell you whether two events are **concurrent**. **Vector clocks**, introduced independently by Colin Fidge and Friedemann Mattern around 1988, fix that: each process keeps a vector with one counter **per process**. Compare two vectors element by element:

- every element of A ≤ B (and one strictly less): A happened before B;
- some elements bigger, some smaller: **concurrent**.

That's exactly what [Dynamo](n03-dynamo.md) used to detect conflicting writes to a shopping cart and keep both versions instead of silently losing one.

## Why it matters to you

- **Kafka offsets, Raft terms, Postgres transaction IDs, fencing tokens and your cache generation numbers** are all logical clocks of some kind: counters that order events without trusting wall time.
- **Last-write-wins by timestamp** silently loses data when clocks skew. Vector clocks or versions detect the conflict instead.
- In interviews, "I'd use a version number rather than a timestamp, because clocks drift" is the practical form of this paper.

## Build the toy

[T08 Dynamo-style quorums](../../toys/t08-dynamo-quorum.md) uses vector clocks to produce siblings on concurrent writes, and contrasts them with last-write-wins.

## Ask yourself

1. Why can't a Lamport timestamp tell you two events were concurrent?
2. Where in your P03 design do you use a logical clock instead of a wall clock?
3. What grows without bound in vector clocks, and how do real systems limit it?

*Sources: Lamport, "Time, Clocks, and the Ordering of Events in a Distributed System" (CACM, 1978); Fidge (1988) and Mattern (1989) on vector time.*
