---
id: t01-snowflake-ids
title: T01 · Snowflake ID generator
track: toys
sessions: 1
stories: n19, i22
summary: 64-bit, roughly time-ordered IDs generated on many machines with no coordination, and what to do when the clock goes backwards.
---
# T01 · Snowflake ID generator

## Build
A generator producing 64-bit IDs: 1 sign bit, 41 bits of milliseconds since a custom epoch, 10 bits of machine ID, 12 bits of sequence.

## Milestones
1. `Next() (int64, error)` with a mutex; sequence resets each millisecond; when it overflows, wait for the next millisecond.
2. Clock injected. Decide and test what happens when the clock moves **backwards** by 5 ms (wait? error? use the last timestamp?).
3. Parse an ID back into time, machine and sequence.

## Prove it
- 1 million IDs from 8 goroutines on one generator: all unique, strictly increasing.
- Two generators with different machine IDs: never collide.
- Benchmark: IDs per second.

## Stretch
Compare with UUIDv7 (`github.com/google/uuid` has `NewV7`). Insert 5 million rows keyed by each of UUIDv4, UUIDv7 and Snowflake into Postgres and compare index size and insert time.
