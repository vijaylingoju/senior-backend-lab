---
id: problems
title: Problems
track: index
summary: Fourteen production-style problems in three levels. Each one is a running service you load-test, break on purpose and document like a senior.
---
# Problems

Three levels. Each problem builds on the previous ones, so you reuse your skeleton, lab kit and habits instead of starting over.

| Level | Theme | Problems |
|---|---|---|
| 1 · Build it right | One service, production-grade, measured | [P01 URL shortener](p01-url-shortener.md), [P02 Rate limiter](p02-rate-limiter.md), [P03 Catalog cache](p03-catalog-cache.md) |
| 2 · Make it distributed | Kafka, async work, delivery semantics, testing | [P04 Idempotent payments API](p04-idempotent-payments-api.md), [P05 Notifications](p05-notification-platform.md), [P06 Webhooks](p06-webhook-delivery.md), [P07 Job queue](p07-job-queue.md), [P08 Ad-click aggregator](p08-ad-click-aggregator.md) |
| 3 · Own the system | Senior design, invariants, migrations | [P09 Payment transfer](p09-payment-transfer.md), [P10 Flash sale](p10-flash-sale.md), [P11 Chat](p11-chat-presence.md), [P12 News feed](p12-news-feed.md), [P13 Ride matching](p13-ride-matching.md), [P14 Live sharding](p14-live-sharding-migration.md) |

Every problem has the same sections: why it matters at senior level, recall questions from your earlier modules, the brief, functional and non-functional requirements with numbers, estimates, decisions to make (as ADRs), a session-by-session build plan with "done when" checks, failure drills, hints you open only when stuck, interview questions, linked stories and what to ship.

Your code goes in `solutions/<problem>/`, one Go module per problem. See the [solutions README](../solutions/README.md).
