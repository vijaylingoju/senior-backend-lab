---
id: p10-flash-sale
title: Flash sale and ticket drop without overselling
track: problems
level: 3
phase: D
sessions: 6
days: 4 to 6
stack: Go, PostgreSQL, Redis (Lua), k6
concepts: hot rows, sharded counters, reservations with expiry, Redis as a gate versus Postgres as truth, waiting rooms, admission tokens, bot mitigation, recovery after cache loss
stories: i17, i32, i18
toys: t17
summary: 100,000 units, 2 million people, 10 minutes. Never oversell, never undersell by much, and keep the site up when demand is 20 times capacity.
---
# P10 · Flash sale and ticket drop without overselling

Concert tickets, phone launches and festival sales share one shape: a small, fixed inventory and a crowd far larger than your capacity, all arriving in the same minute. Interviewers ask this to see whether you protect **correctness** (no overselling) and **availability** (the site stays up) at the same time.

## Why this problem (the senior angle)

- A single `stock` row becomes the hottest row in your company. You'll measure its ceiling.
- Redis is a fast **gate**, Postgres is the **truth**. Reconciling them after a crash is the hard part.
- The waiting room is a product decision as much as a technical one: fairness, transparency and bots.

## Design round first (45 minutes)

Design it on paper before building. Include estimates: 2 million users refreshing every few seconds is how many requests a second?

## The brief

A phone launch: 100,000 units at a fixed price, sale opens at 12:00:00. Expected 2 million users, most arriving in the first minute. Each user may buy one. A reservation holds a unit for 10 minutes while the user pays; unpaid holds return to stock. Last year's sale oversold by 3,000 units and the company had to cancel orders publicly.

## Requirements

### Functional
1. Waiting room: users get a place in line and an estimated wait; admitted users get a short-lived admission token.
2. Reserve one unit (requires an admission token), pay, confirm.
3. Holds expire after 10 minutes and the unit returns to stock.
4. One unit per user, enforced.
5. Live "units left" display (approximate is fine).

### Non-functional
| Requirement | Target |
|---|---|
| Oversell | Zero |
| Undersell | Under 0.5% unsold while demand remains, after holds expire |
| Availability | The site serves the waiting room even at 20x capacity |
| Reservation latency | p99 < 200 ms for admitted users |
| Recovery | If Redis loses its data mid-sale, the sale pauses safely and resumes correctly |

## Design decisions you must make

1. **Where is stock decremented?** One Postgres row with a conditional update, N bucket rows (sharded counter), or Redis with a Lua script and Postgres as the ledger of confirmed orders?
2. **Holds.** Where are they stored and who expires them? What happens when the expiry job is late?
3. **Admission.** Rate of admission tied to measured reservation capacity. Token format (signed, with expiry and user ID), so admission checks need no database call.
4. **Source of truth after a crash.** If Redis restarts empty, how do you rebuild "available = total − confirmed − active holds" without overselling during the rebuild?
5. **Bots and fairness.** What can you do in your system (per-user limits, proof of work, random admission versus first-come), and what belongs to a dedicated bot-defence product?

## Build plan

- [ ] **S1 · Design round and estimates.**
- [ ] **S2 · The hot row.** `UPDATE stock SET available = available - 1 WHERE sku = $1 AND available > 0` under k6 at rising rates. **Done when** you know the ceiling in reservations per second and what the latency curve looks like past it.
- [ ] **S3 · Two faster designs.** (a) 32 bucket rows, pick a random bucket, fall back to others when empty. (b) Redis Lua reservation: check user not already holding, decrement, record hold with expiry in a sorted set, all atomic. **Done when** you have a comparison table and an ADR.
- [ ] **S4 · Holds and confirmation.** Payment (mocked), confirmation in Postgres in one transaction with the order, hold reaper that returns stock, idempotent confirm. **Done when** a run of 150,000 attempts for 100,000 units, with 20% abandoned holds, ends with exactly 100,000 confirmed or returned-and-resold.
- [ ] **S5 · Waiting room.** Queue position via Redis `INCR`, admission at a fixed rate, signed tokens checked in middleware. k6 at 20x capacity. **Done when** admitted users meet the latency target while the waiting-room endpoint stays up.
- [ ] **S6 · Redis loss drill and write-up.** `FLUSHALL` mid-sale. **Done when** your recovery procedure is written, tested and proven not to oversell.

## Interview questions

1. Design a ticket booking system for a stadium where users pick specific seats. How does it differ from fixed-SKU inventory?
2. Why not just use `SELECT ... FOR UPDATE` on the stock row?
3. How do you stop scalpers' bots without hurting real users?
4. Your reservation service is at capacity. What do you shed first?
5. How do you show "units left" to 2 million users without 2 million database reads?

## Real-world reading

- [Ticketmaster and the Eras Tour presale](../stories/incidents/i17-ticketmaster-eras-tour.md).
- [Pokémon GO's launch at 50x expected traffic](../stories/incidents/i32-pokemon-go-launch.md).
- [Race conditions that printed money](../stories/incidents/i18-race-conditions-that-printed-money.md).

## Ship it

`solutions/p10-flashsale/`: services, Lua scripts, the comparison of three stock designs, the Redis-loss recovery runbook, design doc.
