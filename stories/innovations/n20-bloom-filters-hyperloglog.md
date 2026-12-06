---
id: n20-bloom-filters-hyperloglog
title: Bloom filters and HyperLogLog: being usefully wrong
track: stories
kind: innovation
year: 1970
company: Burton Bloom; Philippe Flajolet and colleagues
tags: probabilistic data structures, caching, analytics, redis
builds: t03, p03
summary: Two structures that trade a small, known error for enormous memory savings. One answers "definitely not here", the other "about how many distinct".
---
# Bloom filters and HyperLogLog: being usefully wrong

## Bloom filters (1970)

In 1970, **Burton Howard Bloom** published "Space/Time Trade-offs in Hash Coding with Allowable Errors". His example was a hyphenation program: most words follow simple rules, a minority need a dictionary lookup on slow storage, and memory was precious. Could a small structure in memory say whether a word **might** need the slow lookup?

The **Bloom filter**: a bit array of m bits and k hash functions.

- **Add** an item: hash it k ways and set those k bits.
- **Check** an item: if any of its k bits is 0, it was **definitely never added**. If all are 1, it was **probably** added (the bits might have been set by other items).

No false negatives, a tunable rate of false positives, and a tiny fraction of the memory of storing the items. Choose m and k from the number of items and the false-positive rate you can accept.

**Where you see it**: Bigtable, Cassandra and RocksDB keep one per SSTable to skip disk reads for keys that aren't there ([n02](n02-bigtable-lsm.md)); browsers have used them for checking URLs against malicious-site lists; and caches use them to stop **cache penetration**, which is your [P03](../../problems/p03-catalog-cache.md) problem: requests for IDs that don't exist hammering the database.

## HyperLogLog (2007)

Counting **distinct** items exactly (unique visitors, unique search queries) needs memory proportional to the number of distinct items. At billions, that's expensive.

**Philippe Flajolet**, building on earlier work with G. Nigel Martin (1985), published **HyperLogLog** in 2007 with Éric Fusy, Olivier Gandouet and Frédéric Meunier. The intuition: hash each item to random-looking bits. Seeing a hash that starts with many leading zeros is rare; the longest run of leading zeros you've seen hints at how many distinct items there were. One estimate is noisy, so split items into many buckets by their first bits, track the maximum per bucket, and combine with a **harmonic mean**.

With a few kilobytes, HyperLogLog estimates counts in the billions with an error around 1%. Two HyperLogLogs can be **merged** (bucket-wise maximum), which makes distributed counting easy.

**Where you see it**: Redis's `PFADD` and `PFCOUNT` (the "PF" honours Philippe Flajolet), analytics databases and Google's HyperLogLog++ refinement (2013).

## The shared lesson

Both structures make a deal: **a small, bounded, well-understood error for a huge saving**. Seniors make deals like this deliberately, and state the error out loud: "1 in 100 unknown IDs reaches the database", "unique counts are within about 1%".

## Build the toy

[T03 Bloom filter and HyperLogLog](../../toys/t03-bloom-and-hyperloglog.md), then plug the Bloom filter into [P03](../../problems/p03-catalog-cache.md).

## Ask yourself

1. Why is a Bloom filter's error in the safe direction for cache penetration?
2. You delete products. Why can't a basic Bloom filter remove items, and what do you do instead?
3. Unique visitors per ad per day for 1 million ads: exact sets or HyperLogLog? What does each cost?

*Sources: Bloom, "Space/Time Trade-offs in Hash Coding with Allowable Errors" (CACM, 1970); Flajolet et al., "HyperLogLog: the analysis of a near-optimal cardinality estimation algorithm" (2007).*
