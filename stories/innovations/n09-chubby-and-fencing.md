---
id: n09-chubby-and-fencing
title: Chubby, ZooKeeper and the fencing-token debate over Redis locks
track: stories
kind: innovation
year: 2016
company: Google, Yahoo, Martin Kleppmann and Salvatore Sanfilippo
tags: distributed locks, leases, fencing tokens, redis
builds: t09, p03
summary: Google's lock service, Yahoo's coordination service, and a public argument about whether Redis locks are safe, which is exactly the lock-expiry race you studied.
---
# Chubby, ZooKeeper and the fencing-token debate over Redis locks

You've already worked through the lock-expiry race: A's lease expires during a slow query, B takes the lock, and A's late write overwrites B's. This story is the history of that exact problem.

## Chubby (Google, 2006)

Mike Burrows described **Chubby**, Google's lock service, in an OSDI 2006 paper. It provided **coarse-grained** locks (held for minutes or hours, for things like electing a primary) and a small file system for configuration, replicated with Paxos. Systems like GFS and Bigtable used it to elect masters.

Burrows was explicit about the danger of leases: a lock holder can be delayed (by a pause, a slow network) and keep acting after its lock is gone. Chubby offered **sequencers**: an opaque token describing the lock and its generation, which a holder passes to servers it talks to, and which those servers can check to reject requests from an outdated holder.

## ZooKeeper (Yahoo, 2010)

**ZooKeeper** (Hunt and colleagues) offered coordination primitives rather than locks directly: **ephemeral nodes** that vanish when a client's session ends, **sequential nodes** with increasing numbers, and **watches**. Locks, leader election and service discovery are built from these. Its **zxid**, a monotonically increasing transaction ID, can serve as a fencing token.

## The debate (2016)

Redis's creator, Salvatore Sanfilippo (antirez), had proposed **Redlock**, an algorithm for a distributed lock across several independent Redis nodes.

In February 2016, Martin Kleppmann (later author of *Designing Data-Intensive Applications*) published "How to do distributed locking". His argument:

1. Any lease-based lock can fail if the holder **pauses** (garbage collection, a page fault, a stopped VM) longer than the lease. The holder wakes up believing it still holds the lock.
2. Therefore, for **correctness**, the resource being protected must reject stale holders. The lock service should hand out a **fencing token** that increases with every grant, the holder must send it with each write, and the storage must reject any token lower than one it has already seen.
3. Redlock doesn't produce such tokens, and it also relies on timing assumptions (bounded delays, bounded clock drift) that real systems violate.
4. If you only need a lock for **efficiency** (avoid doing the same work twice, where occasional duplication is harmless), a single Redis instance is fine. If you need it for **correctness**, use something with consensus and fencing.

Antirez replied with "Is Redlock safe?", disagreeing on several points. The exchange is worth reading in full; both are thoughtful.

## Why it matters to you

Your own notes already contain the conclusion:

- A cache-fill lock in [P03](../../problems/p03-catalog-cache.md) is an **efficiency** lock. Duplicate fills cost a few queries; your Lua ownership check limits stale overwrites. Fine.
- A lock guarding money is a **correctness** lock. Don't use it. Use the database's own guarantees (conditional updates, row locks, constraints), which is where the data lives and where the "fencing" naturally happens.
- Kafka's producer epochs ([n06](n06-kafka-exactly-once.md)) are fencing tokens checked by the broker.

## Build the toy

[T09 Lock service with leases and fencing tokens](../../toys/t09-lock-service-fencing.md): reproduce the paused-client bug and fix it with a storage-side token check.

## Ask yourself

1. Is your P03 cache-fill lock an efficiency lock or a correctness lock? Why?
2. Where would the fencing token be checked if the protected resource were a third-party API that you don't control?
3. Why does Postgres's conditional `UPDATE` make a distributed lock unnecessary for wallet balances?

*Sources: Burrows, "The Chubby lock service for loosely-coupled distributed systems" (OSDI 2006); Hunt et al., "ZooKeeper: Wait-free coordination for Internet-scale systems" (USENIX ATC 2010); Kleppmann, "How to do distributed locking" (2016); Sanfilippo, "Is Redlock safe?" (2016).*
