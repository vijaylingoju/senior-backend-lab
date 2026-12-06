---
id: n08-paxos-to-raft
title: From Paxos to Raft: consensus that humans can understand
track: stories
kind: innovation
year: 2014
company: Leslie Lamport; Stanford
tags: consensus, replication, leader election
builds: t07
summary: Paxos was correct and famously hard to understand. Raft was designed for understandability first, and now runs etcd, Consul, CockroachDB and Kafka's metadata.
---
# From Paxos to Raft: consensus that humans can understand

## The problem

Replicated systems need several machines to **agree** on a sequence of values (a log of commands) even when some machines crash and messages are lost or delayed. That's **consensus**, and it underlies leader election, configuration stores and replicated databases.

## Paxos

Leslie Lamport described **Paxos** in "The Part-Time Parliament", written as an allegory about the parliament of a fictional Greek island. He submitted it around 1990; it was published in 1998. The allegory confused many readers, so in 2001 he wrote "Paxos Made Simple", which begins by saying the algorithm is among the simplest and most obvious of distributed algorithms. Many engineers disagreed. Paxos was proven correct, but turning it into a complete, practical system (multi-Paxos, leader handling, membership changes) left a lot to each implementer, and Google's engineers wrote a paper ("Paxos Made Live", 2007) about how hard that was.

## Raft

In 2014, Diego Ongaro and John Ousterhout at Stanford published **"In Search of an Understandable Consensus Algorithm"**. Their goal was explicitly **understandability**. They split consensus into separable parts:

- **Leader election**: nodes are followers, candidates or leaders. Time is divided into numbered **terms**. A follower that hears nothing from a leader for a **randomised** timeout becomes a candidate and asks for votes. A node votes at most once per term, and only for a candidate whose log is at least as up to date as its own. A majority wins.
- **Log replication**: the leader appends client commands to its log and sends them to followers with the index and term of the previous entry. Followers reject entries that don't match, so logs converge. An entry is **committed** once a majority has it.
- **Safety**: a leader can only be elected if it has all committed entries, so committed entries are never lost.

They even ran a study with students learning both algorithms; students scored better on Raft.

## What came after

Raft spread quickly: **etcd** (and therefore Kubernetes), **Consul**, **CockroachDB**, **TiKV** and **Kafka's KRaft** metadata quorum all use it. [GitHub's Orchestrator](../incidents/i12-github-43-second-partition.md) used Raft for its own decisions too.

## Why it matters to you

Two things to take into interviews:

1. **Majorities are the trick.** Any two majorities overlap, so a new leader always includes someone who saw every committed entry. A minority partition can't commit anything.
2. **Randomised timeouts** avoid split votes, the same reason you add jitter to retries.

## Build the toy

[T07 Raft leader election and log replication](../../toys/t07-raft-election.md): nodes as goroutines, a network you can partition, and checks that at most one leader exists per term.

## Ask yourself

1. Why can't a leader in a minority partition commit new entries?
2. Why does Raft use randomised election timeouts?
3. A 5-node cluster loses 2 nodes. Can it still accept writes? What about 3?

*Sources: Lamport, "The Part-Time Parliament" (1998) and "Paxos Made Simple" (2001); Ongaro and Ousterhout, "In Search of an Understandable Consensus Algorithm" (USENIX ATC 2014).*
