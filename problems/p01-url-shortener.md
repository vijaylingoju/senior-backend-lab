---
id: p01-url-shortener
title: URL shortener at 10k requests a second
track: problems
level: 1
phase: A
sessions: 6
days: 4 to 6
stack: Go, PostgreSQL, Redis, k6, Prometheus, Grafana
concepts: ID generation, cache-aside, singleflight, negative caching, pool sizing, hot keys, Little's Law, graceful shutdown
stories: n19, i22, n21, i16, n30
toys: t01
summary: The classic, done the senior way. Pick an ID strategy you can defend, measure the pool-size knee you studied in theory, and survive a hot link and a dead Redis.
---
# P01 · URL shortener at 10k requests a second

Everyone has seen a URL shortener on YouTube. Almost nobody has measured one. This problem is about the gap between those two: the decisions you'll defend in an interview, backed by numbers from your own machine. It also closes the open item from your Postgres module: **the k6 connection-pool experiment**.

## Why this problem (the senior angle)

- **ID generation** is a real distributed-systems decision with four reasonable answers. You'll pick one and write why.
- **Read-heavy at 100:1** makes caching mandatory, so every cache lesson from Module 4 shows up: cache-aside, negative caching, stampedes.
- **One viral link** creates a hot key in Redis and a hot row in Postgres if you count clicks naively.
- **Pool sizing** stops being theory: you'll find the knee in the latency curve yourself.

## Recall first (10 minutes, from memory)

1. A pool of 20 connections per pod, 5 pods, Postgres `max_connections` 150. What else must fit in the remaining 50?
2. `WaitCount` is rising. Name two causes that are **not** "the pool is too small".
3. What does `redis.Nil` mean in go-redis, and why is it not an error to log?
4. Why must the `singleflight.Group` be shared across requests, not created per request?
5. A reader misses the cache, reads Postgres, and is paused. A writer updates and deletes the key. What happens next?

## The brief

A marketing platform wants branded short links for campaigns. Links are created through an API by internal tools; redirects come from the public internet, often in bursts when a campaign goes live. A single link in a cricket-season campaign once took 60% of all traffic for an hour. Product wants click counts on a dashboard "close to real time".

## Requirements

### Functional
1. `POST /links` creates a short link for a long URL. Optional custom alias, optional expiry.
2. `GET /{code}` redirects to the long URL.
3. `GET /links/{code}/stats` returns total clicks.
4. `DELETE /links/{code}` disables a link (owner only; a header-based API key is enough for auth here).
5. Unknown, expired or disabled codes return 404 quickly.

### Non-functional
| Requirement | Target |
|---|---|
| Redirect latency (cache hit) | p99 < 20 ms at 5,000 requests/s on your laptop |
| Create latency | p99 < 100 ms |
| Durability | A link that returned 201 is never lost |
| Uniqueness | No two links ever share a code, under any concurrency |
| Analytics isolation | Click counting must never slow redirects down |
| Click count freshness | Within 5 seconds |
| Degradation | If Redis is down, redirects still work, slower, and Postgres is protected from collapse |

### Out of scope
Multi-region, user accounts, link previews, QR codes, malware scanning (mention it in the design doc as a future need).

## Estimate before you design

Use the [numbers sheet](../guides/numbers.md). Assume 100 million new links a month, 100 redirects per link-creation, retention of 5 years.

Fill this in yourself before reading further: writes/s average and peak, reads/s average and peak, storage after 5 years, code length needed. Then answer: *does any number force a decision today?* (Hint: one does, and it isn't throughput.)

## API contract

```http
POST /links
{"url": "https://example.com/campaign?utm=x", "alias": "ipl-final", "expires_at": "2027-01-01T00:00:00Z"}
201 {"code": "ipl-final", "short_url": "http://localhost:8080/ipl-final"}
409 alias taken | 422 invalid URL

GET /{code}            -> 302 Location: <long url>   | 404
GET /links/{code}/stats -> 200 {"code": "...", "clicks": 1234}
DELETE /links/{code}   -> 204 | 404
```

## Design decisions you must make

Write a short ADR for each (template in [artifacts](../guides/artifacts.md)).

1. **How are codes generated?** Options: Postgres sequence + base62; hash of the URL truncated (collisions!); random + retry on unique violation; Snowflake-style IDs ([T01](../toys/t01-snowflake-ids.md)); a range allocator where each instance reserves 1,000 IDs at a time. Consider: predictability (can someone enumerate your links?), coordination cost, what happens when an instance crashes holding a range.
2. **301 or 302?** One lets browsers cache the redirect forever, and you lose the click. Which one serves the requirements?
3. **How are clicks counted?** Per-click `UPDATE links SET clicks = clicks + 1` makes one row a lock hotspot. Alternatives: Redis `INCR` plus a flusher; an append-only clicks table plus periodic rollup; Kafka later. Which meets "5 seconds fresh" with the least machinery?
4. **What is cached, for how long, and how is a disable propagated?** A disabled link must stop redirecting. How soon?
5. **Custom alias uniqueness.** Check-then-insert races. What enforces uniqueness for real?
6. **What happens when Redis is down?** Falling back to Postgres for 5,000 requests/s may take Postgres down too. What protects it? (A semaphore around DB fallbacks, a circuit breaker, serving stale data?)

## Build plan

Each milestone is one session. Tick them on the site as you go.

- [ ] **S1 · Skeleton.** Start the [lab kit](../lab-kit/README.md). Service with config from env, `slog` JSON logs with a request ID, `/healthz`, `/metrics`, graceful shutdown with `signal.NotifyContext`. **Done when** `curl /metrics` shows your HTTP histogram and the process exits cleanly on Ctrl+C mid-request.
- [ ] **S2 · Create and redirect on Postgres only.** Goose migration, chosen ID strategy, validation, unique alias via constraint (map the unique-violation error `23505` to 409). Integration test against the real Postgres in the lab kit. **Done when** 100 concurrent creates of the same alias produce exactly one 201.
- [ ] **S3 · The pool experiment.** k6 `constant-arrival-rate` on redirects, stepping 500 to 8,000 requests/s. Export pgxpool stats. Run with `MaxConns` 5, 20, 50, 200. **Done when** your README has the results table and a sentence naming the knee and its cause. This is your pending Postgres practical.
- [ ] **S4 · Cache.** Cache-aside in Redis with TTL jitter, negative caching for unknown codes (short TTL), `singleflight` around the miss path, hit-ratio metric. Re-run the S3 test. **Done when** p99 at 5,000/s meets target and Postgres QPS drops by the hit ratio you expect.
- [ ] **S5 · Hot link and click counting.** Make 90% of k6 traffic hit one code. Implement your counting ADR. Flush on graceful shutdown. **Done when** clicks are correct within 5 s after a 2-minute run, redirects' p99 doesn't move, and a restart mid-run loses at most the documented window.
- [ ] **S6 · Failure drills and write-up.** Run the drills below, write one short postmortem, finish the design doc. **Done when** the README tells the whole story in under two pages.

## Failure drills

1. **Kill Redis** during a 3,000/s run (`docker stop redis`). What happens to p99 and to Postgres? Does your protection hold? Start it again: does the service recover without a restart?
2. **Slow Postgres**: add 200 ms latency with Toxiproxy. Watch pool wait and goroutine count. Are your timeouts set? Does anything pile up forever?
3. **Deploy during load**: restart the service during a run. Count 5xx. Is shutdown draining in-flight requests?
4. **Stale disable**: disable a link that is cached. How long does it keep redirecting? Is that acceptable for a phishing link? What would you change?

## Load test and observe

Panels to build: redirect rate and p99, create p99, Redis hit ratio, pgxpool acquired/idle/waits and acquire duration, goroutines, clicks flushed per second. See the [observability guide](../guides/observability.md) for PromQL.

What you should be able to explain afterwards: why p99 grows before CPU saturates; why a bigger pool made things worse past a point; how much the cache really saved.

## Hints

<details><summary>Hint 1: the range allocator</summary>

A table `id_ranges(name text primary key, next_id bigint)`. An instance runs `UPDATE id_ranges SET next_id = next_id + 1000 WHERE name = 'links' RETURNING next_id` and hands out IDs from `next_id - 1000` to `next_id - 1` in memory. A crash wastes at most 1,000 IDs. Gaps are fine; duplicates are not. Base62-encode the ID. If enumerable codes worry you, apply a reversible permutation (for example, a multiplicative inverse modulo 62^7) before encoding.
</details>

<details><summary>Hint 2: protecting Postgres when Redis dies</summary>

Wrap the DB fallback in a buffered-channel semaphore sized from Little's Law (fallback rate you can afford × query time). When it is full, fail fast with 503 and `Retry-After`, or serve from a tiny in-process LRU of the hottest codes. Degrading some requests beats losing the database for all of them.
</details>

<details><summary>Hint 3: counting clicks</summary>

`INCR clicks:{code}` on redirect (fire-and-forget with a short timeout, never on the critical path's error branch). A flusher every second: `GETDEL` (or `GETSET` to 0) each dirty key from a set of dirty codes, then one batched `UPDATE ... FROM (VALUES ...)` in Postgres. Think about what happens if the flusher crashes between GETDEL and the UPDATE, and write it in the ADR.
</details>

## Interview questions

1. Your redirect p99 is fine but p99.9 is 2 seconds. Where do you look?
2. Why not just hash the URL with MD5 and take 7 characters?
3. A link is disabled for phishing. Your cache TTL is 1 hour. What do you do today, and what do you change?
4. One link gets 50,000 requests a second. Which component fails first?
5. How would you make the stats exactly correct, not approximately? What does that cost?
6. Postgres has 6 billion rows after 5 years. What breaks, and when do you start planning?
7. Two instances run the range allocator at the same moment. Prove they can't get overlapping ranges.
8. Why might increasing the pool from 50 to 200 reduce throughput?

## Real-world reading

- [Snowflake IDs at Twitter](../stories/innovations/n19-snowflake-ids.md): why Twitter stopped using a single database for IDs.
- [The Go leap-second panic at Cloudflare](../stories/incidents/i22-cloudflare-leap-second-go.md): time-based IDs and clocks that go backwards.
- [Memcache leases at Facebook](../stories/innovations/n21-memcache-leases.md): the stale-fill race you studied, solved at scale.
- [Discord's request coalescing](../stories/incidents/i16-discord-hot-partitions.md): singleflight as a production defence.

## Stretch

- Bloom filter in front of the negative cache ([T03](../toys/t03-bloom-and-hyperloglog.md)) for a crawler hitting random codes.
- Rate-limit link creation per API key (reuse [P02](p02-rate-limiter.md)).
- Partition the links table by creation month and measure index sizes.

## Ship it

Your folder `solutions/p01-url-shortener/` should have: `README.md` (what it does, how to run, results table, conclusions), `docs/design.md`, `docs/adr/` (at least 4), `docs/postmortem-redis-down.md`, `k6/` scripts, and the Grafana dashboard JSON you ended with.
