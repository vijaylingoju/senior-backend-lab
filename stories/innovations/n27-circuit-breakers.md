---
id: n27-circuit-breakers
title: Circuit breakers and bulkheads: from Release It! to Hystrix
track: stories
kind: innovation
year: 2007
company: Michael Nygard; Netflix
tags: resilience, circuit breakers, bulkheads, timeouts
builds: t16, p06
summary: A book named the patterns that stop one slow dependency from taking down everything, and Netflix turned them into a library the industry copied.
---
# Circuit breakers and bulkheads: from Release It! to Hystrix

## The problem

In a system of services, the most dangerous dependency isn't one that's **down**: you get an error quickly and move on. It's one that's **slow**. Every call waits, holding a thread or goroutine, a connection and memory. Callers pile up, run out of resources, and become slow themselves, and the failure spreads up the call graph. This is a **cascading failure**.

## The book

In 2007, **Michael Nygard** published *Release It! Design and Deploy Production-Ready Software*, drawn from his experience with production failures. It gave names to stability patterns, including:

- **Timeouts**: never wait forever.
- **Circuit breaker**: like the electrical one. Track failures to a dependency. When they cross a threshold, **open** the circuit: fail immediately without calling, for a while. Then go **half-open**: let a few trial calls through; if they succeed, close the circuit, otherwise open it again.
- **Bulkheads**: named after the walls that divide a ship's hull so one leak doesn't sink it. Give each dependency its own limited pool of resources, so one slow dependency can only exhaust its own pool.
- **Fail fast** and **steady state** (systems should clean up after themselves).

## Netflix and Hystrix

Netflix moved to many services on AWS around 2010 and ran into these failures at scale. Its engineers built **Hystrix**, open-sourced in 2012: every call to a dependency was wrapped in a command with a timeout, a circuit breaker, a **bulkhead** (a separate thread pool per dependency) and a **fallback** (a cached or default response). Its real-time dashboard of circuit states became famous.

Netflix put Hystrix into maintenance mode in 2018, recommending more adaptive approaches. **resilience4j** became a common successor in Java, and **service meshes** like Envoy moved some of these behaviours (outlier detection, retries, timeouts) into the network layer.

## The modern refinements

- **Retry budgets**: retries limited to a fraction of traffic, so they can't multiply load during an outage.
- **Adaptive concurrency limits**: measure latency and adjust allowed in-flight requests automatically, borrowing from [TCP congestion control](n31-tcp-congestion-control.md).
- **Deadlines propagated** across calls (gRPC deadlines, Go's `context`), so work stops when the caller has given up.

## Why it matters to you

In [P06](../../problems/p06-webhook-delivery.md), a per-endpoint breaker is what makes a dead merchant cost almost nothing. In [P05](../../problems/p05-notification-platform.md), it drives SMS provider failover. In Go, a bulkhead can be as simple as a buffered channel used as a semaphore per dependency.

## Build the toy

[T16 Circuit breaker, retry budget and adaptive concurrency](../../toys/t16-circuit-breaker.md): compare four clients against a dependency whose latency jumps a hundredfold.

## Ask yourself

1. Why is a slow dependency more dangerous than a dead one?
2. What should a breaker count as a failure: errors, timeouts, both? What about 4xx responses?
3. How would you build a bulkhead in Go in five lines?

*Sources: Michael Nygard, Release It! (Pragmatic Bookshelf, 2007); Netflix Technology Blog posts on Hystrix and fault tolerance (2012 onward).*
