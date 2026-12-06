---
id: p05-notification-platform
title: Notification platform (OTP, alerts and campaigns)
track: problems
level: 2
phase: B
sessions: 6
days: 4 to 6
stack: Go, Kafka (franz-go), PostgreSQL, Redis, k6, Prometheus, Grafana
concepts: topic and partition design, consumer groups, commit strategies, idempotent consumers, retry topics, dead-letter queues, priority isolation, provider failover, frequency caps, consumer lag
stories: n05, i37, i15, n28, n32
toys: t05
summary: The most-asked design question in Indian product-company loops, built for real. Keep OTPs fast while a 5-million-user campaign runs, never send an OTP twice, and fail over when an SMS provider dies.
---
# P05 · Notification platform (OTP, alerts and campaigns)

Interviewers love this one because it touches everything: async processing, priorities, delivery guarantees, third-party failure and user experience. It is your first Kafka problem, so it starts with the fundamentals (partitions, consumer groups, offsets) and ends at senior concerns (isolation, failover, lag).

## Why this problem (the senior angle)

- **Priority isolation** is the core: an OTP stuck behind 5 million marketing messages is an outage, even if every component is healthy.
- **Delivery semantics** become concrete: what happens if a consumer crashes after sending an SMS but before committing the offset?
- **Third parties fail** in partial, slow and weird ways. Failover design is a senior conversation.

## Recall first

1. Worker pools limit concurrency but don't make work durable. What does Kafka add, and what does it not add?
2. What is the difference between at-most-once and at-least-once in terms of *when you commit the offset*?
3. Why is the transactional outbox needed if the API already writes to Postgres?
4. A poison message fails forever. What should a consumer do with it?
5. How does a token bucket per user help with notification fatigue?

## The brief

A fintech app sends three kinds of notifications: **OTPs** (must arrive in seconds), **transaction alerts** (must never be lost, a few seconds' delay is fine) and **marketing campaigns** (up to 5 million users at once, can be dropped after 24 hours). Channels: SMS, email and push. There are two SMS providers; the primary is cheaper and sometimes degrades. Users have preferences (opt-outs, quiet hours 22:00 to 08:00 for marketing) and complain when they get more than 3 marketing messages a day.

## Requirements

### Functional
1. `POST /notifications` (single) and `POST /campaigns` (audience query plus template).
2. Templates with variables; per-channel rendering.
3. User preferences, quiet hours for marketing, a daily cap for marketing per user.
4. Delivery status per notification: queued, sent, delivered (from provider callbacks), failed.
5. SMS provider failover.

### Non-functional
| Requirement | Target |
|---|---|
| OTP end to end | p99 < 5 s, **including while a 5M campaign runs** |
| Transaction alerts | Never lost after the API returns 202 |
| Duplicates | An OTP or alert is never sent twice for the same notification ID (best effort for marketing) |
| Campaign throughput | 5M messages within 1 hour (about 1,400/s) |
| Provider outage | Failover within 30 s of sustained errors |

## Estimate before you design

How many partitions does a 1,400/s campaign need if one consumer handles 200 sends/s (sends are I/O bound, about 100 ms each)? How many concurrent sends is that (Little's Law)? How much Kafka storage does a 5M campaign use at 1 KB per message?

## Design decisions you must make

1. **Topics.** One topic with a priority field, or a topic per priority? Per channel? Think about what a 5M backlog does to a consumer reading the same partition as OTPs.
2. **Partition key.** User ID, notification ID, or none? What ordering do you actually need?
3. **When to commit.** After the provider accepts? What duplicate window does that create, and how do you close it (dedupe store keyed by notification ID, with what TTL, checked when)?
4. **Retries.** In-consumer retries block the partition. Retry topics with delays (retry-30s, retry-5m) plus a DLQ don't. What about ordering then?
5. **Campaign expansion.** Who turns "all users in Bengaluru" into 5M messages? Reading 5M rows: keyset pagination, batch size, and what if the expander crashes halfway?
6. **Provider failover.** Circuit breaker per provider. Who decides to switch back?

## Build plan

- [ ] **S1 · Kafka fundamentals in your lab.** Create topics with partitions; produce with `acks=all` and idempotence on; run a consumer group of 3 and watch a rebalance when you kill one. Print partition, offset and key for each message. **Done when** you can explain from your own logs what happened during the rebalance.
- [ ] **S2 · API to Kafka to channel workers.** API validates, writes to Postgres, publishes (outbox or direct, decide and write the ADR). Workers per channel with a mock provider (configurable latency and error rate). Commit after send. **Done when** killing a worker mid-batch produces duplicates you can count, and the dedupe store then removes them.
- [ ] **S3 · Retries and DLQ.** Retry topics with delay, max attempts, DLQ with the error and attempt history, a tool to replay from the DLQ. **Done when** a poison message ends in the DLQ without blocking anything else.
- [ ] **S4 · Preferences, caps and failover.** Preferences cache, quiet hours (delay vs drop), daily cap with Redis, two SMS providers behind a breaker. **Done when** you can show failover on the dashboard by breaking the primary mock.
- [ ] **S5 · The campaign test.** Expander for 5M seeded users. During the campaign, k6 sends OTPs at 50/s. **Done when** OTP p99 stays under 5 s for the whole campaign and the consumer-lag panel shows the campaign draining at the expected rate.
- [ ] **S6 · Drills and write-up.**

## Failure drills

1. **Kill a consumer** mid-campaign. Measure the rebalance pause and the duplicates.
2. **Primary SMS provider at 50% errors, then 20 s latency.** Which one does your breaker catch, and how fast?
3. **Stop the Postgres used by the preferences lookup.** Do workers block, fail open (send anyway) or fail closed? For OTPs? For marketing?
4. **Kafka broker restart** (if you run three brokers). What did producers see?

## Hints

<details><summary>Hint 1: priority isolation</summary>

Separate topics (and separate consumer groups and worker pools) for OTP, transactional and bulk. Different priorities never share a partition, so a bulk backlog cannot delay an OTP. Give OTP workers their own provider quota too, or the campaign can exhaust the provider's rate limit.
</details>

<details><summary>Hint 2: the dedupe window</summary>

Before sending: `SET sent:{notification_id} 1 NX EX 86400`. If it already exists, skip and commit. If the send fails, delete the key so a retry can send. Think about crashes between SET and send (a message is then never sent: is that acceptable for OTPs?). The alternative is a status row in Postgres updated after send, which has the opposite failure mode. Pick per priority.
</details>

## Interview questions

1. Design a notification system for 100 million users. Start with the requirements you'd ask about.
2. How do you guarantee an OTP is never sent twice? Can you?
3. How do you prevent a marketing campaign from slowing down OTPs?
4. A consumer group has 12 partitions and you scale consumers to 20. What happens?
5. How would you implement "send at 9 AM in the user's time zone" for 50 million users?
6. What metrics and alerts would you set up on day one?

## Real-world reading

- [How LinkedIn built Kafka](../stories/innovations/n05-kafka.md).
- [AWS Kinesis and the thread limit](../stories/incidents/i37-aws-kinesis-threads.md): when adding capacity caused the outage.
- [Slack's January 2021 outage](../stories/incidents/i15-slack-autoscaling-spiral.md): autoscaling and a network that couldn't keep up.
- [Chaos Monkey](../stories/innovations/n28-chaos-monkey.md) and [error budgets](../stories/innovations/n32-sre-error-budgets.md).

## Ship it

`solutions/p05-notifications/`: services, topic design doc with partition math, ADRs for commit strategy and dedupe, the campaign results, a runbook entry for "OTP latency high".
