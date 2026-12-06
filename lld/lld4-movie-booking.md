---
id: lld4-movie-booking
title: LLD-4 · Movie ticket booking with seat holds
track: lld
sessions: 2
summary: BookMyShow-style booking: pick seats, hold them for a few minutes, confirm on payment, and never double-book under contention.
---
# LLD-4 · Movie ticket booking with seat holds

## Requirements

1. Cities, theatres, screens with seat layouts (seat categories with prices), shows.
2. Search shows by movie and city.
3. `Hold(showID, seatIDs, userID) (HoldID, error)`: all-or-nothing, expires after 5 minutes.
4. `Confirm(holdID, paymentRef)`: converts the hold into a booking if not expired.
5. Expired holds release seats automatically.
6. 500 goroutines trying to hold overlapping seats for the same show: no seat is ever held or booked twice.

## Twist

<details><summary>Show the twist</summary>

Add coupons (flat, percentage, buy-one-get-one) and a convenience fee that differs per city. Then: a user's payment succeeds 2 seconds after their hold expired and someone else already holds the seats. What does your system do? Implement it.
</details>

## Evaluation checklist

- [ ] Seat state as an explicit state machine (available, held, booked)
- [ ] Lock per show; seats locked in a consistent order inside it (why?)
- [ ] Clock injected; expiry tested without sleeping
- [ ] All-or-nothing holds proven by a concurrency test

## Follow-up questions

1. In a real system the seat state is in Postgres. Which statements give you all-or-nothing holds without deadlocks?
2. How would you show live seat maps to thousands of users for a blockbuster opening?
3. Compare this with fixed-inventory flash sales in [P10](../problems/p10-flash-sale.md).
