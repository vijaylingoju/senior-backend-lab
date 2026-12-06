---
id: i21-postgres-xid-wraparound
title: When Postgres refuses to accept writes: transaction ID wraparound
track: stories
kind: incident
year: 2015
company: Sentry, Mailchimp (Mandrill)
tags: postgres, mvcc, vacuum, xid, operations
builds: p07
summary: A 32-bit counter at the heart of MVCC runs out, and Postgres stops writes to protect your data. Sentry and Mandrill both learned it in production.
---
# When Postgres refuses to accept writes: transaction ID wraparound

You've studied MVCC: every row version carries `xmin` (the transaction that created it) and `xmax` (the one that deleted it), and visibility depends on comparing transaction IDs. Here's the part that takes production databases down.

## The mechanism

Postgres transaction IDs (XIDs) are **32-bit**. That's about 4 billion values, and Postgres compares them in a circle: for any transaction, about 2 billion IDs are "in the past" and 2 billion "in the future". A busy database can use billions of XIDs in months.

If an old row's `xmin` drifts more than about 2 billion transactions behind, it would suddenly appear to be **in the future**, and the row would become invisible. That's silent data loss.

To prevent that, **VACUUM freezes** old rows, marking them as visible to everyone regardless of XID. Autovacuum normally does this in the background. But if freezing falls behind (vacuum is slow, blocked by a long-running transaction, or disabled on a huge table), Postgres first warns loudly in the logs, and then, close to the limit, **stops assigning new transaction IDs**. The database refuses writes until someone runs a vacuum to freeze old rows, which on a huge table can take many hours.

## Sentry, July 2015

Sentry ran a very write-heavy Postgres database. Their post "Transaction ID Wraparound in Postgres" describes the database hitting the wraparound protection and refusing writes, and the long vacuum that followed while the service was down. They wrote openly about not having known how close they were.

## Mandrill, February 2019

Mailchimp's transactional email service Mandrill suffered an extended outage when one of its Postgres shards hit the same protection. The database stopped accepting writes and recovering required a long vacuum, during which email sending for affected customers was disrupted.

## The root cause

High write throughput consuming XIDs faster than vacuum froze old rows, and **no alert on XID age** until Postgres itself intervened.

## The lesson for you

- **Monitor `age(datfrozenxid)`** per database and `age(relfrozenxid)` per table. Alert well before 2 billion (common thresholds are hundreds of millions).
- **Long-running transactions block vacuum.** You noted this as "table bloat". It's also wraparound risk. `idle_in_transaction_session_timeout` exists for a reason.
- **High-churn tables need care**: job queues, sessions, outbox tables. You'll create one in [P07](../../problems/p07-job-queue.md) and watch dead tuples.
- **Batch writes** consume fewer XIDs than one transaction per row.

## Ask yourself

1. Why does Postgres refuse writes rather than just continuing?
2. Your P07 job queue processes 1,000 jobs a second, each in its own transaction plus a status update. How many XIDs a day is that? How long until 2 billion without freezing?
3. Which query would you put on a dashboard for this?

*Sources: Sentry, "Transaction ID Wraparound in Postgres" (2015); Mailchimp's public incident communication about the Mandrill outage (2019); the PostgreSQL documentation on routine vacuuming.*
