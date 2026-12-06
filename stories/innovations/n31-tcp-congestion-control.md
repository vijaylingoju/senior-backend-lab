---
id: n31-tcp-congestion-control
title: TCP congestion control: the night the internet slowed a thousandfold
track: stories
kind: innovation
year: 1988
company: Lawrence Berkeley Laboratory
tags: networking, backpressure, AIMD, retries, load shedding
builds: t16, p02
summary: In 1986 the early internet suffered "congestion collapse". Van Jacobson's fix, back off fast and probe slowly, is the ancestor of every adaptive limiter you'll build.
---
# TCP congestion control: the night the internet slowed a thousandfold

## The problem

In October 1986, the early internet suffered the first of a series of **congestion collapses**. Van Jacobson later described throughput between Lawrence Berkeley Laboratory and UC Berkeley, sites about 400 yards apart, dropping from 32 kilobits per second to 40 bits per second.

The cause: when the network got congested, packets were dropped. Senders noticed missing acknowledgements and **retransmitted**, often too early and too aggressively. Retransmissions added load to an already overloaded network, causing more drops, causing more retransmissions. The network was busy carrying copies of packets that would be dropped anyway. Useful throughput collapsed.

## The idea

In 1988, **Van Jacobson and Michael Karels** published "Congestion Avoidance and Control". The key insight: a sender must treat packet loss as a signal of congestion and **slow down**, not speed up. The algorithms:

- **Slow start**: begin with a small sending window and grow it quickly while acknowledgements arrive, to find the available capacity.
- **Additive increase, multiplicative decrease (AIMD)**: once near capacity, grow the window slowly (add one segment per round trip), and on loss **cut it in half**. Probe gently, retreat sharply. Many senders doing this share capacity fairly and stably.
- **Better round-trip estimation**, including variance, so retransmission timers don't fire early.
- **Exponential backoff** for repeated retransmission timeouts.

Variants of these ideas still underpin TCP decades later, alongside newer algorithms like CUBIC and Google's BBR.

## Why it's in a backend lab

Congestion collapse is the same shape as the retry storms in your incident stories ([Google's restarts](../incidents/i08-google-service-control-null.md), [Facebook's cache loop](../incidents/i03-facebook-cache-feedback-loop.md)): **when a system is overloaded, the natural reaction of its clients makes it worse.** The cures are the same too:

- **Backoff with jitter** on retries.
- **Retry budgets**: retries limited to a fraction of traffic.
- **AIMD concurrency limits**: services measure latency and adjust how many requests they send to a dependency, exactly like a TCP window. Netflix published a library for this in 2018 ("concurrency-limits").
- **Load shedding** at the server: reject early and cheaply instead of accepting work you can't finish.

## Build the toy

[T16](../../toys/t16-circuit-breaker.md) includes an AIMD concurrency limiter. Use it in [P02](../../problems/p02-rate-limiter.md)'s load shedder.

## Ask yourself

1. Why does halving on loss but adding one on success lead to fair sharing?
2. How is a retry storm like congestion collapse?
3. What signal would your AIMD limiter use instead of packet loss?

*Source: Van Jacobson and Michael J. Karels, "Congestion Avoidance and Control" (SIGCOMM 1988).*
