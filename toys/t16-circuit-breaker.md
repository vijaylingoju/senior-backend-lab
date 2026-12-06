---
id: t16-circuit-breaker
title: T16 · Circuit breaker, retry budget and adaptive concurrency
track: toys
sessions: 2
stories: n27, n31
summary: The three tools that stop a slow dependency from taking your service down with it, including an AIMD limiter borrowed from TCP.
---
# T16 · Circuit breaker, retry budget and adaptive concurrency

## Build
1. **Breaker**: closed, open, half-open; trips on error rate over a rolling window with a minimum request count; probes in half-open.
2. **Retry budget**: retries allowed only while retries are under 10% of requests in the last window, so retries can't multiply load during an outage.
3. **Adaptive concurrency limit (AIMD)**: start at 10 in-flight; add 1 on success under a latency target; halve on timeout or latency above target.

## Prove it
A simulated dependency whose latency jumps from 20 ms to 2 s for 30 seconds. Compare four clients: naive, retries only, breaker plus budget, AIMD limit. Plot successful requests per second and in-flight count for each.

## Stretch
Use your AIMD limiter in [P02](../problems/p02-rate-limiter.md)'s load shedder.
