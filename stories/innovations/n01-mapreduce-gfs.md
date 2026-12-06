---
id: n01-mapreduce-gfs
title: MapReduce and GFS: how Google indexed the web on cheap machines
track: stories
kind: innovation
year: 2004
company: Google
tags: batch processing, distributed storage, fault tolerance
builds: t04, p08
summary: Two papers that made "thousands of unreliable machines" a programming model, and started the Hadoop era.
---
# MapReduce and GFS: how Google indexed the web on cheap machines

## The problem

By the early 2000s Google was crawling and indexing a web that doubled in size again and again. They didn't buy big, reliable servers. They bought **thousands of cheap ones**, which meant something was always failing: disks, machines, network switches. Every team writing a large computation had to handle distribution, failures and data movement by hand, and most got it wrong.

## The ideas

**GFS (2003)**, by Sanjay Ghemawat, Howard Gobioff and Shun-Tak Leung, stored huge files as 64 MB **chunks**, each replicated on three machines. A single **master** kept the metadata (which chunks make up which file, where they are) in memory, and clients talked to chunk servers directly for data. It was designed for Google's access pattern: big sequential reads and appends, not small random updates.

**MapReduce (2004)**, by Jeffrey Dean and Sanjay Ghemawat, gave programmers two functions to write:

```
map(key, value)        -> list of (k2, v2)
reduce(k2, list of v2) -> list of v3
```

The framework did the rest: split the input, run map tasks near the data (so data didn't cross the network), **shuffle** intermediate results so all values for a key reach the same reducer, run reduce tasks, and **re-run any task whose machine died**. Because tasks were deterministic and wrote output atomically (write to a temp file, then rename), re-running was safe. That's idempotency, again.

A detail that shows the engineering maturity: **backup tasks**. Near the end of a job, a few slow machines ("stragglers") hold everyone up. MapReduce launched duplicate copies of the last in-progress tasks and took whichever finished first. The paper reported that this cut some jobs' run times significantly.

## What came after

- **Hadoop** (2006) was an open-source implementation of both papers, started by Doug Cutting and Mike Cafarella and developed heavily at Yahoo. It created the "big data" industry.
- **Spark** (from UC Berkeley around 2010) kept intermediate data in memory and made multi-step jobs much faster.
- Google itself moved on to higher-level systems (Flume, then Dataflow, whose model became Apache Beam).

## Why it matters to you

The batch half of [P08](../../problems/p08-ad-click-aggregator.md)'s reconciliation is a tiny MapReduce: map click events to `(ad, window) → 1`, reduce by summing. More importantly, the habits are the same ones you use everywhere: **design for failure as normal, make retries safe, move computation to data.**

## Build the toy

[T04 MapReduce on goroutines](../../toys/t04-mapreduce.md): a coordinator, workers that sometimes die, atomic renames, and identical output with or without failures.

## Ask yourself

1. Why is atomic rename enough to make a re-executed map task safe?
2. Why does the shuffle need `hash(key) % R`, and what happens with a very hot key?
3. Where does your daily reconciliation in P08 fit: batch or stream, and why?

*Sources: "The Google File System" (SOSP 2003); "MapReduce: Simplified Data Processing on Large Clusters" (OSDI 2004).*
