---
id: p04-idempotent-payments-api
title: Idempotent wallet top-up API with a flaky gateway
track: problems
level: 2
phase: B
sessions: 4
days: 3 to 4
stack: Go, PostgreSQL, a mock payment gateway you write
concepts: idempotency keys, ambiguous outcomes, request fingerprints, state machines, recovery workers, SKIP LOCKED, reconciliation
stories: n34, i02, i18
toys: t09
summary: A focused, small exercise before the Kafka problems. Make a money-moving API safe to retry when the gateway sometimes charges the card and then times out.
---
# P04 · Idempotent wallet top-up API with a flaky gateway

This is deliberately **not** the full payment-transfer system (that's [P09](p09-payment-transfer.md), after system design). It is one concept, done properly: **making an operation with an external side effect safe to retry**. It bridges your Postgres retry work to Kafka's delivery semantics, which are the same problem in a different place.

## Why this problem (the senior angle)

- The hardest case in payments is not failure, it's **not knowing** whether something failed. A timeout after the gateway charged the card is the classic ambiguous outcome.
- Idempotency is not a middleware you sprinkle on. It is a state machine with recovery.
- You'll write a test that proves money is conserved under chaos. That test is the senior artifact.

## Recall first

1. A network error arrives during `COMMIT`. Did the transaction commit? How can you find out?
2. Why must you never call an external API while holding a database transaction open?
3. What does `FOR UPDATE SKIP LOCKED` do, and why is it good for recovery workers?
4. Retry `40001` and `40P01`: why the whole transaction, never just the failed statement?
5. Why integer minor units for money, never `float64`?

## The brief

Users top up their wallet with a card. Mobile networks are unreliable, so the app retries any request that doesn't get a response within 10 seconds, with the same `Idempotency-Key` header. The payment gateway is a third party: it is usually fast, sometimes slow, and occasionally charges the card and then times out before responding. Finance has found users charged twice and users charged but not credited. You're asked to fix it for good.

## The mock gateway (build this first)

A tiny HTTP service with knobs set by env vars:
- `POST /charges` with its own `Idempotency-Key`. Returns a charge ID.
- `GET /charges?reference=...` to look up a charge by your reference.
- Chaos: 5% return 500 **before** charging, 10% charge and then sleep past the client timeout, 5% respond in 3 to 8 s.
- It records every charge, so a test can compare totals at the end.

## Requirements

### Functional
1. `POST /topups` with `Idempotency-Key`, amount and card token. Charges the gateway, credits the wallet, writes a ledger entry.
2. Same key and same body: return the stored result, never charge again.
3. Same key, different body: 422.
4. Same key while the first request is still in progress: 409 with `Retry-After`.
5. A recovery worker finishes top-ups that were left in an intermediate state by crashes or timeouts.
6. A reconciliation job compares gateway charges with wallet credits and reports mismatches.

### Non-functional
| Requirement | Target |
|---|---|
| Double charge | Never |
| Charged but not credited | Resolved by recovery within 2 minutes |
| Keys retained | 24 hours |
| Latency (excluding gateway time) | p99 < 50 ms |

## Design decisions you must make

1. **States.** Draw the state machine: `received → charging → charged → credited` plus `failed`. Which transitions happen in which transaction? Where are the "recovery points"?
2. **Gateway idempotency.** What key do you send to the gateway so that your own retry or recovery can't double charge?
3. **Ambiguous timeout.** When the gateway call times out, do you mark failed, retry, or look the charge up? Who does it, the request or the worker?
4. **Concurrent duplicates.** Two identical requests arrive 5 ms apart on different instances. Exactly one may proceed. With what statement?
5. **Fingerprint.** Which fields of the request go into the hash that detects "same key, different body"?

## Build plan

- [ ] **S1 · Gateway mock and schema.** Mock with chaos knobs. Tables: `idempotency_keys` (key, user, fingerprint, state, response, locked_until, created_at), `topups`, `wallets`, `ledger_entries`. **Done when** the state machine diagram is in `docs/` and every transition is assigned to a transaction.
- [ ] **S2 · Key handling.** Insert-or-get with `INSERT ... ON CONFLICT DO NOTHING RETURNING`, then lock the row; return stored responses; 409 for in-progress; 422 for fingerprint mismatch. **Done when** 50 concurrent identical requests produce exactly one gateway call.
- [ ] **S3 · Charge and credit.** Gateway call outside any transaction, with a timeout and your reference as its idempotency key. Credit wallet and ledger in one transaction with the state change. Recovery worker with `SKIP LOCKED` that resumes `charging` rows by looking up the charge at the gateway. **Done when** killing the service at random points never leaves a charge uncredited for more than one worker cycle.
- [ ] **S4 · Chaos test and reconciliation.** A test (Go or k6) sends 2,000 top-ups, each duplicated 1 to 3 times with random delays, gateway chaos on, service restarted twice mid-run. **Done when**, after recovery drains: gateway charges = top-ups credited, wallet balance = sum of ledger entries, zero duplicates. Commit the output.

## Hints

<details><summary>Hint 1: the in-progress lock</summary>

Instead of holding a database lock while the gateway call runs, set `locked_until = now() + 30s` on the key row in a short transaction. A duplicate request that sees an unexpired lock gets 409. The recovery worker only picks rows whose lock expired. This is a lease, the same idea as your Redis lock, and it has the same expiry risk. What protects you if the original request is still running after 30 s? (The gateway's idempotency key.)
</details>

<details><summary>Hint 2: what to store as the response</summary>

Store the status code and body you returned. On replay, return exactly those bytes. Don't recompute: the wallet balance may have changed since.
</details>

## Interview questions

1. A client sends the same idempotency key 25 hours later. What should happen?
2. Why is a unique constraint alone not enough to implement idempotency?
3. How would you make this idempotent across two regions?
4. Your gateway has no idempotency support. What changes?
5. How is this related to Kafka's idempotent producer?

## Real-world reading

- [Stripe's idempotency keys](../stories/innovations/n34-stripe-idempotency-keys.md): the design most APIs copy.
- [Twilio's 2013 billing incident](../stories/incidents/i02-twilio-redis-billing.md): balances in Redis, a failover, and cards charged again and again.
- [Race conditions that printed money](../stories/incidents/i18-race-conditions-that-printed-money.md).

## Ship it

`solutions/p04-idempotent-payments/`: service, gateway mock, the chaos test with its output, the state machine diagram, ADRs for lease length and the ambiguous-timeout policy.
