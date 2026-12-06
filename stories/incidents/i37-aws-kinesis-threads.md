---
id: i37-aws-kinesis-threads
title: Adding capacity took down Kinesis: one thread per peer
track: stories
kind: incident
year: 2020
company: Amazon Web Services
tags: scaling, threads, O(n²), cells, cold starts
builds: p05, p11
summary: Every Kinesis front-end server kept a thread for every other front-end server. Adding servers pushed them all past the operating system's thread limit.
---
# Adding capacity took down Kinesis: one thread per peer

**November 25, 2020.** Amazon Kinesis Data Streams in us-east-1 had a long outage. Because other AWS services use Kinesis internally, Cognito, CloudWatch, Lambda, EventBridge and more were affected too. The trigger was a routine, safe-sounding operation: **adding capacity**.

## The setting

Kinesis front-end servers route requests to the right back-end shards. Each front-end server keeps a **shard map** cache, and builds it partly by talking to the other front-end servers. In the design at the time, each front-end server created **an operating-system thread for each other server** in the front-end fleet.

So with N servers, each server ran about N threads for peers, and the fleet as a whole ran about N² of them.

## What happened

1. Early in the morning, AWS began adding capacity to the front-end fleet, a routine operation.
2. As new servers joined, every server's thread count rose. It crossed the **maximum number of threads allowed by the operating-system configuration**.
3. Servers couldn't create the threads they needed, so they couldn't build their shard maps, so they couldn't route requests.
4. Recovering was slow. Removing the new capacity helped, but front-end servers had to be restarted carefully, a few at a time, because each one needed time to rebuild its cache, and restarting too many at once would have overloaded the system further.
5. AWS's own Service Health Dashboard updates were delayed, because the tool for posting them depended on Cognito, which depended on Kinesis.

## The root cause

A design whose resource use grew with the **square** of fleet size, hidden until a scale-up crossed an operating-system limit nobody was watching.

## What they changed

AWS's summary described moving to larger servers (so fewer of them are needed for the same capacity), adding alarms on thread consumption, testing an increase in the thread limit, and accelerating a **cell-based** architecture to isolate failures. They also changed how the dashboard is updated during events.

## The lesson for you

- **Watch for per-peer resources.** One connection, thread or goroutine per peer is fine at 10 peers and fatal at 10,000. In Go, goroutines are cheap, but file descriptors, memory per connection and fan-out traffic still grow.
- **Scaling up is a change**, and changes cause incidents. Canary it like a deploy.
- **Alert on limits, not just failures.** Threads, file descriptors, connection counts, partition counts, as a percentage of their hard limits.
- **Cold start is a capacity number.** "How long to restart the fleet?" belongs in the runbook.

## Ask yourself

1. In P11, each gateway might subscribe to a Redis channel per other gateway. How does that grow with fleet size?
2. In P05, how many Kafka connections does each worker open? What's the total across 50 workers and 3 brokers?
3. Which hard OS limits (`ulimit -n`, max threads, ephemeral ports) could your services hit, and where would you see it coming?

*Source: AWS, "Summary of the Amazon Kinesis Event in the Northern Virginia (US-EAST-1) Region" (November 2020).*
