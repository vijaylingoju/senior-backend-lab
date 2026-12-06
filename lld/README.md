---
id: lld
title: LLD drills
track: index
summary: Six timed machine-coding rounds in Go. Each has a mid-round twist that tests whether your design was extensible.
---
# LLD drills

Machine-coding rounds give you 90 to 120 minutes to build a working, well-structured program. Each drill here is written like a real round: requirements, then a **twist** you read only at minute 60, which tests whether your design absorbs change.

How to run a drill:
1. Set a 90-minute timer. Read only the requirements.
2. Follow the [Go for LLD](../guides/go-for-lld.md) layout and the [playbook](../guides/playbook.md) timings.
3. At minute 60, open the twist. Implement it without rewriting existing types if you can.
4. Stop at 90. Run `go test -race ./...`. Commit as-is.
5. Next session (second budgeted session): 30 minutes of refactoring, then score yourself with the checklist.

| Drill | Patterns | Concurrency focus |
|---|---|---|
| [LLD-1 LRU cache with TTL](lld1-lru-ttl-cache.md) | Generics, doubly linked list + map | Lock granularity, sharding |
| [LLD-2 Parking lot](lld2-parking-lot.md) | Strategy, factory | One lock per floor |
| [LLD-3 Splitwise](lld3-splitwise.md) | Strategy for split types | Consistent balance updates |
| [LLD-4 Movie booking](lld4-movie-booking.md) | State, holds with expiry | Seat holds under contention |
| [LLD-5 Elevator](lld5-elevator.md) | State, scheduler strategy | Event loop per elevator |
| [LLD-6 KV store with transactions](lld6-kv-store-transactions.md) | Command, nested scopes | Read-write lock, TTL sweeper |
