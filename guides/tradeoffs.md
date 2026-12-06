---
id: tradeoffs
title: Trade-off catalog
track: guides
order: 6
summary: Twenty recurring architecture decisions, each with when to pick which side, the question that decides it, and where you practise it.
---
# Trade-off catalog

Senior interviews are mostly trade-off conversations wearing a system-design costume. Each entry below gives the **deciding question**, when each side wins, and the problem where you'll make the call for real.

## Data and consistency

**1. Strong vs eventual consistency.** Deciding question: *what is the cost of a user acting on stale data?* Strong when stale data causes money loss, overselling or security holes (balances, inventory, permissions). Eventual when staleness is harmless and the system must stay fast and available (likes, feeds, profile views). Practise: [P03](../problems/p03-catalog-cache.md), [P09](../problems/p09-payment-transfer.md).

**2. Optimistic vs pessimistic locking.** Deciding question: *how often do writers actually collide?* Optimistic (version column, retry on zero rows) when conflicts are rare and you want no lock waits. Pessimistic (`SELECT ... FOR UPDATE`) when conflicts are frequent, retries are expensive, or the critical section must not repeat. Atomic conditional update (`WHERE balance >= $1`) beats both when the invariant fits in one statement. Practise: [P09](../problems/p09-payment-transfer.md), [P10](../problems/p10-flash-sale.md).

**3. Normalise vs denormalise.** Deciding question: *is this read path hot enough to justify keeping copies in sync?* Normalise by default. Denormalise counters, feed entries and read models when a join or aggregate is on the hot path, and own the sync (outbox, events). Practise: [P12](../problems/p12-news-feed.md).

**4. Offset vs keyset pagination.** Deciding question: *do users jump to page 500, or scroll?* Keyset for feeds, logs and APIs (stable under inserts, fast at depth). Offset for small admin tables where page numbers matter. Practise: [P06](../problems/p06-webhook-delivery.md) event listing.

**5. ID generation: sequence vs UUIDv4 vs UUIDv7 vs Snowflake.** Deciding question: *do you need IDs before reaching the database, and do you care about index locality?* Sequence when one database owns writes. UUIDv4 when clients generate IDs and order doesn't matter (but random inserts fragment B-tree indexes). UUIDv7 or Snowflake when you want time-ordered IDs generated anywhere. Practise: [P01](../problems/p01-url-shortener.md), [T01](../toys/t01-snowflake-ids.md).

## Caching

**6. Cache-aside vs write-through vs write-behind.** Deciding question: *who is the source of truth, and can you lose an acknowledged write?* Cache-aside by default. Write-through when reads right after writes must hit the cache. Write-behind only when losing a few writes is acceptable and you have a durable queue. Never for money. Practise: [P03](../problems/p03-catalog-cache.md).

**7. TTL vs explicit invalidation.** Deciding question: *how stale may it be, and can every writer reliably invalidate?* TTL alone when bounded staleness is fine. Invalidation (with outbox and versions) when correctness matters soon after writes. Usually both: TTL as the safety net. Practise: [P03](../problems/p03-catalog-cache.md).

**8. Read replicas vs cache.** Deciding question: *are reads repetitive (same keys) or diverse (ad-hoc queries)?* Cache for repetitive hot keys. Replicas for diverse queries and reporting, accepting replication lag. Practise: [P12](../problems/p12-news-feed.md).

## Communication

**9. Sync call vs async message.** Deciding question: *does the caller need the result to continue?* Sync when the user waits for the answer (auth, price check). Async when work can complete later and you want isolation from slow consumers (emails, analytics, webhooks). Async adds ordering, duplicates and lag; budget for them. Practise: [P05](../problems/p05-notification-platform.md).

**10. Kafka vs a Postgres job queue vs Redis Streams.** Deciding question: *is it a log of facts many readers replay, or a list of tasks one worker does?* Kafka for event streams with multiple consumers, replay and high throughput. Postgres `SKIP LOCKED` for tasks that must commit atomically with business data at modest volume. Redis Streams for lightweight, lower-durability pipelines. Practise: [P07](../problems/p07-job-queue.md), [P05](../problems/p05-notification-platform.md).

**11. Polling vs long-polling vs SSE vs WebSockets.** Deciding question: *who talks, how often, and through what network?* Polling for rare updates. SSE for server-to-client streams (LLM tokens, notifications). WebSockets for two-way, low-latency chat or games, at the cost of stateful connections. Practise: [P11](../problems/p11-chat-presence.md), [AI-1](../ai/ai1-llm-gateway.md).

**12. Push (fan-out on write) vs pull (fan-out on read).** Deciding question: *what is the follower distribution?* Push for normal users (cheap reads). Pull for celebrities (one write would fan out to millions). Hybrid in practice. Practise: [P12](../problems/p12-news-feed.md).

## Delivery and failure

**13. At-most-once vs at-least-once vs exactly-once effects.** Deciding question: *what's worse, a missed message or a duplicate?* At-least-once plus idempotent consumers is the default. Exactly-once in Kafka covers read-process-write inside Kafka; side effects outside it still need idempotency. Practise: [P08](../problems/p08-ad-click-aggregator.md), [P05](../problems/p05-notification-platform.md).

**14. 2PC vs saga vs outbox.** Deciding question: *do all participants support a shared transaction, and can you tolerate a temporary inconsistent state?* 2PC rarely across services (blocking coordinator). Outbox to publish reliably after a local commit. Saga with compensations for multi-step business flows across services. Practise: [P09](../problems/p09-payment-transfer.md).

**15. Fail open vs fail closed.** Deciding question: *what's worse when the dependency is down, letting everything through or blocking everything?* Fail open for rate limiting of reads, feature flags with safe defaults. Fail closed for auth, payments and fraud checks. Practise: [P02](../problems/p02-rate-limiter.md).

**16. Retry vs give up.** Deciding question: *is the failure transient, and is the operation idempotent?* Retry transient errors with backoff, jitter and a budget. Never retry non-idempotent operations without a key. Unbounded retries turn a blip into an outage. Practise: [P06](../problems/p06-webhook-delivery.md), [T16](../toys/t16-circuit-breaker.md).

## Architecture

**17. Monolith vs microservices.** Deciding question: *are there teams and scaling needs that require independent deployment?* A modular monolith until team boundaries or very different scaling needs force a split. Microservices buy independence and cost network calls, distributed data and operational load. Read [the microservices story](../stories/incidents/i36-microservices-reversals.md).

**18. Vertical vs horizontal scaling.** Deciding question: *will a bigger machine get you through the next 12 to 18 months?* Vertical first for databases (simpler, no distributed data). Horizontal for stateless services from day one.

**19. Shard key choice.** Deciding question: *what do almost all queries filter by, and is any value of it huge?* Pick the key that keeps the common queries on one shard and spreads load evenly; check for celebrity values. Practise: [P14](../problems/p14-live-sharding-migration.md).

**20. Build vs buy.** Deciding question: *is this a differentiator for the business?* Buy (or use managed) for undifferentiated infrastructure. Build when it is core, when costs explode at your scale, or when no product fits. Always count operating cost, not just build cost.

## Using this page in an interview

You won't recite these. You'll recognise them. When you hear "users can see slightly old data", you're in entry 1. When you hear "notifications", you're in 9, 10 and 13. Name the trade-off, ask the deciding question, choose.
