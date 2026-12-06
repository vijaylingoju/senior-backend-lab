---
id: lld2-parking-lot
title: LLD-2 · Parking lot
track: lld
sessions: 2
summary: The classic, written in idiomatic Go with interfaces instead of inheritance, and correct under concurrent entries.
---
# LLD-2 · Parking lot

## Requirements

1. A lot has floors; floors have spots of types small, compact, large and EV.
2. Vehicles: motorcycle, car, van, truck. Each fits some spot types.
3. `Park(vehicle) (Ticket, error)` assigns a spot by a configurable strategy (nearest first, by default).
4. `Unpark(ticketID) (Receipt, error)` frees the spot and computes the fee by an hourly rate per vehicle type.
5. Display: free spots per floor per type.
6. Many entry gates call `Park` concurrently. No spot is ever assigned twice.

## Twist

<details><summary>Show the twist</summary>

Two changes from the business: (1) EV spots charge an extra per-kWh fee reported at exit; (2) during a festival, pricing switches to a flat rate for the day. Add both without editing the existing fee code's callers.
</details>

## Evaluation checklist

- [ ] Spot selection behind an interface (Strategy); fee calculation behind an interface
- [ ] Enums with `iota` and `String()`
- [ ] Sentinel errors: no spot, unknown ticket, already parked
- [ ] Locking per floor, not one global lock; a test with 200 concurrent `Park` calls for 100 spots
- [ ] Clock injected for fee tests

## Follow-up questions

1. How would this become a service with multiple lots and a mobile app? What is the source of truth for spot state?
2. How would you reserve a spot in advance?
3. Where would you put the lock if spots were stored in Postgres instead of memory?
