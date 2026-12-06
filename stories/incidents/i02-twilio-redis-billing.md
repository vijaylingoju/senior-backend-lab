---
id: i02-twilio-redis-billing
title: When the balance lived in Redis and the card kept getting charged
track: stories
kind: incident
year: 2013
company: Twilio
tags: redis, payments, replication, idempotency
builds: p04, p09
summary: A replication storm left a Redis billing store unable to record balances, and an auto-recharge loop kept charging customers' cards.
---
# When the balance lived in Redis and the card kept getting charged

**July 18, 2013.** Some of Twilio's customers found multiple charges on their credit cards for the same top-up. Twilio published a detailed postmortem, and it illustrates a caveat already in your own notes: Redis is not automatically a source of truth for money.

## The setting

Twilio customers prepay. When a balance drops below a threshold, auto-recharge charges the customer's card and adds credit. At the time, the in-flight account balances used by billing lived in a Redis setup with one primary and several replicas.

## What happened

1. A brief network problem disconnected **all** the Redis replicas from the primary at once.
2. When the network recovered, every replica reconnected and asked for a **full resynchronisation** at the same moment. A full sync makes the primary snapshot its whole dataset and stream it out. Doing that for every replica at once overloaded the primary; replicas timed out and retried, which kept it overloaded.
3. Engineers restarted the primary to recover it. It came back in a state where it could not accept writes, because it had loaded the wrong configuration.
4. The billing system kept running, but could no longer **record** balances. It charged a card, tried to add the credit, and the write failed. The balance still looked low.
5. So auto-recharge saw a low balance and charged the card again. And again.

## The root causes

Several, and they compound:

- **A thundering herd on replication.** Every replica resyncing at once has the same shape as a cache stampede: many clients, one resource, the same moment.
- **The balance of record lived in a store that could silently stop accepting writes**, and the billing logic didn't treat "couldn't save the balance" as a reason to stop charging.
- **The charge wasn't tied to the balance update.** Charging and crediting were separate steps without a state machine linking them, so a failure between them caused a repeat rather than a recovery.

## What they changed

Twilio refunded affected customers, made billing fail safe (stop charging when the balance store is unhealthy), and changed how balances are stored and updated so a charge can't be repeated without the system knowing about the earlier one.

## The lesson for you

Three of your own notes, proven at someone else's expense:

- "Do not use a cache as the authority for financial invariants." Keep wallet and ledger in Postgres, in one transaction.
- "Ambiguous outcomes need idempotency." A charge needs a key tying it to one top-up attempt, so a retry finds the earlier charge instead of making a new one. That's [P04](../../problems/p04-idempotent-payments-api.md).
- "Fail safe for money." When a dependency of a money-moving loop is unhealthy, the loop stops. It doesn't guess.

## Ask yourself

1. In your P04 design, what state is a top-up in if the credit write fails after the charge succeeds? Who finishes it?
2. Why does "everyone reconnects at once" happen after network blips, and what spreads reconnects out?
3. Would Postgres have avoided this? What would have been different, and what wouldn't?

## Build it, break it

In [P04](../../problems/p04-idempotent-payments-api.md), make the wallet write fail after a successful charge and prove the recovery worker credits once and never charges twice.

*Source: Twilio's public postmortem on its July 2013 billing incident.*
