---
id: t09-lock-service-fencing
title: T09 · Lock service with leases and fencing tokens
track: toys
sessions: 1
stories: n09, i04
summary: Reproduce the paused-client bug that breaks lease-based locks, then fix it with a fencing token checked by the storage.
---
# T09 · Lock service with leases and fencing tokens

## Build
1. A lock service: `Acquire(name, ttl) (token uint64, ok)` where the token increases on every grant; `Release(name, token)`.
2. A storage service that accepts writes carrying a token and rejects any token lower than the highest it has seen for that resource.
3. Two clients that acquire, then write.

## Prove it
- **The bug**: client A acquires, then pauses (simulate a long GC pause with a sleep) past its lease. B acquires and writes. A wakes and writes. Without fencing, A's stale write wins.
- **The fix**: with token checks in storage, A's write is rejected.

## Stretch
Map this onto your P03 cache fill (the Lua ownership check) and your P08 Kafka producer fencing. Write one paragraph on what's the "storage" that checks the token in each.
