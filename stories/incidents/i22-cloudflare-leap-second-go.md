---
id: i22-cloudflare-leap-second-go
title: The leap second that made Go's rand panic at Cloudflare
track: stories
kind: incident
year: 2017
company: Cloudflare
tags: go, time, clocks, monotonic, panics
builds: t01, p01
summary: At midnight UTC on New Year's Day 2017, time went backwards by one second and a Go DNS service computed a negative duration.
---
# The leap second that made Go's rand panic at Cloudflare

**January 1, 2017, 00:00:00 UTC.** A leap second was inserted: 23:59:59 was followed by 23:59:60. Within moments, a small fraction of DNS lookups through Cloudflare started failing. The cause was a single line of Go that assumed time only moves forward.

## The setting

Cloudflare's DNS service, RRDNS, is written in Go. When it resolved names by asking upstream servers, it tracked how fast each upstream responded and used those timings to choose upstreams with some randomness, weighting toward faster ones.

## What happened

1. RRDNS measured response time roughly like this: take `time.Now()` before the request, take `time.Now()` after, and subtract.
2. At the leap second, the system's wall clock **stepped back** by one second. A request that started just before and ended just after appeared to take a **negative** amount of time.
3. That negative value flowed into the code that picks an upstream, which called Go's `rand.Int63n(n)`.
4. `rand.Int63n` **panics** if `n <= 0`: "invalid argument to Int63n".
5. The panic made some DNS resolutions fail until the code was fixed and deployed.

## The root cause

**Using wall-clock time to measure durations.** Wall clocks can jump: leap seconds, NTP corrections, a VM resuming. Durations need a **monotonic** clock that only moves forward.

## What changed, in Go itself

Cloudflare fixed their code. More broadly, the Go team added **monotonic clock readings** to `time.Time` in **Go 1.9** (August 2017). Since then, `time.Now()` records both wall time and a monotonic reading, and `t2.Sub(t1)` and `time.Since(t1)` use the monotonic part when both values have it. Code like Cloudflare's 2016 code is safe today, **unless** the times went through serialisation, `Round(0)`, or came from different machines, which strips or can't compare the monotonic reading.

## The lesson for you

- `time.Since(start)` is safe within one process. Comparing timestamps **across machines** (lease expiry in Redis, Snowflake IDs, event times in P08) is not: clocks differ and jump.
- **Defend against impossible values from the outside world.** A duration that can't be negative will be negative one day. Clamp it, or check and log.
- **Panics in shared paths take out everything.** Library functions that panic on bad input (`rand.Intn`, slice indexing) deserve a guard when the input is computed.

## Ask yourself

1. Your [T01](../../toys/t01-snowflake-ids.md) Snowflake generator reads the clock. What should it do when time goes backwards 5 ms? 5 seconds?
2. Where does your code compare a time from Redis or Postgres with `time.Now()`?
3. Why does Google "smear" leap seconds over a day instead of inserting them?

*Source: Cloudflare blog, "How and why the leap second affected Cloudflare DNS" (January 2017); Go 1.9 release notes.*
