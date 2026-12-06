---
id: i17-ticketmaster-eras-tour
title: Ticketmaster, the Eras Tour and 3.5 billion requests
track: stories
kind: incident
year: 2022
company: Ticketmaster
tags: flash sales, queues, bots, capacity
builds: p10
summary: A presale built for 1.5 million verified fans met 14 million users and bots, four times the previous peak, and the public sale was cancelled.
---
# Ticketmaster, the Eras Tour and 3.5 billion requests

**November 15, 2022.** Ticketmaster opened presale for Taylor Swift's Eras Tour. Within hours fans were stuck in queues, kicked out at checkout and losing tickets from their carts. Days later the general public sale was cancelled. The story reached the US Senate.

## The setting

Ticketmaster used **Verified Fan**: fans registered in advance, and a subset received codes for the presale, an attempt to control demand and keep bots out. The presale was planned around invited fans buying in staggered waves.

## What happened

Ticketmaster's statements described the scale: about **3.5 billion total system requests**, roughly **four times their previous peak**, with around 14 million users and bots arriving. Many came without presale codes. Queues stalled, checkout failed, and holds expired while people waited, returning tickets to inventory and repeating the scramble.

Ticketmaster paused parts of the sale to stabilise, and later cancelled the general public sale, citing extraordinarily high demand on its systems and too little remaining inventory.

## What it teaches, technically

Exact internal details weren't published, so focus on the mechanics that any such system faces:

- **Demand far beyond capacity is the normal case** for a ticket drop, not an outage. The system's job is to say "not yet" gracefully: a waiting room that admits users at the rate checkout can actually serve.
- **Bots multiply load.** Each bot can open many sessions and refresh constantly. Per-user and per-device limits, verified identities and proof-of-work style challenges all trade friction for fairness.
- **Holds and timeouts interact.** If checkout is slow, holds expire mid-payment, seats return to inventory, and everyone races again. Slowness becomes churn, and churn becomes more load.
- **Admission must be tied to measured capacity.** Admitting faster than the reservation path can handle just moves the failure further down the funnel, where it's more painful for users.

## The lesson for you

In [P10](../../problems/p10-flash-sale.md) you'll build all four: a waiting room with signed admission tokens, an admission rate based on your measured reservation throughput, holds with expiry, and limits per user. The senior insight is that the **waiting room is a feature, not a failure**: users accept waiting if it's honest and fair. They don't accept being thrown out at payment.

## Ask yourself

1. If reservation capacity is 2,000 per second, at what rate should the waiting room admit users? Why not exactly 2,000?
2. How do you make the queue fair if a bot can open 100 sessions?
3. What should happen to a user's hold when payment takes longer than the hold timeout?

*Sources: Ticketmaster's public statements on the Eras Tour presale (November 2022) and the US Senate Judiciary Committee hearing (January 2023).*
