---
id: senior-gap
title: The SDE-1 to Senior gap
track: guides
order: 1
summary: What actually changes between levels, what interviewers probe for, and which problem in this lab closes each gap.
---
# The SDE-1 to Senior gap

You already know a lot of mechanisms: worker pools, MVCC, isolation levels, row locks, cache-aside, outbox, singleflight, Redis locks. The gap to senior is not more mechanisms. It is **judgment about mechanisms under constraints**, shown through evidence.

An SDE-1 answers "how does X work?". An SDE-2 answers "how would you build Y?". A senior answers "Y will break here first, this is how I know, this is what it costs, and this is the plan I'd roll out on Monday".

## The gap, dimension by dimension

| Dimension | SDE-1 | SDE-2 | Senior | Staff / EM |
|---|---|---|---|---|
| Scope | A task or a ticket | A feature or a service | A system and its neighbours | Several teams' systems |
| Ambiguity | Gets clear specs | Clarifies specs | Writes the spec, picks what not to build | Picks which problems are worth solving |
| Design | Follows the design | Designs a service | Designs for failure, growth and change | Sets direction, standards, guardrails |
| Trade-offs | Knows one way | Knows two ways | Knows when each wins, with numbers | Knows the org cost of each |
| Operations | Fixes bugs | Owns alerts | Defines SLOs, runs incidents, writes postmortems | Shapes reliability culture |
| Quality | Writes tests | Writes the right tests | Designs for testability, failure drills | Raises the bar across teams |
| Data | Writes queries | Designs schemas | Plans migrations, consistency, ownership | Data strategy across services |
| Influence | Asks for help | Helps peers | Mentors, reviews designs, unblocks | Aligns teams and leadership |
| Communication | Status updates | Design docs | Decision records others can act on | Strategy docs, hiring bars |

## What a senior interview actually probes

1. **Do you clarify before you build?** Read/write ratio, consistency needs, scale, who the users are, what "done" means.
2. **Do you estimate?** Not perfectly. Roughly, fast, and you let the numbers change the design.
3. **Do you know where it breaks first?** Hot keys, hot rows, pool exhaustion, fan-out, retries amplifying an outage.
4. **Can you defend a trade-off with a failure scenario?** "If we pick at-least-once here, a consumer crash after the side effect but before the commit produces a duplicate email. We accept that for marketing mail but not for payouts, where we dedupe on an idempotency key."
5. **Can you operate it?** What you'd alert on, the dashboard you'd open first, the runbook step one.
6. **Can you evolve it?** How you'd shard it later, migrate it without downtime, roll it out behind a flag.
7. **Have you actually done it?** Interviewers follow up three levels deep. Evidence beats vocabulary. This is why every problem here makes you load-test, break and measure.

## Signals and anti-signals

Signals interviewers write down:
- States assumptions and numbers out loud, then revisits them.
- Names the failure mode before being asked.
- Says "it depends" and then says **on what**, and picks.
- Uses the simplest design that meets the requirement, and says what would make them change it.
- Talks about rollout, migration, metrics and on-call without prompting.

Anti-signals:
- Drawing Kafka, Redis, Cassandra and a service mesh for 50 requests a second.
- "We'll use a distributed lock" with no word about lease expiry or fencing.
- "Exactly-once" with no mention of idempotency.
- Never mentioning what happens when a dependency is slow (not down, **slow**).
- Memorised designs that collapse at the first "what if".

## How this lab closes each gap

| Gap | Where you close it |
|---|---|
| Estimation and capacity | Every problem's "Estimate before you design", the [numbers sheet](numbers.md) |
| Failure thinking | Every problem's "Failure drills" and the [incident stories](../stories/README.md) |
| Measured performance | [Observability lab](observability.md), k6 in every Level 1 and 2 problem |
| Data integrity under concurrency | [P04 Idempotent payments](../problems/p04-idempotent-payments-api.md), [P09 Payment transfer](../problems/p09-payment-transfer.md), [P10 Flash sale](../problems/p10-flash-sale.md) |
| Async and delivery semantics | [P05](../problems/p05-notification-platform.md), [P06](../problems/p06-webhook-delivery.md), [P08](../problems/p08-ad-click-aggregator.md) |
| Testing as design | [P07 Job queue](../problems/p07-job-queue.md) |
| Evolution and migration | [P14 Live sharding migration](../problems/p14-live-sharding-migration.md) |
| Architecture judgment | [Trade-off catalog](tradeoffs.md), the design-heavy problems P11 to P13 |
| Writing like a senior | [Senior artifacts](artifacts.md): design doc, ADR, runbook, postmortem for every problem |
| Machine coding in Go | [Go for LLD](go-for-lld.md) and the [LLD drills](../lld/README.md) |
| AI systems | [AI track](../ai/README.md) |

## The manager and staff-level round

Product companies at senior level often add a round about execution and leadership, sometimes run by an engineering manager. They want evidence of:

- **Ownership**: something you drove end to end, including the boring parts (migration, rollout, docs).
- **Judgment under constraints**: a time you cut scope, and how you decided.
- **Handling failure**: an incident you handled or a mistake you made, what you changed afterwards.
- **Influence without authority**: convincing a peer or another team with data, not volume.
- **Raising others**: reviews, mentoring, writing that others reused.

Build your story bank from two sources: your real work, and this lab. A failure drill you ran, measured and wrote a postmortem for is a real story about how you think. Never present lab work as production work. Say "in my practice lab I reproduced X and measured Y", which is honest and still impressive.

## The mindset shift in one list

- From "what is the right answer?" to "what are the options, and what does each cost?"
- From "it works" to "it works, here is the p99, and here is what happens when Redis is down".
- From "I built a feature" to "I owned an outcome".
- From "I know Kafka" to "I know when Kafka is the wrong tool".
