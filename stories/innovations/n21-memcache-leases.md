---
id: n21-memcache-leases
title: Memcache at Facebook: leases, and the stale set you already studied
track: stories
kind: innovation
year: 2013
company: Facebook
tags: caching, memcached, invalidation, stampede, leases
builds: p03, p01
summary: Facebook's memcache paper solved the stale-fill race and the thundering herd with one mechanism, and invalidated caches by tailing the database's commit log.
---
# Memcache at Facebook: leases, and the stale set you already studied

## The problem

By the early 2010s, Facebook served billions of requests a second with a huge fleet of **memcached** servers in front of MySQL, used as a **look-aside cache** (your cache-aside pattern): read from memcache, on a miss read MySQL and fill the cache; on a write, update MySQL and **delete** the cache key.

At that scale, two problems you've studied happened constantly:

1. **Stale sets.** Client A misses, reads the database, and is slow to fill. Meanwhile, a write updates the database and deletes the key. A then fills the cache with the **old** value. Now the cache is stale until the next write or eviction.
2. **Thundering herds.** A hot key is deleted after a write, and thousands of clients miss at once and all query the database.

## The idea: leases

The paper "Scaling Memcache at Facebook" (Nishtala and colleagues, NSDI 2013) described **leases**:

- On a cache miss, memcached gives the client a **lease token** (a 64-bit value) for that key.
- To fill the key, the client must present the token with its `set`.
- If the key is **deleted** (invalidated by a write) after the token was issued, the token becomes **invalid**, and the late `set` is **rejected**. That kills the stale-set race. It's the same idea as your **generation fencing**, enforced inside the cache server.
- Memcached also **rate-limits** lease tokens per key (one every few seconds). Other clients that miss during that window are told to wait briefly and retry, by which time the first client has usually filled the key. That tames the thundering herd, like your distributed lock, but built into the cache.

## Invalidation from the commit log

Facebook didn't rely on application code to delete keys after writes. A system called **mcsqueal** read MySQL's **commit log** and sent invalidations for the keys affected by each committed transaction, batching them through routers. If an application crashed after its database write, the invalidation still happened, because it came from the log of committed data. That's the same guarantee your **transactional outbox** gives you, derived from the database's own log (change data capture).

The paper has more worth reading: regional pools, **gutter** servers that take over briefly for failed cache servers with short expiry (so a failure doesn't send a herd to the database), and cross-region consistency with "remote markers".

## Why it matters to you

Your P03 design reinvents, in Lua and Postgres, what Facebook built into memcached: fencing tokens against stale fills, coalescing against herds, and log-driven invalidation. Mentioning this paper by name, and explaining how leases relate to your design, is a strong interview move.

## Build it

[P03](../../problems/p03-catalog-cache.md) is the build. Try implementing a lease-style token in Redis (issue a token on miss with `SET NX`, require it in the fill script, clear it on invalidation) and compare it with your generation approach.

## Ask yourself

1. How exactly does deleting the key invalidate an outstanding lease?
2. Why is commit-log-based invalidation more reliable than deleting the key in application code?
3. What does a "gutter" pool protect against?

*Source: Nishtala et al., "Scaling Memcache at Facebook" (NSDI 2013).*
