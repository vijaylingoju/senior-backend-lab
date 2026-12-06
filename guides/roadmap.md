---
id: roadmap
title: Roadmap and daily rhythm
track: guides
order: 0
summary: The order to work in, matched to where you are now (Redis), with session budgets, checkpoints and a 7-day interview crunch plan.
---
# Roadmap and daily rhythm

This plan follows the order you are already learning in: **Redis now, Kafka next, then testing, then system design**. Every problem reuses what the previous one built, so you never start from zero, and each one pulls back concepts you studied earlier so they don't fade.

## Units

- **Session** = 75 to 90 minutes of focused work. Every problem is budgeted in sessions.
- At **90 minutes a day, 6 days a week**, the core path is about **18 weeks**.
- At **3 hours a day**, it is about **10 weeks**.
- **Toy builds** are optional, one or two sessions each. Do them on weekends or when a story grabs you.

## The phases

| Phase | Weeks (90 min/day) | Theme | Work |
|---|---|---|---|
| A | 1 to 4 | Finish Redis, measure everything | [Lab kit](../lab-kit/README.md), [P01 URL shortener](../problems/p01-url-shortener.md), [P02 Rate limiter](../problems/p02-rate-limiter.md), [P03 Catalog cache](../problems/p03-catalog-cache.md), [LLD-1 Cache](../lld/lld1-lru-ttl-cache.md), [LLD-2 Parking lot](../lld/lld2-parking-lot.md) |
| B | 5 to 9 | Kafka and delivery semantics | [T05 Mini Kafka](../toys/t05-mini-kafka.md) warm-up, [P04 Idempotent payments API](../problems/p04-idempotent-payments-api.md), [P05 Notifications](../problems/p05-notification-platform.md), [P06 Webhooks](../problems/p06-webhook-delivery.md), [P08 Ad-click aggregator](../problems/p08-ad-click-aggregator.md), [LLD-4 Movie booking](../lld/lld4-movie-booking.md), [AI-1 LLM gateway](../ai/ai1-llm-gateway.md) |
| C | 10 to 11 | Testing and performance | [P07 Job queue](../problems/p07-job-queue.md) (test-first), profiling sprint on P01 and P05, [LLD-3 Splitwise](../lld/lld3-splitwise.md), [LLD-6 KV store](../lld/lld6-kv-store-transactions.md) |
| D | 12 to 18 | System design and ownership | [P09 Payment transfer](../problems/p09-payment-transfer.md), [P10 Flash sale](../problems/p10-flash-sale.md), [P11 Chat](../problems/p11-chat-presence.md), [P12 News feed](../problems/p12-news-feed.md), [P13 Ride matching](../problems/p13-ride-matching.md), [P14 Live sharding](../problems/p14-live-sharding-migration.md), [LLD-5 Elevator](../lld/lld5-elevator.md), [AI-2](../ai/ai2-rag-with-evals.md), [AI-3](../ai/ai3-support-agent.md), [AI-4](../ai/ai4-mcp-server.md) |

## Session budget per problem

| Work | Sessions | Work | Sessions |
|---|---|---|---|
| Lab kit | 1 | P08 Ad-click aggregator | 6 |
| P01 URL shortener | 6 | P09 Payment transfer | 8 |
| P02 Rate limiter | 5 | P10 Flash sale | 6 |
| P03 Catalog cache | 6 | P11 Chat and presence | 6 |
| P04 Idempotent payments API | 4 | P12 News feed | 4 |
| P05 Notification platform | 6 | P13 Ride matching | 4 |
| P06 Webhook delivery | 5 | P14 Live sharding | 5 |
| P07 Job queue | 6 | Each LLD drill | 2 |
| AI-1 to AI-4 | 5, 6, 6, 3 | Each toy build | 1 to 2 |

If a problem runs 50% over budget, stop, write down what blocked you, and move on. Come back after the next problem. Momentum matters more than completeness.

## The daily rhythm

**90 minutes (default)**
1. 10 min: **Recall**. Answer the current problem's "Recall first" questions from memory, then check. This is what stops earlier modules from fading.
2. 60 min: **Build** the next unchecked milestone.
3. 15 min: **Write**. One ADR, one results table, or one paragraph of what surprised you.
4. 5 min: **Commit** and tick the milestone on the site.

**60 minutes (busy day)**: 5 min recall, 45 min build, 10 min write. Never skip the write step; it is what turns code into interview stories.

**3 hours (deep day)**: the 90-minute block, then 30 min reading one story, then 45 min explaining today's design out loud as if in an interview (record yourself on your phone), then 15 min of fixes.

**Away from the laptop**: read one [story](../stories/README.md) and answer its "Ask yourself" questions in your head. Each story links to the problem where you build or break the same thing.

## Interview-ready checkpoints

You are job-hunting now, so you will interview before you finish. That is fine; the order front-loads what interviews ask most.

| After | You can credibly handle |
|---|---|
| Phase A (week 4) | URL shortener, rate limiter and caching rounds with measured numbers; two machine-coding patterns in Go |
| Phase B (week 9) | Notification system, webhooks, Kafka delivery semantics, idempotency: the core of most SDE-2 backend loops |
| Phase C (week 11) | Testing and profiling depth; "how do you know it works?" follow-ups |
| Phase D (week 18) | Senior-level design rounds, payments and inventory consistency, migrations, the leadership round |

## The 7-day crunch (an interview is scheduled)

Pause the roadmap and do this instead:

| Day | Do |
|---|---|
| 1 | Re-read the [interview playbook](playbook.md) and [numbers](numbers.md). Do one timed 45-minute design of P01 on paper, out loud. |
| 2 | Timed LLD drill in Go (90 min), the one closest to the company's domain. |
| 3 | Timed design of P05 (notifications). Review against its requirements list. |
| 4 | Re-read your own ADRs and results from finished problems; turn three into 2-minute stories. |
| 5 | Timed design of the problem closest to the company (payments: P09; marketplace: P10; social: P12). |
| 6 | Behavioral: prepare 6 stories using the [senior gap](senior-gap.md) leadership list. |
| 7 | Light: read two incident stories, sleep early. |

## Rules that keep this sustainable

- **One problem at a time.** Finish or consciously park it.
- **No tutorials mid-problem.** Read the docs of the one thing you're stuck on, then ask your coach for hint level 1 (see [coach rules](coach.md)).
- **Measure before you optimise.** Every performance claim in your README needs a k6 run behind it.
- **Write it down the same day.** A results table written a week later is fiction.
