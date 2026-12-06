---
id: p08-ad-click-aggregator
title: Real-time ad-click aggregator with exactly-once counts
track: problems
level: 2
phase: B
sessions: 6
days: 4 to 6
stack: Go, Kafka (franz-go transactions), PostgreSQL, k6 or a Go load generator
concepts: idempotent producers, Kafka transactions, producer fencing, read_committed, consume-transform-produce, tumbling windows, watermarks and late events, key skew and salting, idempotent sinks, batch reconciliation
stories: n06, n05, n01
toys: t05, t04
summary: The Kafka transactions deep dive you asked for. Count billable clicks exactly once through crashes, late events and one ad that gets half of all traffic.
---
# P08 · Real-time ad-click aggregator with exactly-once counts

Advertisers pay per click, so the count is money. This problem is where your Kafka topics list gets real: **idempotent producers, producer fencing, `read_committed`, transactions and delivery guarantees**, plus the streaming problems no tutorial covers: late events and hot keys.

## Why this problem (the senior angle)

- You'll see with your own `kill -9` that at-least-once double-counts, and that Kafka transactions fix it **inside Kafka only**. The sink still needs idempotency. Knowing exactly where a guarantee ends is the senior skill.
- Windowing and lateness force a product conversation: how late is too late for billing?
- Key skew is the scaling problem interviewers push on.

## Recall first

1. What does `enable.idempotence` prevent, and what doesn't it prevent?
2. Consumer commits offsets, then crashes before processing. Which guarantee is that?
3. Upsert with `ON CONFLICT DO UPDATE SET count = EXCLUDED.count` versus `count = t.count + EXCLUDED.count`: which one is idempotent on replay?
4. Why does partition count cap consumer parallelism in a group?
5. Expand-contract: how would you add a column to the aggregates table without downtime?

## The brief

An ad network records clicks from publisher sites: about 20,000 a second at peak, with duplicates (double clicks, client retries) and events that arrive minutes late from mobile clients that were offline. Advertisers see a dashboard of clicks per ad per minute and are billed daily from the same numbers. One campaign during a cricket final takes 50% of all clicks.

## Requirements

### Functional
1. Ingestion API (or a generator writing straight to Kafka) producing click events with `click_id`, `ad_id`, `event_time`.
2. Per-ad counts per 1-minute window, deduplicated by `click_id`.
3. A dashboard query: clicks per minute for an ad over the last hour.
4. Late events: accepted up to 5 minutes late; later ones go to a side topic for the daily batch correction.
5. A daily reconciliation that recomputes counts from raw events and reports differences.

### Non-functional
| Requirement | Target |
|---|---|
| Correctness | Counts exact through crashes and restarts (verify against a known generator output) |
| Freshness | Dashboard within 30 s of event time for on-time events |
| Throughput | 20,000 events/s on your laptop |
| Skew | One ad at 50% of traffic must not create a lagging partition |

## Design decisions you must make

1. **Where does dedupe happen?** In the aggregator's state per window (bounded by allowed lateness), or in a store? How big is that state at 20,000/s over 6 minutes?
2. **What carries exactly-once?** Consume, aggregate and produce results plus commit offsets in one Kafka transaction; downstream reads `read_committed`. Then the sink to Postgres: overwrite-by-key upsert so replays are harmless.
3. **Windows by event time or processing time?** Watermarks: how do you decide a window is complete?
4. **Hot ad.** Salt the key (`ad_id#0..7`) for a first-stage partial aggregate, then a second stage merges. What does this do to dedupe by `click_id`? (Hint: dedupe before salting, keyed by `click_id`.)

## Build plan

- [ ] **S1 · Generator and raw topic.** A Go generator with a fixed seed that writes clicks with 3% duplicates and 2% late events, and writes its **expected counts** to a file. **Done when** you can regenerate identical data and expectations.
- [ ] **S2 · At-least-once aggregator.** Tumbling windows by event time, watermark = max event time minus allowed lateness, flush closed windows to an `ad-counts` topic and Postgres, commit offsets after. `kill -9` it twice during a run. **Done when** you've measured how wrong the counts are, and can say exactly why.
- [ ] **S3 · Exactly-once inside Kafka.** Use franz-go's transactional group session: consume, produce window results and commit offsets atomically, with a stable `transactional.id` per instance. Run two instances with the **same** transactional ID and watch the old one get fenced. **Done when** `kill -9` runs produce exact counts in the `ad-counts` topic read with `read_committed`, and you've seen uncommitted data with `read_uncommitted`.
- [ ] **S4 · Idempotent sink and late events.** Sink consumer upserts `(ad_id, window_start) → count` by overwrite. Late events beyond 5 min go to `clicks-late`. **Done when** replaying the sink from offset 0 leaves Postgres unchanged.
- [ ] **S5 · Hot ad.** Make one ad 50% of traffic. Observe the lagging partition, then implement two-stage aggregation. **Done when** partition lag is even.
- [ ] **S6 · Reconciliation and write-up.** Batch job recomputing from raw events (including late ones) and diffing with the streaming result. **Done when** differences are explained, one by one.

## Hints

<details><summary>Hint 1: why your S2 counts were wrong</summary>

Windows flushed and published, then a crash before offsets were committed: on restart the same events are re-read and counted again. Or offsets committed and then a crash before the flush: events lost. Transactions make "published results" and "committed offsets" a single atomic step.
</details>

<details><summary>Hint 2: what fencing protects</summary>

A zombie instance (paused by GC or a network partition) wakes up and tries to commit. The broker bumped the epoch for that `transactional.id` when the new instance initialised, so the zombie's commit is rejected. This is a fencing token, the same idea that protects your Redis-lock cache fills in P03.
</details>

## Interview questions

1. Design an ad-click aggregation system for 1 million clicks a second.
2. Does Kafka exactly-once mean an email is sent exactly once? Why not?
3. How do you handle a click that arrives 3 hours late?
4. Lambda versus kappa architecture: which did you build, and why does the daily reconciliation exist?
5. How do you detect click fraud in this pipeline without slowing it down?

## Real-world reading

- [Kafka exactly-once semantics](../stories/innovations/n06-kafka-exactly-once.md).
- [MapReduce and GFS](../stories/innovations/n01-mapreduce-gfs.md): the batch half of your reconciliation.

## Ship it

`solutions/p08-adclicks/`: generator, aggregator, sink, reconciliation, a table of counts versus expected for at-least-once and exactly-once runs, ADRs for windowing and skew.
