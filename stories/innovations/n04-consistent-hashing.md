---
id: n04-consistent-hashing
title: Consistent hashing: the MIT idea that became Akamai
track: stories
kind: innovation
year: 1997
company: MIT, Akamai
tags: hashing, caching, sharding, load balancing
builds: t02, p14
summary: How to add or remove a server without reshuffling almost every key, invented to stop websites melting under sudden popularity.
---
# Consistent hashing: the MIT idea that became Akamai

## The problem

In the mid-1990s, popular websites collapsed under sudden traffic ("hot spots"). A natural fix is a group of caches in front of the site. But how does a client know which cache holds a given page? The simple answer, `hash(url) % N`, breaks when N changes: add one cache and **almost every URL maps somewhere new**, so every cache misses at once. That's a stampede, triggered by adding capacity.

## The idea

In 1997, David Karger, Tom Leighton, Danny Lewin and colleagues at MIT published "Consistent Hashing and Random Trees". The idea:

1. Hash both servers and keys onto the same **circle** of values.
2. A key belongs to the **first server clockwise** from it.
3. Adding a server takes over only the keys between it and its predecessor. Removing one hands its keys to the next server. **Only about 1/N of keys move.**

Plain consistent hashing spreads load unevenly, because servers land at random points. The fix is **virtual nodes**: place each server at many points on the circle (say 100), so each owns many small arcs and load evens out. Virtual nodes also let a bigger server take more points.

## From paper to company

Tom Leighton and Danny Lewin co-founded **Akamai** in 1998 to turn the research into a content delivery network. Danny Lewin was killed on American Airlines Flight 11 on September 11, 2001. Akamai went on to carry a large share of the web's traffic.

## Where you see it today

- **Dynamo, Cassandra and Riak** use it to place data ([n03](n03-dynamo.md)).
- **Memcached client libraries** use it (Ketama is a well-known implementation) so adding a cache node doesn't flush everything.
- **Load balancers and request routers** use variants to send the same key to the same backend, which is what makes [Discord's request coalescing](../incidents/i16-discord-hot-partitions.md) effective.
- Google's **jump consistent hash** (2014) does the same job with no ring and almost no memory, for the case where servers are numbered and only added or removed at the end.

## Why it matters to you

In [P14](../../problems/p14-live-sharding-migration.md), you'll use the related idea of **logical shards**: hash keys into many fixed buckets (say 1,024) and map buckets to databases. Moving buckets is cheap; rehashing keys is not. It's the same insight: decouple "where a key belongs" from "how many machines there are".

## Build the toy

[T02 Consistent hash ring](../../toys/t02-consistent-hash-ring.md): measure how many keys move when a node joins, compared with modulo.

## Ask yourself

1. With 4 servers and modulo hashing, what fraction of keys move when you add a 5th?
2. Why do virtual nodes fix uneven load?
3. How would you handle one very hot key, which consistent hashing can't spread?

*Source: Karger et al., "Consistent Hashing and Random Trees: Distributed Caching Protocols for Relieving Hot Spots on the World Wide Web" (STOC 1997).*
