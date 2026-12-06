---
id: n36-cap-theorem
title: CAP: a conjecture at a keynote, and why it's usually misquoted
track: stories
kind: innovation
year: 2000
company: UC Berkeley and Inktomi, then MIT
tags: consistency, availability, partitions, trade-offs
builds: t08, p11
summary: "Pick two of three" is the most quoted and most misunderstood idea in system design. Here's what it actually says, and what to say instead in an interview.
---
# CAP: a conjecture at a keynote, and why it's usually misquoted

## The story

In 2000, **Eric Brewer**, a Berkeley professor who had co-founded the search company Inktomi, gave a keynote at the PODC conference. He conjectured that a shared-data system can't have all three of **Consistency**, **Availability** and tolerance of network **Partitions** at once.

In 2002, **Seth Gilbert and Nancy Lynch** at MIT proved a precise version: in an asynchronous network where messages can be lost, no system can guarantee both **linearizable** reads and writes and that **every request to a non-failing node gets a response**.

## What it actually says

- **Partitions are not optional.** Networks do split ([GitHub's 43 seconds](../incidents/i12-github-43-second-partition.md)). So "CA" isn't a real choice for a distributed system.
- The choice is: **during a partition**, does a node that can't reach the others **refuse** (stay consistent, lose availability) or **answer anyway** (stay available, risk stale or conflicting data)?
- When there's **no** partition, you can have both.

In 2012, Brewer wrote "CAP Twelve Years Later", saying the "two of three" framing was misleading: systems make this choice **per operation**, can detect partitions and compensate afterwards, and the choice isn't all-or-nothing.

## The more useful version: PACELC

**Daniel Abadi** proposed **PACELC**: if there's a **P**artition, choose **A**vailability or **C**onsistency; **E**lse, choose **L**atency or **C**onsistency. The second half matters every day: even without failures, waiting for replicas to agree costs latency. Dynamo-style stores ([n03](n03-dynamo.md)) choose availability and low latency; Spanner ([n07](n07-spanner-truetime.md)) chooses consistency and pays in latency.

In 2015, **Martin Kleppmann** argued in "A Critique of the CAP Theorem" that CAP is too narrow to classify real systems, and that engineers should describe actual consistency models and latency instead.

## What to say in an interview

Don't say "this is an AP system". Say what happens:

> "During a partition, a presence read may return a status up to 30 seconds stale, which is fine for presence. Payments are different: if the ledger primary is unreachable, we reject the transfer rather than risk a double spend."

That's the senior version: **choose per feature, based on what being wrong costs the business**.

## Build it

- [T08 Dynamo quorum](../../toys/t08-dynamo-quorum.md): set N, R and W and watch stale reads appear and disappear as you partition nodes.
- [P11 Chat and presence](../../problems/p11-chat-presence.md): message ordering and presence make different choices in the same system.

## Ask yourself

1. Why is "CA" not a real option for a distributed database?
2. Give one feature where you'd choose availability, and one where you'd choose consistency.
3. What does the "ELC" part of PACELC add?

*Sources: Eric Brewer, PODC keynote (2000) and "CAP Twelve Years Later: How the Rules Have Changed" (IEEE Computer, 2012); Gilbert and Lynch, "Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services" (2002); Daniel Abadi on PACELC (2010, 2012); Martin Kleppmann, "A Critique of the CAP Theorem" (2015).*
