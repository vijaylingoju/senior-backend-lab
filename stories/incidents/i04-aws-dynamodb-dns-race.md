---
id: i04-aws-dynamodb-dns-race
title: The stale plan that erased DynamoDB from DNS
track: stories
kind: incident
year: 2025
company: Amazon Web Services
tags: race conditions, DNS, automation, fencing
builds: p03, t09
summary: A delayed worker applied an old DNS plan over a newer one, then cleanup deleted it. The same race as your stale cache fill, at the scale of a cloud region.
---
# The stale plan that erased DynamoDB from DNS

**October 19 and 20, 2025.** For about three hours, the DNS name for DynamoDB in AWS's us-east-1 region resolved to no addresses. DynamoDB itself was healthy; nobody could find it. So much depends on DynamoDB in that region that the failure spread: EC2 instance launches, load balancer health checks and many well-known apps were affected well into the next day's afternoon.

What makes this story worth reading closely is that **you already know this bug.** You studied it as the stale cache-fill race.

## The setting

DynamoDB manages a very large number of DNS records automatically, with two kinds of components:

- A **DNS Planner** watches load balancer health and capacity and periodically produces a new **plan**: which IP addresses each endpoint should point to.
- **DNS Enactors**, running independently in three Availability Zones for resilience, pick up plans and apply them to Route 53. Before applying, an enactor checks that its plan is newer than the one already applied. Afterwards, it cleans up plans much older than the one it just applied.

## What happened

1. One enactor started applying a plan and hit unusually long delays, retrying its updates slowly.
2. Meanwhile the planner kept producing newer plans. A second enactor picked up a much newer plan and applied it quickly.
3. The second enactor then ran cleanup, deleting plans much older than its own.
4. The **delayed** first enactor finally finished, writing its **old** plan over the newer one. Its "is my plan newer?" check had happened long before, at the start, and was stale when it wrote.
5. Cleanup deleted that old plan, which was now the one in use. The regional endpoint was left with **no IP addresses**, in a state that stopped the automation from applying any further plans.

Engineers had to repair the DNS state by hand.

## The root cause

**Check-then-act across time.** The freshness check and the write weren't atomic. Between them, the world changed.

| Your stale-fill race | The DNS race |
|---|---|
| Reader A misses the cache and reads old data | Enactor 1 picks up an old plan |
| Writer B updates and invalidates | Enactor 2 applies a newer plan |
| A writes its old value into the cache | Enactor 1 writes its old plan over the newer one |
| Fix: compare generation and write atomically | Fix: the "is it newer?" check must happen atomically at write time |

## What they changed

AWS disabled the DynamoDB DNS automation worldwide while fixing the race and adding safeguards against applying incorrect plans. They also described changes to EC2's and Network Load Balancer's recovery behaviour, which had made the aftermath longer.

## The lesson for you

- **Every "if newer, then write" must be one atomic step** where the write lands: a Lua script, a conditional `UPDATE ... WHERE version < $1`, a compare-and-set. Checking in your code and writing later is a race, however unlikely it looks.
- **Slow participants are the dangerous ones.** This bug needed a delayed worker. Your tests should include one: that's why P03's drill 3 adds latency to the fill path.
- **Cleanup that deletes "old" things can delete the thing in use.** Deletion needs the same care as writes.

## Ask yourself

1. In your generation-fencing Lua script, what plays the role of the plan version?
2. How would a fencing token ([T09](../../toys/t09-lock-service-fencing.md)) have stopped enactor 1?
3. Find a check-then-act in code you wrote this year.

## Build it, break it

[P03](../../problems/p03-catalog-cache.md) drill 4 delivers events out of order on purpose. [T09](../../toys/t09-lock-service-fencing.md) reproduces the delayed-writer bug with leases and fixes it with fencing.

*Source: AWS post-event summary of the Amazon DynamoDB service disruption in us-east-1, October 2025.*
