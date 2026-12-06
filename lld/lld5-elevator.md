---
id: lld5-elevator
title: LLD-5 · Elevator system
track: lld
sessions: 2
summary: A state machine per elevator, a dispatcher strategy, and a simulation loop. Tests whether you can model time and concurrency cleanly.
---
# LLD-5 · Elevator system

## Requirements

1. A building with N floors and M elevators.
2. Hall calls (floor, direction) and car calls (elevator, floor).
3. Each elevator has states: idle, moving up, moving down, doors open, maintenance.
4. A dispatcher assigns hall calls to elevators using a pluggable strategy (start with "nearest suitable elevator moving in the right direction, else nearest idle").
5. A simulation advances time in ticks; print a timeline.
6. Elevators run concurrently (a goroutine each, or a single event loop: choose and justify).

## Twist

<details><summary>Show the twist</summary>

Add a VIP mode for one elevator (it serves only its car calls, express to a floor), and a peak-hours strategy that parks idle elevators at the lobby in the morning. Switch strategy at runtime without restarting.
</details>

## Evaluation checklist

- [ ] Transition table for states; illegal transitions return errors
- [ ] Dispatcher strategy behind an interface, swappable at runtime safely
- [ ] Deterministic tests driven by ticks, not wall-clock time
- [ ] Clear ownership of state: channels or mutexes, not both mixed randomly

## Follow-up questions

1. How would you evaluate two dispatch strategies? What metric (average wait, p95 wait, energy)?
2. One goroutine per elevator versus one event loop: what changes in testing?
3. How does this relate to the matching loop in [P13](../problems/p13-ride-matching.md)?
