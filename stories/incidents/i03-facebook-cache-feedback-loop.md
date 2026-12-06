---
id: i03-facebook-cache-feedback-loop
title: The self-healing system that took Facebook offline
track: stories
kind: incident
year: 2010
company: Facebook
tags: cache, feedback loops, databases, stampede
builds: p03
summary: An automated "fix invalid cache values" system read a valid value as invalid, and every client hammered the database to fix it, forever.
---
# The self-healing system that took Facebook offline

**September 23, 2010.** Facebook was down for about two and a half hours, its worst outage in four years at the time. The cause was a system designed to make Facebook *more* reliable.

## The setting

Facebook kept configuration values in a persistent store and cached them widely. An automated system checked cached configuration values: if a client found one that looked invalid, it fetched the correct value from a database cluster and replaced the cache entry. Self-healing.

## What happened

1. Engineers changed a configuration value in the persistent store. The new value was one the checking system **interpreted as invalid**.
2. Every client that read it saw "invalid" and tried to fix it by querying the database cluster.
3. That was every client. The cluster received hundreds of thousands of queries a second and was overwhelmed.
4. Then the loop closed: when a client's query to the overloaded database **failed**, it treated the error as another invalid value and **deleted the cache key**. With the key gone, the next read missed and queried the database again.
5. Even after the bad value was corrected, the storm continued, because the overloaded database kept returning errors, which kept deleting keys, which kept generating queries.

The only way to break the cycle was to stop all traffic to that database cluster, which meant turning the site off, letting the database recover, and slowly letting users back in.

## The root cause

A recovery mechanism that **amplified load when the thing it depended on was struggling**. Errors were treated as data ("the value is invalid") instead of errors ("I couldn't find out"). And nothing limited how many clients attempted the same repair at once.

## What they changed

Facebook turned off the automated system and committed to designing self-healing systems that handle feedback loops and sudden spikes gracefully. A few years later, their memcache paper (NSDI 2013) described **leases**, which among other things limit how many clients go to the database for the same missing key. See the [memcache leases story](../innovations/n21-memcache-leases.md).

## The lesson for you

This is a cache stampede with a twist that makes it permanent: the stampede itself causes more stampede.

- **Errors are not cache misses.** In go-redis, `redis.Nil` means "not there". A timeout means "I don't know". A timeout should never delete a key or trigger a repair.
- **Repairs need a limit.** Singleflight in a process, a lock across processes, a semaphore on the fallback path: anything that stops "every client fixes it at once".
- **Ask "what does this do when its dependency is slow?"** of every automatic recovery you design.

## Ask yourself

1. In your P03 service, if Postgres starts timing out, can anything delete a cache key?
2. What's the difference between an ordinary cache stampede and this incident?
3. Name a self-healing mechanism you've built or used. What happens if it misfires on every node at once?

## Build it, break it

In [P03](../../problems/p03-catalog-cache.md), add a deliberate bug where a DB timeout deletes the cache key. Watch the loop form on your dashboard during a load test, then fix it.

*Source: Robert Johnson, "More Details on Today's Outage", Facebook Engineering, September 2010.*
