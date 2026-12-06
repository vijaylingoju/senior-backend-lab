---
id: p03-catalog-cache
title: Product catalog cache under fire
track: problems
level: 1
phase: A
sessions: 6
days: 4 to 6
stack: Go, PostgreSQL, Redis (Lua), k6, Toxiproxy
concepts: cache penetration, Bloom filters, cache avalanche, stale-while-revalidate, probabilistic early expiry, multi-instance stampede, distributed locks with ownership checks, outbox invalidation, versioned events
stories: i03, n21, i04, n20, i01, n09
toys: t03, t09
summary: Finish the Redis module by attacking your own cache four ways (penetration, avalanche, stampede, stale invalidation) and proving with a test that your fixes hold.
---
# P03 · Product catalog cache under fire

You've studied stale fills, generation fencing, outbox invalidation, singleflight and Redis locks as separate ideas. Here they meet in one service, under attack. The remaining Redis topics on your list, **penetration and avalanche**, are part of it.

## Why this problem (the senior angle)

- A cache is easy to add and hard to make **correct**. Seniors can say exactly how stale data can get and prove it.
- Each attack here has a real-world incident behind it.
- You'll write a **consistency checker**, a test that runs writers and readers concurrently and measures maximum staleness. That habit, testing the property rather than the code path, is a senior habit.

## Recall first

1. Walk the stale-fill race step by step. Which step does generation fencing stop?
2. Why must the generation compare and the cache `SET` be one Lua script?
3. A worker `DEL`s a key, then crashes before marking the outbox event processed. What happens on retry, and is it harmful?
4. Five instances each use singleflight. How many DB queries per expiry of a hot key, at most?
5. Your Redis lock (10 s lease) expires while the holder's query takes 15 s. Exactly what can go wrong, and what stops it?

## The brief

An e-commerce catalog of 2 million products. During sales, product pages get 50,000 reads a second, 80% of them on 1% of products. The pricing team pushes about 200 price changes a second, and at midnight a promotion reprices 10,000 products at once. Scrapers probe random product IDs. Showing a wrong price at checkout is a legal and financial problem, so the business sets a hard bound on staleness.

## Requirements

### Functional
1. `GET /products/{id}` and `GET /products?ids=1,2,3` (batch, up to 50).
2. `PUT /products/{id}` updates price or stock.
3. `POST /promotions/apply` reprices a list of up to 10,000 products in one call.
4. Unknown IDs return 404.

### Non-functional
| Requirement | Target |
|---|---|
| Read latency | p99 < 15 ms at 10,000 requests/s on your laptop |
| Freshness after update | New price visible within 2 s at p99 |
| Hard staleness bound | Never serve a price more than 60 s older than the database |
| Penetration | 5,000 requests/s for random unknown IDs must send under 1% of them to Postgres |
| Avalanche | The midnight promotion must not push Postgres above a set QPS ceiling (choose it from your S1 baseline) |
| Stampede | A hot key expiring across 3 instances causes at most a few DB queries, not hundreds |

## Design decisions you must make

1. **Negative caching versus a Bloom filter versus both** for unknown IDs. A Bloom filter has false positives but no false negatives. Which direction is safe here, and how is it updated when products are created?
2. **Hard TTL, soft TTL, or probabilistic early expiry** for hot keys? Stale-while-revalidate serves old data while refreshing: does that respect the 60 s bound?
3. **How do updates reach the cache?** Delete in the request path, outbox plus worker, or both? What happens to the request if Redis is down at that moment?
4. **Distributed lock or not?** Measure first. Write the ADR either way, with numbers.
5. **Batch reads.** `MGET` for the hits, one `WHERE id = ANY($1)` for the misses. How do you singleflight a batch?

## Build plan

- [ ] **S1 · Baseline.** Seed 2 million products (generate them in a single SQL statement with `generate_series`). Cache-aside service, reusing your P01 skeleton. Metrics: hit ratio, DB QPS, and a **staleness gauge**: store the row `version` and `updated_at` in the cached payload; a sampler compares a random sample against Postgres every second. **Done when** you know your baseline numbers.
- [ ] **S2 · Penetration.** k6 scenario of random unknown IDs. Add negative caching, then a Bloom filter (in-process from a startup scan, or in Redis with `SETBIT`/`GETBIT` on k hashes). **Done when** under 1% of unknown lookups reach Postgres and you can explain the false-positive rate you chose.
- [ ] **S3 · Avalanche.** Fire the midnight promotion during a read test. Watch DB QPS. Add TTL jitter, then soft TTL with background refresh (or XFetch). **Done when** DB QPS stays under your ceiling and your ADR says how each technique contributed.
- [ ] **S4 · Multi-instance stampede.** 3 instances, a hot key with a short TTL, 3,000 requests/s on it. Count DB queries per expiry with singleflight only. Then add a Redis lock with a unique token, and a Lua script that fills the cache **only if the token still owns the lock**. Waiters poll with jitter and a bound. **Done when** you have a table of DB queries per expiry for: no protection, singleflight, singleflight + lock.
- [ ] **S5 · Correct invalidation.** Outbox row in the same transaction as the update, carrying the new `version`. A worker applies a versioned Lua invalidation (advance version and delete data only if incoming > current). Write the **consistency checker**: 20 writers and 200 readers for 60 s with random delays injected between "read DB" and "fill cache"; at the end assert every cached entry equals Postgres and report max observed staleness. **Done when** it passes ten runs in a row, and fails if you disable the version check (prove the test can catch the bug).
- [ ] **S6 · Redis down, and write-up.** **Done when** the drills are written up and your design doc states the staleness guarantee in one sentence.

## Failure drills

1. **Redis down at midnight.** Promotion plus reads with Redis stopped. What protects Postgres? What do users see?
2. **Outbox worker stopped for 2 minutes.** Does your hard bound still hold? (It should, if TTL is your safety net. Check.)
3. **Slow fills.** Add 3 s latency to Postgres so fills outlive the lock lease. Prove the ownership check prevents an old fill from overwriting a newer one.
4. **Reordered events.** Deliver outbox events out of order on purpose. Show the version check discards the old one.

## Hints

<details><summary>Hint 1: XFetch (probabilistic early expiration)</summary>

Store `value`, `delta` (how long the last recompute took) and `expiry`. On read, recompute early if `now − delta × beta × ln(rand()) ≥ expiry`, with `beta` around 1. Since `ln(rand())` is negative, hot keys get refreshed by one lucky reader slightly before expiry, spreading recomputes without coordination. From Vattani, Chierichetti and Lowenstein, "Optimal Probabilistic Cache Stampede Prevention" (VLDB 2015).
</details>

<details><summary>Hint 2: the batch singleflight</summary>

Singleflight per ID, not per batch: launch one `Do` per missing ID, but have the function behind each key participate in a short batching window (2 ms) that collects IDs and issues one `ANY($1)` query. Simpler alternative: singleflight on the sorted batch key and accept duplicate work across different batches. Measure before choosing.
</details>

<details><summary>Hint 3: what the consistency checker asserts</summary>

After writers stop and the outbox drains, for every key that exists in Redis: cached version must equal the database version. During the run, the sampler records `db.updated_at − cached.updated_at` for each sampled read; its max is your observed staleness.
</details>

## Interview questions

1. What is the difference between cache penetration, breakdown (stampede) and avalanche? One fix for each.
2. Your Bloom filter says "maybe present" for an ID that doesn't exist. What happens, and how often?
3. Can a cache ever give you read-your-writes consistency? How, and at what cost?
4. Why is a distributed lock for cache filling a "best effort" mechanism, and why is that acceptable here but not for money?
5. You're asked to guarantee a price is never stale at checkout. Do you use the cache at checkout?
6. Facebook used leases in memcache. How does that compare to your generation fencing?

## Real-world reading

- [Facebook's 2010 cache feedback loop](../stories/incidents/i03-facebook-cache-feedback-loop.md): an invalid value, a cache miss storm and a site taken offline.
- [Memcache leases](../stories/innovations/n21-memcache-leases.md): the paper behind your fencing.
- [AWS DynamoDB DNS race, 2025](../stories/incidents/i04-aws-dynamodb-dns-race.md): an old plan applied after a newer one, the same shape as your stale-fill race.
- [Fencing tokens and the Redlock debate](../stories/innovations/n09-chubby-and-fencing.md).

## Ship it

`solutions/p03-catalog-cache/`: service, Lua scripts, the consistency checker, results tables for penetration, avalanche and stampede, ADRs, and a one-paragraph "cache guarantees" section a product manager could read.
