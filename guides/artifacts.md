---
id: artifacts
title: Senior artifacts and templates
track: guides
order: 7
summary: Design doc, ADR, capacity sheet, runbook, postmortem and results report templates. Every problem asks you to produce some of these.
---
# Senior artifacts and templates

Seniors are judged by what others can act on without them. Each problem in this lab asks for a few of these documents in its folder. Keep them short. A one-page design doc that a teammate can review in ten minutes beats a ten-page one nobody reads.

## Design doc (one to two pages)

```markdown
# <System> design

## Context
What exists today and why we're changing it. Two or three sentences.

## Goals and non-goals
- Goal: ...
- Non-goal: ... (what we deliberately won't do)

## Requirements
Functional, non-functional with numbers.

## Estimates
RPS, storage, the number that drives the design.

## Design
Diagram. One write path and one read path walked end to end.

## Alternatives considered
Each with why it lost.

## Failure modes
What breaks, how we detect it, what happens to users.

## Rollout
Flags, migration steps, how we roll back.

## Open questions
```

## ADR: architecture decision record (half a page)

```markdown
# ADR-003: Count clicks in Redis, flush to Postgres every second

Status: accepted
Context: A viral link can receive 5k clicks/s. Updating one row per click makes it a lock hotspot.
Decision: INCR in Redis; a flusher batches counts into Postgres every second.
Consequences: Up to 1 s of counts lost if Redis crashes. Counts are approximate in real time.
Alternatives: per-click UPDATE (hot row), Kafka + aggregator (more infra than needed today).
Revisit when: counts become billable.
```

## Capacity sheet

```markdown
| Quantity | Value | How |
|---|---|---|
| Peak reads | 12k/s | 4k avg × 3 |
| Cache hit ratio needed | 95% | DB can take ~600/s comfortably |
| DB connections needed | 6 | 600/s × 10 ms (Little's Law) |
```

## Runbook entry

```markdown
## Alert: redirect p99 > 100 ms for 5 min
1. Open the service dashboard. Is it all routes or one?
2. Check Redis hit ratio. If it dropped, check Redis health and recent deploys.
3. Check pool wait duration. If rising, check slow queries (pg_stat_activity).
4. Mitigate first: roll back the last deploy / scale out / enable degraded mode.
5. Escalate to: <owner> after 15 minutes without mitigation.
```

## Postmortem (blameless)

```markdown
# Postmortem: <title>
Impact: who, what, how long, how measured.
Timeline: detection, escalation, mitigation, resolution (with times).
Root cause: the mechanism, not the person.
Trigger vs cause: what set it off vs why it could happen.
What went well / what went poorly / where we got lucky.
Action items: each with an owner and a due date; prefer fixes that remove the class of bug.
```

Every failure drill you run in this lab should end with a short postmortem in that problem's folder. Those become your leadership-round stories.

## Results report (per problem)

```markdown
## Results
Machine: <cpu, ram>. Lab kit version: <git sha>.
| Run | Change | Rate | p50 | p99 | Errors | Note |
Conclusion in two sentences: what limited throughput and what fixed it.
```
