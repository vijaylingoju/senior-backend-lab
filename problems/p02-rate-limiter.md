---
id: p02-rate-limiter
title: Distributed rate limiter and load shedder
track: problems
level: 1
phase: A
sessions: 5
days: 3 to 5
stack: Go, Redis (Lua), k6, Prometheus, Grafana
concepts: token bucket, sliding window, GCRA, Redis Lua atomicity, fail-open vs fail-closed, shadow mode, concurrency limits, load shedding
stories: i08, i05, n22, n31
toys: t16, t17
summary: Build the limiter every API gateway has, make it correct across ten instances, and add the two things juniors forget, shadow mode and a plan for when Redis is down.
---
# P02 · Distributed rate limiter and load shedder

"Design a rate limiter" is asked everywhere because it fits in 45 minutes and still has real depth: algorithms, atomicity, distributed accuracy, failure policy and rollout. This problem also finishes two items on your Redis list: **atomic operations with Lua** and **rate limiting**.

## Why this problem (the senior angle)

- Algorithms are the easy part. The senior questions are: *what happens at 10 instances, when Redis is slow, and on the day you turn it on?*
- A limiter sits on the hot path of every request, so its own latency budget is about 1 to 2 ms.
- Turning a limiter on in production without **shadow mode** is how teams block their biggest customer on launch day.

## Recall first

1. Why is `INCR key` followed by `EXPIRE key 60` unsafe as two commands? What exact state can it leave behind?
2. What guarantees does a Redis Lua script give you, and what does it block while it runs?
3. TTL returns -1. What does that mean, and why is it dangerous for a limiter key?
4. Middleware order: should rate limiting run before or after authentication? Why?
5. `context.WithTimeout` of 5 ms around a Redis call: what does your code do when it fires?

## The brief

Your company exposes a public API used by about 3,000 partner integrations. One partner's retry bug recently sent 40x their normal traffic and slowed the API for everyone. Leadership wants per-partner limits, a per-IP limit for unauthenticated endpoints, and protection for the whole fleet when traffic exceeds capacity. Ten API instances run behind a load balancer.

## Requirements

### Functional
1. A Go middleware package configured by rules: key extractor (API key, IP, route), algorithm, limit and window.
2. Over-limit requests get `429` with `Retry-After` and `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` headers.
3. **Shadow mode** per rule: evaluate and record, but never block.
4. A **concurrency limiter**: at most N in-flight requests per partner for expensive endpoints.
5. A **fleet load shedder**: when in-flight requests on an instance exceed a threshold, reject low-priority traffic first.
6. A read-only admin endpoint showing current usage for a key.

### Non-functional
| Requirement | Target |
|---|---|
| Added latency | p99 < 2 ms per decision |
| Accuracy across 10 instances | Admitted requests no more than 2% above the limit |
| Throughput | 20,000 decisions/s on your laptop |
| Redis down | Documented policy per rule (open or closed), decided within 5 ms, no pile-up |
| Memory | In-process state for idle keys must be reclaimed |

## Estimate before you design

3,000 partners, each with 2 rules, plus per-IP keys for anonymous traffic (assume 200,000 distinct IPs a day). How many Redis keys at peak? Memory per key? At 20,000 decisions/s, how many Redis round trips per second, and what fraction of Redis's capacity is that?

## Design decisions you must make

1. **Algorithm per rule.** Fixed window (simple, bursts at the boundary), sliding log (exact, memory heavy), sliding window counter (Cloudflare-style approximation), token bucket (bursty-friendly), GCRA (one timestamp per key). Pick one per rule type and justify.
2. **Where is state?** Redis for global accuracy versus local buckets for zero latency, or a hybrid: local buckets that periodically reconcile with Redis. What accuracy do you lose with the hybrid?
3. **Whose clock?** Instance clocks drift. Use Redis `TIME` inside the script, or pass the instance time in? What breaks in each case?
4. **Fail open or closed when Redis is unreachable?** Per rule. Write down who gets hurt in each case.
5. **Rule rollout.** How does a new rule go from config to enforced without blocking legitimate traffic?

## Build plan

- [ ] **S1 · In-process token bucket.** `Allow(key) (bool, retryAfter)` with a mutex per shard of keys (not one global lock), idle-key eviction, benchmarks with `testing.B` at 1, 8 and 64 goroutines. **Done when** `go test -race` passes and the benchmark shows how sharding the lock changes throughput.
- [ ] **S2 · Redis sliding window counter in Lua.** One script, one round trip, keys with TTL set atomically. **Done when** a test with 50 goroutines across 3 processes never admits more than limit + 2% in any window.
- [ ] **S3 · GCRA or token bucket in Lua, and accuracy at scale.** Run 3 to 5 instances (`docker compose up --scale api=5`) behind the lab's Nginx. k6 drives one key at 3x its limit. **Done when** your README shows admitted rate versus limit per algorithm.
- [ ] **S4 · Production features.** Rules config, headers, shadow mode, per-rule fail policy with a short timeout and a circuit breaker around Redis, metrics (`decisions_total{rule,result}`, `limiter_redis_errors_total`, decision latency). **Done when** you can flip a rule from shadow to enforce without a restart.
- [ ] **S5 · Concurrency limiter, load shedder, drills, write-up.** **Done when** the drills below are written up.

## Failure drills

1. **Redis latency 50 ms** (Toxiproxy). Does your timeout fire? What does p99 of the whole API look like? Does the breaker open?
2. **Redis down.** Verify each rule follows its documented policy. Count how many requests a fail-closed rule rejected.
3. **Retry storm.** A k6 client that retries 429s immediately without backoff. What happens to Redis load? What header or policy discourages this?
4. **Hot key.** One partner at 50x. Is any other partner's latency affected? (Redis is single-threaded: think about it.)

## Hints

<details><summary>Hint 1: sliding window counter math</summary>

Keep counts for the current and previous fixed windows. Estimated count = `prev × (window − elapsed) / window + current`. Admit if the estimate is below the limit, then increment current. Both windows' keys get a TTL of two windows. All of this inside one Lua script.
</details>

<details><summary>Hint 2: GCRA in one key</summary>

Store the theoretical arrival time (TAT). Emission interval T = window / limit; burst tolerance τ = T × (burst − 1). On a request at time now: `tat = max(stored, now)`; if `tat − now > τ`, reject with retry-after `tat − now − τ`; else store `tat + T` with a TTL and admit.
</details>

<details><summary>Hint 3: a load shedder that protects what matters</summary>

Track in-flight requests with an atomic counter. Above 80% of capacity, reject requests marked low priority (batch exports, retries carrying a header); above 95%, reject everything except health checks and payments. Stripe described a similar split between critical and non-critical traffic.
</details>

## Interview questions

1. Design a rate limiter for 1 million requests a second across three regions. Global or per-region limits?
2. Why does the fixed window allow 2x the limit, and when is that acceptable?
3. Your limiter adds 3 ms to every request. Product says that's too much. Options?
4. A partner complains they're limited at 900 requests when their limit is 1,000. How do you debug it?
5. How do you roll out a new limit for 3,000 partners safely?
6. Rate limiting versus load shedding versus backpressure: what's the difference?

## Real-world reading

- [Google Cloud's global outage from a null field](../stories/incidents/i08-google-service-control-null.md): a quota system, a missing feature flag, and restarts without backoff.
- [Cloudflare's regex outage](../stories/incidents/i05-cloudflare-regex-outage.md): a rule pushed everywhere at once.
- [How Redis was born](../stories/innovations/n22-redis.md) and [TCP congestion control](../stories/innovations/n31-tcp-congestion-control.md), the ancestor of every adaptive limiter.

## Stretch

- An adaptive concurrency limit using AIMD (see [T16](../toys/t16-circuit-breaker.md)).
- Token-based limits for an LLM API (you'll reuse this in [AI-1](../ai/ai1-llm-gateway.md)).

## Ship it

`solutions/p02-rate-limiter/`: the middleware package with tests and benchmarks, a demo API, Lua scripts with comments, accuracy results per algorithm, ADRs for algorithm choice and fail policy, a rollout plan.
