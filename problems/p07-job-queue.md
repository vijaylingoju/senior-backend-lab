---
id: p07-job-queue
title: Durable job queue on Postgres, test-first
track: problems
level: 2
phase: C
sessions: 6
days: 4 to 6
stack: Go, PostgreSQL, testcontainers-go, goleak, pprof
concepts: SKIP LOCKED, leases and heartbeats, at-least-once execution, fake clocks, integration tests, property-style concurrency tests, race detector, benchmarks, pprof, goroutine leaks, table bloat and vacuum
stories: i21, n33, n24
toys: t09
summary: Your testing module, applied. Build the background-job library every startup ends up writing, and prove its guarantees with tests you design before the code.
---
# P07 · Durable job queue on Postgres, test-first

Every backend has background jobs: send the receipt, resize the image, retry the webhook. Many teams use Postgres as the queue because the job can be enqueued **in the same transaction** as the business change. This problem is your testing and profiling module in disguise: you'll write the test plan first, then build until it passes.

## Why this problem (the senior angle)

- "How do you know it works?" is the follow-up that separates levels. Here the answer is a suite that tests **properties** (every job runs at least once, no job runs on two workers at the same time while its lease is valid), not just paths.
- Time-dependent code (leases, backoff, schedules) is untestable without a **fake clock**. Designing for testability is a design skill.
- A queue table churns rows constantly, which makes Postgres MVCC and vacuum visible. You studied them; now you'll watch dead tuples pile up.

## Recall first

1. What does `SKIP LOCKED` skip, and what anomaly does that allow that you must design around?
2. Why can a long-running transaction stop vacuum from cleaning a busy table?
3. What is a goroutine leak? Give two ways to cause one.
4. Table-driven tests and subtests: why is `t.Run` per case better than a loop of asserts?
5. What does the race detector find, and what can't it find?

## The brief

A product team needs background jobs with: enqueue inside a business transaction, delayed jobs, retries with backoff, priorities, unique jobs ("only one pending `rebuild-index` per shop"), cron-style recurring jobs, and clean shutdown in Kubernetes. They want a library, not a new service.

## Requirements

### Functional
1. `Enqueue(ctx, tx, job)` using the caller's transaction; `EnqueueAt` for delayed jobs.
2. Workers fetch with priority, honour `run_at`, hold a **lease** extended by heartbeats.
3. Retries with backoff, max attempts, then a dead state with last error.
4. Unique jobs by key while pending or running.
5. Recurring jobs from cron expressions, scheduled exactly once per tick across many instances.
6. Graceful shutdown: stop fetching, let running jobs finish within a deadline, release leases of the rest.

### Non-functional
| Requirement | Target |
|---|---|
| Execution | At least once; a job never runs on two live workers at once while its lease is valid |
| Throughput | Measure and report jobs/s for 1, 4 and 16 workers |
| Pickup latency | p99 under 1 s for ready jobs at moderate load |
| Table health | Completed jobs don't grow the table forever |

## Test plan first (session 1, before any code)

Write `docs/test-plan.md` listing every property and how you'll test it. A starting list:

| Property | Test type |
|---|---|
| Enqueued in a rolled-back transaction means never runs | Integration (real Postgres via testcontainers) |
| Delayed job doesn't run before `run_at` | Unit with fake clock |
| Backoff schedule is correct | Table-driven unit test |
| N workers, M jobs: every job runs, none concurrently with itself | Concurrency integration test, `-race` |
| Worker killed mid-job: job re-runs after lease expiry | Integration with a cancellable worker |
| Cron tick fires once across 5 instances | Integration |
| Shutdown leaves no goroutines behind | `goleak.VerifyNone(t)` |
| Dequeue query uses the index | `EXPLAIN` assertion in a test |

## Build plan

- [ ] **S1 · Test plan and schema.** The table above, extended; schema and indexes; `Clock` interface. **Done when** tests exist and fail.
- [ ] **S2 · Enqueue and fetch.** Fetch with `UPDATE ... WHERE id IN (SELECT ... FOR UPDATE SKIP LOCKED LIMIT n) RETURNING`. Leases and heartbeats. **Done when** the concurrency property test passes with `-race`.
- [ ] **S3 · Retries, dead jobs, unique jobs, cron.** **Done when** their tests pass, including cron across 5 instances.
- [ ] **S4 · Shutdown and leaks.** Context-driven shutdown, `goleak` in every integration test. **Done when** a test kills workers in random states 100 times with no stuck or duplicated-concurrently job.
- [ ] **S5 · Benchmark and profile.** `testing.B` for enqueue and dequeue; pprof CPU and allocation profiles during a 60 s load; find and fix the top allocation or query cost. **Done when** your README shows before/after numbers and a flame graph screenshot.
- [ ] **S6 · Bloat.** Run 2 million jobs through. Watch `n_dead_tup` in `pg_stat_user_tables`. Hold a transaction open in another session and watch vacuum stall. Try a retention policy (delete completed in batches, or partition by day and drop partitions). **Done when** you can explain the graph.

## Hints

<details><summary>Hint 1: the property test</summary>

Each job's handler appends `(job_id, worker_id, start, end)` to a shared, mutex-protected slice (or a Postgres table). After the run, assert each job ID appears at least once, and that no two executions of the same job overlap in time while both held a valid lease. Run it with `-count=20 -race`.
</details>

<details><summary>Hint 2: cron exactly once per tick</summary>

Store `last_scheduled_at` per recurring job and advance it with a conditional update: `UPDATE recurring SET last_scheduled_at = $tick WHERE name = $1 AND last_scheduled_at < $tick`. Only the instance whose update affected one row enqueues the job. Same trick as your wallet conditional update.
</details>

## Interview questions

1. When would you choose a Postgres queue over Kafka or SQS? When not?
2. How do you test code that depends on time?
3. A job ran twice. Walk through every way that can happen in your design.
4. What does your graceful shutdown do when Kubernetes sends SIGTERM with a 30 s grace period and a job needs 2 minutes?
5. Your queue table is 40 GB with 2 GB of live rows. What happened and what do you do?

## Real-world reading

- [Postgres transaction ID wraparound outages](../stories/incidents/i21-postgres-xid-wraparound.md).
- [Jepsen: testing what databases promise](../stories/innovations/n33-jepsen.md).
- [Why Go was created](../stories/innovations/n24-go-language.md).

## Ship it

`solutions/p07-jobqueue/`: the library, `docs/test-plan.md`, integration tests that run with `go test ./...` (Docker required), benchmark and profile results, bloat experiment notes.
