---
id: playbook
title: Interview playbook
track: guides
order: 2
summary: Time-boxed frameworks for the system design round, the Go machine-coding round and the senior behavioral round.
---
# Interview playbook

Three rounds decide most senior backend loops: **system design (HLD)**, **machine coding or low-level design (LLD)**, and **behavioral or leadership**. Each has a shape. Practise the shape until it is automatic, so your attention goes to the problem.

## System design: 45 to 60 minutes

| Minutes | Step | What you say and draw |
|---|---|---|
| 0 to 5 | Clarify | Users, core use cases, what is out of scope. Read/write ratio. Consistency needs. Latency targets. |
| 5 to 10 | Estimate | Requests per second (average and peak), storage per year, bandwidth, the one number that drives the design. |
| 10 to 15 | API and data model | 3 to 5 endpoints with request and response. Tables or entities with keys. Name the access patterns. |
| 15 to 25 | High-level design | Boxes for the request path. Walk one write and one read end to end. Simplest thing that meets the numbers. |
| 25 to 40 | Deep dives | Two or three, chosen by you before the interviewer picks: the hottest path, the hardest consistency problem, the scaling bottleneck. |
| 40 to 45 | Failures and evolution | What breaks first, how you'd detect it, what you'd change at 10x. Rollout and migration. |

### Questions to ask in the first five minutes

- Who calls this, a browser, a mobile app or other services?
- Roughly how many users, and how many daily actives?
- What is the read-to-write ratio?
- Is it okay if a user sees slightly old data? For how long?
- Can we lose a write? Can we process one twice?
- What latency does the user notice? p99 or average?
- Single region or global?
- Is there anything legally or financially sensitive (money, PII)?

### Deep-dive menu

Pick the ones that fit. Each links to the problem where you build it for real.

- **Hot key or hot row**: [P01](../problems/p01-url-shortener.md), [P10](../problems/p10-flash-sale.md), [P12](../problems/p12-news-feed.md)
- **Cache consistency and stampede**: [P03](../problems/p03-catalog-cache.md)
- **Idempotency and exactly-once effects**: [P04](../problems/p04-idempotent-payments-api.md), [P08](../problems/p08-ad-click-aggregator.md)
- **Ordering and retries in async pipelines**: [P05](../problems/p05-notification-platform.md), [P06](../problems/p06-webhook-delivery.md)
- **Money and invariants**: [P09](../problems/p09-payment-transfer.md)
- **Fan-out**: [P11](../problems/p11-chat-presence.md), [P12](../problems/p12-news-feed.md)
- **Geo and high write rate**: [P13](../problems/p13-ride-matching.md)
- **Sharding and migration**: [P14](../problems/p14-live-sharding-migration.md)

### How to state a trade-off

Use this sentence shape: **"I'd pick A over B because of requirement R. The cost is C. If R changed to R2, I'd switch to B."**

> "I'd count clicks in Redis and flush to Postgres every second rather than update the row per click, because one viral link would otherwise turn a single row into a lock hotspot. The cost is that a Redis crash can lose up to a second of counts, which is fine for analytics. If counts were billable, I'd write click events to Kafka and aggregate them with exactly-once semantics instead."

## Machine coding in Go: 90 to 120 minutes

| Minutes | Step |
|---|---|
| 0 to 10 | Clarify scope. List entities and operations. Agree what to skip. |
| 10 to 20 | Write the types and interfaces first, no bodies. Say out loud where extension points are. |
| 20 to 60 | Implement the happy path end to end. Runnable `main` or test early. |
| 60 to 75 | Concurrency: which state is shared, what protects it. Run with `-race`. |
| 75 to 90 | Edge cases and table-driven tests. |
| 90+ | Walk through how you'd add the next feature without editing existing code. |

What evaluators score: **working code**, **clear separation** (domain, service, storage), **extensibility** (new strategy or type without touching old code), **correct concurrency**, **tests**, **naming**. Read [Go for LLD](go-for-lld.md) for how each pattern looks in Go.

## Behavioral and leadership: 45 minutes

Prepare 6 to 8 stories, each told in **2 minutes** with this shape:

1. **Context** in two sentences: the system and the stakes.
2. **The hard part**: the conflict, the ambiguity or the failure.
3. **What you did**, in first person, with the decision and the reason.
4. **Result** with a number if you have one.
5. **What you'd do differently**. Seniors always have this.

Cover these themes: an outage or bug you owned, a disagreement on a design, a time you cut scope, a time you improved something nobody asked you to, mentoring or reviewing, learning something fast, a mistake.

Rules: only real work, never inflate your role, and say "we" for team work and "I" for your part. Lab work is fine as long as you call it lab work.

## Common traps

- Starting to draw before asking a single question.
- Spending 20 minutes on the database choice. Pick, justify in one sentence, move on.
- Saying "microservices" without saying why the boundaries are where they are.
- Ignoring the write path because the read path is more fun.
- Going silent. Think out loud; the interviewer grades your reasoning, not your final diagram.
