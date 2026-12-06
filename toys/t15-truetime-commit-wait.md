---
id: t15-truetime-commit-wait
title: T15 · TrueTime and commit wait
track: toys
sessions: 1
stories: n07
summary: Simulate clocks with bounded uncertainty and show how waiting out the uncertainty gives externally consistent timestamps.
---
# T15 · TrueTime and commit wait

## Build
1. Simulated nodes with clocks that drift within ±ε. `TT.now()` returns an interval [earliest, latest].
2. Transactions pick commit timestamp s = TT.now().latest, then **wait** until TT.now().earliest > s before making the commit visible.
3. Run transactions where T2 starts after T1 commits (in real, simulated time) on different nodes.

## Prove it
- With commit wait, T2's timestamp is always greater than T1's. Without it, find a run where it's not.
- Plot the throughput cost of commit wait as ε grows from 1 ms to 10 ms.

## Stretch
Why did Google invest in GPS receivers and atomic clocks to shrink ε? Answer with your plot.
