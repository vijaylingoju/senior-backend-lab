---
id: i18-race-conditions-that-printed-money
title: Race conditions that printed money
track: stories
kind: incident
year: 2014
company: Flexcoin, Poloniex, Starbucks
tags: race conditions, wallets, read-modify-write, concurrency
builds: p09, p04, lld3
summary: Concurrent requests against read-modify-write balance checks emptied a Bitcoin bank and turned five dollars into fifteen.
---
# Race conditions that printed money

You've written this SQL in your notes:

```sql
UPDATE wallets SET balance = balance - $1
WHERE user_id = $2 AND balance >= $1;
```

and you know why the `AND balance >= $1` matters. These are the stories of systems that didn't have it.

## Flexcoin, March 2014

Flexcoin called itself a Bitcoin bank. Users could transfer coins to other Flexcoin users. The transfer logic did what most beginners write:

1. Read the sender's balance.
2. If balance ≥ amount, continue.
3. Subtract from the sender, add to the receiver.

An attacker sent **thousands of simultaneous transfer requests** between accounts they controlled. Many requests read the balance **before** any of them had written the subtraction, so each saw enough funds and each completed. Balances were moved many times over. The attacker then withdrew the inflated balance. Flexcoin lost 896 BTC, everything in its hot wallet, and shut down.

**Poloniex**, a Bitcoin exchange, reported a similar race in withdrawals around the same time: concurrent withdrawal requests, each passing the balance check before any debit landed, pushed balances negative.

## Starbucks gift cards, 2015

Security researcher Egor Homakov found that transferring balance between Starbucks gift cards had a race. By sending the same "move $5 from card A to card B" request many times at the same instant, he ended up with more total balance than he started with: $5 effectively became $15 across his cards. He bought coffee with it, put the money back, and reported it.

## The root cause, three times

**Read-modify-write without atomicity.** The check ("is there enough?") and the action ("subtract") were separate steps, and other requests ran between them.

## The fixes you already know

| Fix | When it fits |
|---|---|
| Atomic conditional update (`WHERE balance >= $1`), check affected rows | One-row invariants; the simplest and fastest |
| `SELECT ... FOR UPDATE`, then check, then update, in one transaction | Multi-step logic that must read before deciding |
| Serializable isolation with retries on `40001` | Invariants spanning rows (write skew) |
| A ledger with constraints (sum of postings per account can't go negative) | Money systems where auditability matters ([P09](../../problems/p09-payment-transfer.md)) |

What does **not** fix it: a Go mutex (only one process), checking twice in application code, or "it's unlikely".

## The lesson for you

Every interviewer who asks about wallets is asking whether you'd have built Flexcoin. Say the conditional update, say "check rows affected", say "same transaction as the ledger entry", and say **how you'd test it**: 1,000 goroutines transferring at once, then assert the total balance is unchanged. That test is in P09's build plan.

## Ask yourself

1. Write a Go test that would have caught Flexcoin's bug in under a second.
2. Why does Read Committed isolation not prevent this, even inside a transaction?
3. Gift-card transfers touch two rows. What lock order prevents deadlocks when A→B and B→A run at once?

*Sources: Flexcoin's shutdown notice (March 2014); Poloniex's public statement (March 2014); Egor Homakov, "Hacking Starbucks for unlimited coffee" (2015).*
