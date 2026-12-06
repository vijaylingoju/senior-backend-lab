# Progress

Tick a box when its **Done when** check passes. The site keeps its own ticks in your browser; this file is the durable record that travels with the repo (and the one [T14's MCP server](toys/t14-mcp-server.md) reads).

## Setup

- [ ] Lab kit running, Grafana dashboard showing a test service ([lab kit](lab-kit/README.md))

## Problems

### [URL shortener at 10k requests a second](problems/p01-url-shortener.md)

- [ ] S1 · Skeleton
- [ ] S2 · Create and redirect on Postgres only
- [ ] S3 · The pool experiment
- [ ] S4 · Cache
- [ ] S5 · Hot link and click counting
- [ ] S6 · Failure drills and write-up

### [Distributed rate limiter and load shedder](problems/p02-rate-limiter.md)

- [ ] S1 · In-process token bucket
- [ ] S2 · Redis sliding window counter in Lua
- [ ] S3 · GCRA or token bucket in Lua, and accuracy at scale
- [ ] S4 · Production features
- [ ] S5 · Concurrency limiter, load shedder, drills, write-up

### [Product catalog cache under fire](problems/p03-catalog-cache.md)

- [ ] S1 · Baseline
- [ ] S2 · Penetration
- [ ] S3 · Avalanche
- [ ] S4 · Multi-instance stampede
- [ ] S5 · Correct invalidation
- [ ] S6 · Redis down, and write-up

### [Idempotent wallet top-up API with a flaky gateway](problems/p04-idempotent-payments-api.md)

- [ ] S1 · Gateway mock and schema
- [ ] S2 · Key handling
- [ ] S3 · Charge and credit
- [ ] S4 · Chaos test and reconciliation

### [Notification platform (OTP, alerts and campaigns)](problems/p05-notification-platform.md)

- [ ] S1 · Kafka fundamentals in your lab
- [ ] S2 · API to Kafka to channel workers
- [ ] S3 · Retries and DLQ
- [ ] S4 · Preferences, caps and failover
- [ ] S5 · The campaign test
- [ ] S6 · Drills and write-up

### [Webhook delivery platform](problems/p06-webhook-delivery.md)

- [ ] S1 · Outbox relay
- [ ] S2 · Dispatcher and mock fleet
- [ ] S3 · Safe HTTP
- [ ] S4 · Retries, breaker, auto-disable, replay
- [ ] S5 · Load, drills, write-up

### [Durable job queue on Postgres, test-first](problems/p07-job-queue.md)

- [ ] S1 · Test plan and schema
- [ ] S2 · Enqueue and fetch
- [ ] S3 · Retries, dead jobs, unique jobs, cron
- [ ] S4 · Shutdown and leaks
- [ ] S5 · Benchmark and profile
- [ ] S6 · Bloat

### [Real-time ad-click aggregator with exactly-once counts](problems/p08-ad-click-aggregator.md)

- [ ] S1 · Generator and raw topic
- [ ] S2 · At-least-once aggregator
- [ ] S3 · Exactly-once inside Kafka
- [ ] S4 · Idempotent sink and late events
- [ ] S5 · Hot ad
- [ ] S6 · Reconciliation and write-up

### [Payment transfer system with a double-entry ledger](problems/p09-payment-transfer.md)

- [ ] S1 · Design round and doc
- [ ] S2 · Ledger core
- [ ] S3 · Transfers
- [ ] S4 · Hot account
- [ ] S5 · Withdrawals saga
- [ ] S6 · Events and read model
- [ ] S7 · Reconciliation
- [ ] S8 · Chaos and write-up

### [Flash sale and ticket drop without overselling](problems/p10-flash-sale.md)

- [ ] S1 · Design round and estimates
- [ ] S2 · The hot row
- [ ] S3 · Two faster designs
- [ ] S4 · Holds and confirmation
- [ ] S5 · Waiting room
- [ ] S6 · Redis loss drill and write-up

### [Chat and presence over WebSockets](problems/p11-chat-presence.md)

- [ ] S1 · Design round
- [ ] S2 · Single gateway
- [ ] S3 · Multi-gateway routing
- [ ] S4 · Sync and receipts
- [ ] S5 · Presence and slow consumers
- [ ] S6 · Crash drill and write-up

### [News feed with celebrity fan-out](problems/p12-news-feed.md)

- [ ] S1 · Design round and doc
- [ ] S2 · Push fan-out
- [ ] S3 · The celebrity test and the hybrid
- [ ] S4 · Edge cases and write-up

### [Ride matching with live driver locations](problems/p13-ride-matching.md)

- [ ] S1 · Design round and doc
- [ ] S2 · Ingest and index
- [ ] S3 · Matching
- [ ] S4 · Write-up

### [Shard a live system without downtime](problems/p14-live-sharding-migration.md)

- [ ] S1 · The plan
- [ ] S2 · Routing
- [ ] S3 · Copy and keep in sync
- [ ] S4 · Shadow reads and cutover
- [ ] S5 · Contract and write-up

## LLD drills

### [LLD-1 · LRU cache with TTL](lld/lld1-lru-ttl-cache.md)

- [ ] Done (tests pass, twist handled, notes written)

### [LLD-2 · Parking lot](lld/lld2-parking-lot.md)

- [ ] Done (tests pass, twist handled, notes written)

### [LLD-3 · Expense sharing (Splitwise-style)](lld/lld3-splitwise.md)

- [ ] Done (tests pass, twist handled, notes written)

### [LLD-4 · Movie ticket booking with seat holds](lld/lld4-movie-booking.md)

- [ ] Done (tests pass, twist handled, notes written)

### [LLD-5 · Elevator system](lld/lld5-elevator.md)

- [ ] Done (tests pass, twist handled, notes written)

### [LLD-6 · In-memory key-value store with transactions](lld/lld6-kv-store-transactions.md)

- [ ] Done (tests pass, twist handled, notes written)

## AI track

### [AI-1 · LLM gateway](ai/ai1-llm-gateway.md)

- [ ] S1 · Interface and mock
- [ ] S2 · Streaming
- [ ] S3 · Fallbacks and timeouts
- [ ] S4 · Limits, budgets, cache
- [ ] S5 · Dashboard and write-up

### [AI-2 · Retrieval-augmented answers with evals](ai/ai2-rag-with-evals.md)

- [ ] S1 · Eval set first
- [ ] S2 · Ingest pipeline
- [ ] S3 · Vector retrieval and the first scorecard
- [ ] S4 · Hybrid retrieval
- [ ] S5 · Answers with citations and refusal
- [ ] S6 · Regression gate and write-up

### [AI-3 · Support agent with tools and guardrails](ai/ai3-support-agent.md)

- [ ] S1 · Loop with a mock model
- [ ] S2 · Tools against your payment service
- [ ] S3 · Approval queue
- [ ] S4 · Injection tests
- [ ] S5 · Conversation evals
- [ ] S6 · Write-up

### [AI-4 · An MCP server for your own system](ai/ai4-mcp-server.md)

- [ ] S1 · Protocol and tools over stdio
- [ ] S2 · HTTP transport, auth, scoping, limits, audit
- [ ] S3 · Write-up

## Toy builds

- [ ] [T01 · Snowflake ID generator](toys/t01-snowflake-ids.md)
- [ ] [T02 · Consistent hash ring](toys/t02-consistent-hash-ring.md)
- [ ] [T03 · Bloom filter and HyperLogLog](toys/t03-bloom-and-hyperloglog.md)
- [ ] [T04 · MapReduce on goroutines](toys/t04-mapreduce.md)
- [ ] [T05 · Mini Kafka](toys/t05-mini-kafka.md)
- [ ] [T06 · LSM-tree key-value store](toys/t06-lsm-kv-store.md)
- [ ] [T07 · Raft leader election and log replication](toys/t07-raft-election.md)
- [ ] [T08 · Dynamo-style quorums](toys/t08-dynamo-quorum.md)
- [ ] [T09 · Lock service with leases and fencing tokens](toys/t09-lock-service-fencing.md)
- [ ] [T10 · Git's object model](toys/t10-git-objects.md)
- [ ] [T11 · Mini React reconciler (TypeScript)](toys/t11-mini-react-reconciler.md)
- [ ] [T12 · Attention, then FlashAttention's trick](toys/t12-attention-and-flash.md)
- [ ] [T13 · Byte-pair encoding tokenizer](toys/t13-bpe-tokenizer.md)
- [ ] [T14 · A minimal MCP server](toys/t14-mcp-server.md)
- [ ] [T15 · TrueTime and commit wait](toys/t15-truetime-commit-wait.md)
- [ ] [T16 · Circuit breaker, retry budget and adaptive concurrency](toys/t16-circuit-breaker.md)
- [ ] [T17 · Mini Redis](toys/t17-mini-redis.md)
- [ ] [T18 · A Kubernetes-style controller](toys/t18-k8s-controller.md)
- [ ] [T19 · Paged KV-cache allocator](toys/t19-paged-kv-cache.md)
- [ ] [T20 · Vector index from brute force to IVF](toys/t20-vector-index.md)
- [ ] [T21 · Trace context propagation](toys/t21-trace-propagation.md)

## Stories

Track reading on the site (each story has a "Mark as read" button). Aim for one a day.
