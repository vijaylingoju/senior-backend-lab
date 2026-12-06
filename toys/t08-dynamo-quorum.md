---
id: t08-dynamo-quorum
title: T08 · Dynamo-style quorums
track: toys
sessions: 2
stories: n03, n25, n36
summary: Replicate keys to N nodes, read and write with R and W, detect conflicting versions with vector clocks, and repair them on read.
---
# T08 · Dynamo-style quorums

## Build
Simulated nodes, a consistent hash ring (from T02) for placement, a coordinator that writes to N replicas and returns after W acknowledgements, and reads from R.

## Milestones
1. Puts and gets with configurable N, R, W.
2. Vector clocks on values; reads return all concurrent siblings.
3. Read repair: after a read, push the newest version to stale replicas.
4. Hinted handoff: when a replica is down, another node stores the write with a hint and forwards it later.

## Prove it
- With R + W > N, a read after a successful write sees it (no failures). Show a case where R + W ≤ N doesn't.
- Two clients writing concurrently during a partition produce siblings, not a silent overwrite.

## Stretch
Replace vector clocks with last-write-wins timestamps and show the lost update it causes.
