---
id: n33-jepsen
title: Jepsen: one engineer checks what databases actually promise
track: stories
kind: innovation
year: 2013
company: Kyle Kingsbury (Jepsen)
tags: testing, consistency, partitions, linearizability
builds: p07, p09
summary: A series of blog posts called "Call me maybe" cut networks between database nodes and checked the results. Many databases lost acknowledged writes. Vendors started paying him to test them.
---
# Jepsen: one engineer checks what databases actually promise

## The problem

Database marketing pages say "strongly consistent", "ACID", "no data loss". Those claims are hard to check: the bugs appear only when the network splits, clocks drift or processes pause at exactly the wrong moment, and ordinary tests never create those conditions.

## The idea

In 2013, **Kyle Kingsbury** began a blog series called **"Call me maybe"**. His method, later the **Jepsen** framework (written in Clojure):

1. Run a cluster of the database on several machines.
2. Have many clients perform operations concurrently and **record a history**: every operation, when it started, when it finished, and what it returned (or whether it timed out).
3. Inject faults: **network partitions** (using firewall rules), process kills and pauses, clock skew.
4. Afterwards, **check the history** against a consistency model. Could some ordering of these operations, consistent with when they actually happened, explain every result? The checker **Knossos** tested linearizability; later **Elle** checked transactional isolation levels by finding cycles in the dependencies between transactions.

The results were humbling. Across many popular systems, analyses found **acknowledged writes being lost** during partitions, stale reads where the documentation promised otherwise, and isolation levels that were weaker than documented. Vendors fixed bugs and rewrote documentation, and many began **commissioning** Jepsen analyses.

Even mature systems weren't exempt: in 2020, a Jepsen analysis of **PostgreSQL 12.3** found that `SERIALIZABLE` transactions could, in rare cases, show a non-serializable anomaly. The PostgreSQL team fixed it.

## The senior lessons

- **"Timeout" is a third outcome**, not a failure. The operation may or may not have happened. Your client code and your tests must handle "unknown".
- **Read the consistency model, not the marketing.** "Strongly consistent" can mean many things.
- **Property-based thinking**: instead of asserting specific outputs, record what happened and check an invariant (no money created, no job run twice by two holders of a lease).

## Build it

- [P07 Job queue](../../problems/p07-job-queue.md): write a Jepsen-style checker. Workers log every claim and completion with timestamps; while you kill workers and partition Postgres with Toxiproxy, check "no job completed by two workers with the same lease".
- [P09 Payment transfer](../../problems/p09-payment-transfer.md): run concurrent transfers with faults and check "total money is conserved".

## Ask yourself

1. Why must a checker treat a timed-out write as "maybe happened"?
2. What does Toxiproxy let you simulate that a unit test can't?
3. Which invariant would you check for P10's flash sale?

*Sources: Kyle Kingsbury, "Call me maybe" series (2013 onwards) and analyses at jepsen.io, including "PostgreSQL 12.3" (2020).*
