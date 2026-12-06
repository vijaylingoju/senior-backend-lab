---
id: t07-raft-election
title: T07 · Raft leader election and log replication
track: toys
sessions: 2
stories: n08, i12
summary: Three to five simulated nodes in one process, with a network you can partition. Watch terms, votes and log matching do their work.
---
# T07 · Raft leader election and log replication

## Build
Nodes as goroutines exchanging messages over channels through a simulated network that can drop, delay and partition.

## Milestones
1. Follower, candidate, leader states; randomised election timeouts; `RequestVote` with term and log up-to-date checks.
2. Heartbeats via `AppendEntries`; a leader steps down on seeing a higher term.
3. Log replication with the consistency check (previous index and term); commit when a majority has the entry.
4. Partition the leader away from the majority, then heal.

## Prove it
- At most one leader per term, across 1,000 randomised runs.
- A committed entry is never lost after any sequence of partitions you can script.
- The old leader in a minority partition can't commit anything.

## Stretch
Read the Raft paper's Figure 2 and check each rule against your code. Note which rules you missed the first time.
