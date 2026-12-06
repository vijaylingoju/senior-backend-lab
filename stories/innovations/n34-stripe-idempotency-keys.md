---
id: n34-stripe-idempotency-keys
title: Stripe's idempotency keys: making "retry" safe for money
track: stories
kind: innovation
year: 2015
company: Stripe
tags: idempotency, APIs, payments, Postgres
builds: p04, p09
summary: A client sends a charge, the network drops, and the client doesn't know if it worked. Stripe's answer, a key the client chooses, became the standard pattern for safe retries.
---
# Stripe's idempotency keys: making "retry" safe for money

## The problem

A client sends `POST /charges`. The connection drops before the response arrives. Did the charge happen? If the client retries, the customer may be charged twice. If it doesn't, the order may never be paid. On a network, **a request can succeed while its response is lost**, and the client can't tell the difference from failure.

## The idea

Stripe's API lets clients send an **`Idempotency-Key`** header with any `POST`: a unique value (like a UUID) the client generates once per logical operation and reuses on every retry. Stripe stores the key with the result of the first request. A retry with the same key returns the **saved result** instead of doing the work again. Stripe documents that keys are kept for at least **24 hours**, and that reusing a key with **different parameters** is an error.

The client owns the key because only the client knows that two requests are "the same operation".

## The hard part: what's inside

In 2017, Stripe engineer **Brandur Leach** wrote a detailed post on implementing this in Postgres, and it's one of the best pieces on the subject. The core problem: an operation like "create a charge" has steps that touch **external systems** (the card network), which can't be rolled back with your database transaction. His design:

- Store each key in a table with a **lock** (so two concurrent retries don't both run) and a **recovery point** recording how far the operation got.
- Split the work into **atomic phases**: each phase is one local database transaction that moves the recovery point forward. Calls to external services happen **between** phases.
- If the process crashes, a retry (or a background completer) **resumes from the recovery point** instead of starting over.
- External calls themselves must be idempotent, usually by passing a key on to the downstream service.

The pattern later became an IETF draft standard for an `Idempotency-Key` HTTP header.

## The senior details interviewers probe

- **The race**: two identical requests arrive at once. A unique constraint on the key plus "insert or wait" handles it.
- **What to store**: the response status and body, plus a hash of the request, to detect key reuse with different parameters.
- **Expiry**: after 24 hours a retry is treated as new. That's a business decision, not just a technical one.
- **Scope**: keys are per account, never global.

## Build it

[P04 Idempotent payments API](../../problems/p04-idempotent-payments-api.md) is this story: build the key table, the lock, recovery points and atomic phases, then kill the process between phases and prove a retry finishes the job exactly once. [P09](../../problems/p09-payment-transfer.md) reuses it.

## Ask yourself

1. Why must the client, not the server, generate the key?
2. What should happen when the same key arrives with a different amount?
3. Why can't one database transaction cover a call to a card network?

*Sources: Stripe API documentation on idempotent requests; Brandur Leach, "Implementing Stripe-like Idempotency Keys in Postgres" (2017); IETF draft "The Idempotency-Key HTTP Header Field".*
