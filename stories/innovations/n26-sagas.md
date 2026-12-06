---
id: n26-sagas
title: Sagas: a 1987 answer to transactions that take too long
track: stories
kind: innovation
year: 1987
company: Princeton University
tags: transactions, sagas, compensation, workflows
builds: p09
summary: A database paper proposed breaking long transactions into steps with undo actions. Thirty years later it became the standard pattern for workflows across services.
---
# Sagas: a 1987 answer to transactions that take too long

## The problem

A database transaction holds locks until it commits. That's fine for milliseconds. But some business processes take **minutes, hours or days**: booking a trip with flights, hotels and cars; moving money to a bank that confirms later. Holding locks that long blocks everyone else. And across separate systems, there's often no shared transaction at all.

## The idea

In 1987, **Hector Garcia-Molina and Kenneth Salem** at Princeton published "Sagas" at SIGMOD. A **saga** is a long-lived transaction written as a sequence of smaller transactions T1, T2, ..., Tn, each committing on its own. For each step there's a **compensating transaction** C1, C2, ..., which semantically undoes it.

- If all steps succeed, the saga succeeds.
- If step Tk fails, run Ck-1, ..., C1 in reverse to undo the earlier steps.

The trade-off is stated honestly: a saga isn't isolated. Between steps, other transactions can see intermediate states. And compensation isn't always perfect undo: you can refund a payment, but the customer saw the charge. The design must make intermediate states acceptable.

## The revival

The paper was a niche database idea for decades. Then microservices arrived, each with its own database, and the question "how do we do a transaction across services?" became everyday. Two-phase commit across services was rarely practical (a blocked coordinator blocks everyone). Sagas fit:

- **Choreography**: each service listens for events and does its step, emitting the next event. Simple for short flows, hard to follow for long ones.
- **Orchestration**: a coordinator drives the steps and compensations explicitly, with state stored durably. Workflow engines such as **Cadence** (built at Uber) and its successor **Temporal** made durable orchestration a product.

## Why it matters to you

[P09](../../problems/p09-payment-transfer.md)'s withdrawal flow is a saga: place a hold (T1), call the bank (T2), settle (T3); on failure, release the hold (C1). The hard parts are exactly what the paper warns about:

- What do users see in intermediate states (a hold shows as "pending")?
- What if compensation fails? (Retry it; it must be idempotent.)
- What if the bank's confirmation arrives **after** you compensated? (Your state machine must handle late events.)

## Ask yourself

1. Draw your P09 withdrawal saga with each step's compensation.
2. Why must compensating actions be idempotent?
3. When would you choose orchestration over choreography?

*Source: Garcia-Molina and Salem, "Sagas" (ACM SIGMOD, 1987).*
