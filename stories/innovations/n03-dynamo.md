---
id: n03-dynamo
title: Dynamo: Amazon's shopping cart must always accept writes
track: stories
kind: innovation
year: 2007
company: Amazon
tags: availability, quorums, consistent hashing, vector clocks
builds: t08, t02
summary: A key-value store designed around one business rule, never refuse "add to cart", and the techniques it combined to get there.
---
# Dynamo: Amazon's shopping cart must always accept writes

## The problem

For Amazon, a customer who can't add an item to their cart is lost revenue, especially in the holiday peak. Relational databases with a single primary would sometimes become unavailable or slow under failures. Amazon wanted a store for things like the shopping cart that would **always accept writes**, even during server failures and network partitions, accepting that data might temporarily disagree.

## The ideas

The 2007 paper (DeCandia and colleagues) combined known techniques into one system:

- **Consistent hashing with virtual nodes** ([n04](n04-consistent-hashing.md)) to spread keys across nodes and limit data movement when nodes join or leave.
- **Replication to N nodes**, with tunable **R** (replicas that must answer a read) and **W** (replicas that must acknowledge a write). With R + W > N, a read overlaps the latest write in the normal case. Lower R or W means faster, more available operations with weaker guarantees.
- **Sloppy quorums and hinted handoff**: if a replica is down, write to another healthy node with a "hint" to forward the data when the original returns. The write succeeds anyway.
- **Vector clocks** ([n25](n25-lamport-vector-clocks.md)) on each value, to detect when two writes happened concurrently rather than one after the other.
- **Client-side reconciliation**: when versions conflict, return all of them and let the application merge. For a cart, merging means taking the union of items. The paper notes the known downside: a **deleted item could reappear** after a merge.
- **Merkle trees** for background anti-entropy (comparing replicas efficiently), and **gossip** for membership.

## The trade-off, stated plainly

Dynamo chose **availability over consistency** for a use case where a duplicated or resurrected cart item was a small cost and a refused write was a large one. That's a business decision expressed as an architecture. It's exactly the "deciding question" format from the [trade-off catalog](../../guides/tradeoffs.md).

## What came after

- **Cassandra** and **Riak** adopted Dynamo's distribution ideas.
- **Amazon DynamoDB** (2012) is a different, managed service that took the name and some ideas, but offers features like strongly consistent reads and transactions.

## Why it matters to you

You'd never use Dynamo-style reconciliation for a wallet: "merge two balances" has no correct answer. That's the point. **Consistency requirements come from the domain.** A cart tolerates merges; a ledger doesn't.

## Build the toy

[T08 Dynamo-style quorums](../../toys/t08-dynamo-quorum.md): N, R, W, vector clocks, siblings and read repair, on top of your [T02 hash ring](../../toys/t02-consistent-hash-ring.md).

## Ask yourself

1. With N = 3, R = 1, W = 1, describe a sequence where a client reads old data right after writing.
2. Why does last-write-wins lose data, and when is that acceptable?
3. Which of your problems could tolerate Dynamo-style merging? Which never could?

*Source: DeCandia et al., "Dynamo: Amazon's Highly Available Key-value Store" (SOSP 2007).*
