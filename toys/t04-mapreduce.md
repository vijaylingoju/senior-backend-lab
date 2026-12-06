---
id: t04-mapreduce
title: T04 · MapReduce on goroutines
track: toys
sessions: 2
stories: n01
summary: A coordinator and workers that run map and reduce tasks over files, and survive a worker that dies mid-task.
---
# T04 · MapReduce on goroutines

## Build
A coordinator that splits input files into map tasks, assigns them to worker goroutines over channels (or net/rpc for realism), shuffles intermediate key-value pairs into R partitions with `hash(key) % R`, then runs reduce tasks.

## Milestones
1. Word count over a folder of text files, single worker.
2. Many workers; intermediate files written atomically (write to temp, rename).
3. Fault tolerance: a worker that hasn't reported a task within 10 s has it reassigned. Make one worker randomly die or hang.

## Prove it
- Output identical with 1 and 8 workers, with and without injected failures.
- Explain why atomic rename makes re-executed tasks safe (this is idempotency again).

## Stretch
Add a combiner that pre-aggregates in the map phase and measure the shuffle size difference.
