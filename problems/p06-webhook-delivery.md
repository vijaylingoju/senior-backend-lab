---
id: p06-webhook-delivery
title: Webhook delivery platform
track: problems
level: 2
phase: B
sessions: 5
days: 4 to 5
stack: Go, PostgreSQL, Kafka, a mock receiver fleet
concepts: transactional outbox relay, head-of-line blocking, per-tenant isolation, exponential backoff with jitter, circuit breakers, HMAC signatures and replay protection, SSRF defence, keyset pagination
stories: n27, n29, i15
toys: t16, t21
summary: Deliver events to thousands of merchant endpoints you don't control. One merchant's dead server must never delay anyone else's events, and a malicious URL must never reach your internal network.
---
# P06 · Webhook delivery platform

Payment gateways, Git hosts and SaaS products all send webhooks. Delivering them looks like "POST some JSON with retries" until you meet real endpoints: slow ones, dead ones, ones that return 200 after 29 seconds, and one that points at your cloud metadata server.

## Why this problem (the senior angle)

- **Isolation between tenants.** The naive Kafka design (partition by merchant, consume in order) lets one slow merchant block every other merchant on that partition. This is head-of-line blocking, and spotting it is a senior signal.
- **Security** is part of the design, not an add-on: signatures, replay protection and SSRF.
- **Retries over days** need durable scheduling, not `time.Sleep`.

## Recall first

1. Walk through the outbox pattern. What guarantees does it give and what delay does it add?
2. Why do retries need jitter? What happens without it after an outage?
3. Keyset pagination: write the `WHERE` clause for "next page after (created_at, id)".
4. Which timeouts does an `http.Client` need beyond `Timeout`?
5. What does a circuit breaker's half-open state do?

## The brief

You run a payments platform. Merchants register HTTPS endpoints and subscribe to event types (`payment.succeeded`, `refund.created`). Events are produced by other services. Merchants complain about missed events and about events arriving out of order. Security has asked how you stop a merchant from registering `http://169.254.169.254/` as their endpoint.

## Requirements

### Functional
1. Endpoint registration with event-type subscriptions and a signing secret.
2. Producer services emit events reliably (outbox in the producer's database, relayed to Kafka).
3. Delivery with signature header `Webhook-Signature: t=<unix>,v1=<hex hmac>` over `t.body`.
4. Retries with exponential backoff and jitter for up to 3 days, then mark failed.
5. Endpoint health: auto-disable after sustained failure, with a notification to the merchant.
6. Event listing and manual replay per endpoint (keyset pagination).

### Non-functional
| Requirement | Target |
|---|---|
| Delivery latency for healthy endpoints | p99 < 2 s from event creation, even while 10% of endpoints are down or slow |
| Durability | No event lost after the producer's transaction commits |
| Ordering | Per endpoint, best effort; every event carries a sequence number so merchants can reorder |
| Security | No delivery to private, loopback or link-local addresses, including via DNS tricks |
| Scale | 1,000 endpoints, 2,000 events/s on your laptop |

## Design decisions you must make

1. **Dispatch model.** (a) Kafka partition per merchant hash, consumed in order. (b) Kafka for intake, then a Postgres `deliveries` table with `next_attempt_at`, workers pulling with `SKIP LOCKED`. (c) Per-endpoint in-memory queues with a bounded worker pool. Analyse head-of-line blocking and durability for each.
2. **Ordering versus availability.** If event 5 for an endpoint is failing, do you hold event 6? Strict ordering means one bad event stalls a merchant for days.
3. **Concurrency per endpoint.** How many in-flight requests to one merchant? (Little's Law with their latency.)
4. **SSRF.** Validating the URL at registration is not enough. Why? (DNS can change. Redirects.)

## Build plan

- [ ] **S1 · Outbox relay.** A producer service writes business row and outbox row in one transaction; a relay publishes to Kafka and marks rows sent. **Done when** killing the relay mid-batch causes duplicates but never losses, and the event ID lets consumers dedupe.
- [ ] **S2 · Dispatcher and mock fleet.** A mock receiver that hosts 1,000 endpoints with assigned behaviours: fast, slow (10 s), 500s, connection reset, 200 after 29 s. Implement your dispatch model. **Done when** healthy endpoints meet p99 < 2 s while 10% misbehave.
- [ ] **S3 · Safe HTTP.** Client with connect, TLS handshake, response-header and total timeouts; response body read limit; no redirects; a `net.Dialer` with a `Control` function that rejects private and link-local IPs after DNS resolution. HMAC signing with timestamp. **Done when** tests prove `localhost`, `10.x`, `169.254.169.254` and a hostname that resolves to `127.0.0.1` are all refused.
- [ ] **S4 · Retries, breaker, auto-disable, replay.** Backoff with full jitter, per-endpoint breaker, auto-disable after N consecutive failures across at least 24 h (simulate time with a clock interface), event listing with keyset pagination and replay. **Done when** a dead endpoint costs almost nothing (the breaker skips it) and comes back cleanly.
- [ ] **S5 · Load, drills, write-up.** Add OpenTelemetry tracing across producer, Kafka and dispatcher, and view a trace in Jaeger ([T21](../toys/t21-trace-propagation.md) explains the propagation). **Done when** the drills are written up.

## Failure drills

1. **30% of endpoints go dark for 10 minutes, then recover all at once.** Do retries stampede them? Does jitter spread them?
2. **Postgres failover** (restart the container). Any lost deliveries? Any double deliveries?
3. **A merchant secretly points their DNS at 127.0.0.1** after registration. Does your dialer catch it?

## Hints

<details><summary>Hint 1: why the deliveries table wins here</summary>

Kafka gives ordered intake and replay. Per-endpoint retries with long delays don't fit a log well: you can't skip a message and come back in 3 hours without either blocking the partition or re-publishing. A table with `next_attempt_at` and an index on it turns retry scheduling into a query. Many production systems combine both: Kafka in, a scheduler table for attempts.
</details>

<details><summary>Hint 2: SSRF at connect time</summary>

`net.Dialer{Control: func(network, address string, c syscall.RawConn) error { ... }}` receives the resolved IP:port. Parse it and reject loopback, private, link-local, multicast and unspecified ranges (`netip.Addr` has methods for each). Because the check runs after resolution, DNS rebinding can't slip past it.
</details>

## Interview questions

1. Design a webhook system for a payment company. How do you handle a merchant whose server is down for two days?
2. How should a merchant verify a webhook is genuine and not replayed?
3. Why not partition Kafka by merchant and process in order?
4. How do you let merchants replay a day of events without hurting everyone else?
5. Your retry queue has 40 million pending deliveries after a regional outage. What do you do?

## Real-world reading

- [Circuit breakers, from Release It! to Hystrix](../stories/innovations/n27-circuit-breakers.md).
- [Dapper and distributed tracing](../stories/innovations/n29-dapper-tracing.md).

## Ship it

`solutions/p06-webhooks/`: relay, dispatcher, mock fleet, SSRF tests, a merchant-facing doc on verifying signatures, ADRs for the dispatch model and ordering policy.
