---
id: n07-spanner-truetime
title: Spanner and TrueTime: putting atomic clocks in the datacenter
track: stories
kind: innovation
year: 2012
company: Google
tags: distributed databases, clocks, consistency, transactions
builds: t15
summary: Google wanted SQL transactions across the planet, and solved the clock problem by measuring clock uncertainty and waiting it out.
---
# Spanner and TrueTime: putting atomic clocks in the datacenter

## The problem

Google's ads business ran on sharded MySQL, and resharding was painful. They wanted a database that was **globally distributed**, with **SQL** and **strongly consistent transactions**, so that if transaction T1 commits before T2 starts (anywhere in the world), T2 always sees T1's effects. That property is called **external consistency**.

The obstacle is time. To order transactions globally by timestamp, machines need to agree on the time, and clocks on different machines disagree by milliseconds or more. As you saw in [the leap-second story](../incidents/i22-cloudflare-leap-second-go.md), clocks also jump.

## The idea: don't pretend clocks are exact

The Spanner paper (OSDI 2012, Corbett and many colleagues) introduced **TrueTime**. Instead of returning a single time, `TT.now()` returns an **interval** `[earliest, latest]`, and guarantees that the true time is somewhere inside it. To keep that interval small, Google put **GPS receivers and atomic clocks** in its datacenters as time masters, and every machine syncs to several of them. The paper reported uncertainty typically of a few milliseconds.

Then the clever part, **commit wait**:

1. A transaction picks commit timestamp `s = TT.now().latest`.
2. Before making the commit visible, it **waits until `TT.now().earliest > s`**, meaning `s` is definitely in the past everywhere.
3. Any transaction that starts afterwards, anywhere, will get a later timestamp.

Uncertainty becomes **latency** instead of **incorrectness**. Smaller uncertainty means shorter waits, which is why the hardware investment paid off.

Underneath, data is split into shards replicated with **Paxos** ([n08](n08-paxos-to-raft.md)), and transactions spanning shards use two-phase commit over Paxos groups, so the participants themselves are highly available.

## What came after

- Google's ads system moved to **F1**, built on Spanner. Spanner became a Google Cloud product in 2017.
- **CockroachDB** and **YugabyteDB** took inspiration but run without special hardware, using **hybrid logical clocks** and different trade-offs around uncertainty.

## Why it matters to you

You won't build Spanner. But the move is worth stealing: **when you can't eliminate uncertainty, measure it and design around it.** Lease durations in your Redis locks, clock skew allowances in JWT validation, and allowed lateness in [P08](../../problems/p08-ad-click-aggregator.md)'s windows are all small versions of the same idea.

## Build the toy

[T15 TrueTime commit wait](../../toys/t15-truetime-commit-wait.md): simulate drifting clocks, show the ordering violation without commit wait, and plot what commit wait costs as uncertainty grows.

## Ask yourself

1. Why does commit wait use `latest` for the timestamp and `earliest` for the wait condition?
2. What happens to Spanner's write latency if clock uncertainty grows from 4 ms to 100 ms?
3. Where in your own systems do you assume two machines' clocks agree?

*Source: Corbett et al., "Spanner: Google's Globally-Distributed Database" (OSDI 2012).*
