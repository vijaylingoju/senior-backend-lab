---
id: p09-payment-transfer
title: Payment transfer system with a double-entry ledger
track: problems
level: 3
phase: D
sessions: 8
days: 6 to 8
stack: Go, PostgreSQL, Kafka, Redis (optional), a mock bank
concepts: double-entry ledgers, invariants enforced by the database, lock ordering, hot accounts, holds, sagas with compensation, outbox, read models, reconciliation, auditability
stories: i18, i02, n26, i19, i11
toys: t09
summary: The capstone you deferred until now. Move money between wallets and out to banks with a ledger that can be audited, a hot merchant account that doesn't melt, and a reconciliation that finds every break.
---
# P09 · Payment transfer system with a double-entry ledger

You asked to save this integrated exercise until after the concepts and system design. This is it. Everything from P04 (idempotency), P05 and P06 (Kafka, outbox), P07 (workers, tests) and your Postgres module comes together here.

## Why this problem (the senior angle)

- **Invariants over features.** The question is not "can it transfer money?" but "can money ever be created or destroyed, and how would we know?"
- **A ledger, not a balance column.** Balances are derived from immutable postings. Auditors, finance and your future self debugging an incident all depend on that.
- **Hot accounts** (a large merchant receiving thousands of payments a second) break the textbook design.
- **Sagas** for flows that cross a bank you don't control.

## Design round first (45 minutes, timed, before any code)

Do this on paper or a whiteboard tool, out loud, using the [playbook](../guides/playbook.md). Then write it up as `docs/design.md`. Compare it to what you end up building; the differences are your learning.

## The brief

A wallet app lets users pay merchants and each other, and lets merchants withdraw to bank accounts. Peak: 1,000 transfers a second; one large merchant receives 400 a second during sales. Withdrawals go to a bank API that accepts a request, then confirms or rejects asynchronously minutes to hours later. Finance needs a daily reconciliation against the bank's statement file, and regulators require an immutable audit trail.

## Requirements

### Functional
1. Wallet-to-wallet and wallet-to-merchant transfers, idempotent (reuse your P04 design).
2. Balances: **ledger balance** and **available balance** (ledger minus holds).
3. Withdrawals: place a hold, call the bank, settle or release on callback; timeout handling.
4. Transaction history per account (a read model, fed by events).
5. Daily reconciliation against a bank statement CSV, producing a breaks report.
6. Daily and per-transaction limits.

### Non-functional
| Requirement | Target |
|---|---|
| Money conservation | Sum of all postings is always zero; no balance below zero unless the account type allows it |
| Throughput | 1,000 transfers/s; 400/s into one merchant account |
| Latency | Transfer p99 < 150 ms |
| Audit | Postings are append-only; corrections are new postings, never updates |
| Durability | No acknowledged transfer lost; events published at least once |

## Design decisions you must make

1. **Ledger model.** Accounts, journal entries and postings. How is "postings of one entry sum to zero" enforced: application code, a deferred constraint trigger, or both?
2. **Balance storage.** Derived on read (sum postings), cached on the account row and updated in the same transaction, or snapshots plus a delta? Each has a concurrency cost.
3. **Deadlocks.** A pays B while B pays A. Lock ordering by account ID. Prove it with a test.
4. **Hot merchant account.** Options: split into N sub-accounts and sum on read; append-only credits with asynchronous balance rollup (credits never need a lock, only debits do); batching credits every 100 ms. What does each do to "available balance" accuracy?
5. **Withdrawal saga.** States, timeouts, compensations, and what happens when the bank's callback arrives after you timed out and released the hold.
6. **Events.** Outbox to Kafka. What's in a `transfer.completed` event so downstream services never need to call back?

## Build plan

- [ ] **S1 · Design round and doc.** Timed, then written. **Done when** `docs/design.md` and the first three ADRs exist.
- [ ] **S2 · Ledger core.** Schema with constraints; a function that posts a balanced journal entry in one transaction; an invariant checker query. **Done when** a property test posting 10,000 random entries keeps the global sum at zero and no non-overdraft account negative.
- [ ] **S3 · Transfers.** API with idempotency keys, lock ordering, retries on `40001`/`40P01`. **Done when** a test running A→B and B→A transfers from 100 goroutines finishes with no deadlock errors surfaced to callers and balances correct.
- [ ] **S4 · Hot account.** k6 at 400/s into one merchant. Measure p99 and lock waits (`pg_stat_activity`, `pg_locks`). Implement your hot-account design. **Done when** the before/after table is in your README.
- [ ] **S5 · Withdrawals saga.** Mock bank with async callbacks, delays and duplicates. Holds, timeouts, late callbacks. **Done when** every path in your state diagram has a test.
- [ ] **S6 · Events and read model.** Outbox relay to Kafka, history projection consumer, idempotent by event ID. **Done when** rebuilding the projection from offset 0 gives identical history.
- [ ] **S7 · Reconciliation.** Parse the bank's statement CSV, match by reference and amount, report breaks (missing on our side, missing on theirs, amount mismatch). **Done when** you've planted five kinds of breaks and the report finds all of them.
- [ ] **S8 · Chaos and write-up.** Random service kills, bank chaos, duplicate requests; then the invariant checker and reconciliation. **Done when** both pass and your design doc has a "What would change at 10x" section.

## Failure drills

1. **Kafka down for 5 minutes.** Transfers continue (outbox). Does the history lag? Does it catch up without duplicates?
2. **Bank callback arrives twice, and once after your timeout.** Is the hold released twice? Is money created?
3. **A bad deploy posts unbalanced entries.** Which layer stops it? If none did, how fast would you know?

## Interview questions

1. Why a double-entry ledger rather than a balance column?
2. How do you prevent two concurrent withdrawals from overdrawing an account?
3. Your merchant account is a hotspot at 2,000 credits per second. Design options?
4. A bank transfer timed out. Did the money move? How does your system find out?
5. How would you correct a wrong posting from last week?
6. How do you migrate a live balance-column system to a ledger?

## Real-world reading

- [Race conditions that printed money](../stories/incidents/i18-race-conditions-that-printed-money.md).
- [Twilio's billing incident](../stories/incidents/i02-twilio-redis-billing.md).
- [Sagas, from a 1987 paper](../stories/innovations/n26-sagas.md).
- [The TSB migration](../stories/incidents/i19-tsb-migration.md) and [Knight Capital](../stories/incidents/i11-knight-capital.md): what happens when financial systems change badly.

## Ship it

`solutions/p09-payments/`: services, ledger schema, invariant and chaos tests, reconciliation tool, design doc, ADRs, runbook entries for "reconciliation breaks found" and "hold stuck".
