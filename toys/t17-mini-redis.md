---
id: t17-mini-redis
title: T17 · Mini Redis
track: toys
sessions: 2
stories: n22, i01
summary: A RESP server that redis-cli can talk to, with GET, SET with expiry, INCR and a single-threaded command loop. Then reproduce the pooled-connection bug from OpenAI's 2023 incident.
---
# T17 · Mini Redis

## Build
1. A TCP server parsing RESP arrays of bulk strings, replying with simple strings, errors, integers, bulk strings and nil.
2. Commands: `PING`, `GET`, `SET` with `EX`/`PX`/`NX`, `DEL`, `INCR`, `EXPIRE`, `TTL`.
3. All commands executed by **one goroutine** reading from a channel, so commands are atomic like real Redis. Connections are goroutines that parse and forward.
4. Expiry: lazy on read plus a periodic sampler.

## Prove it
- `redis-cli -p 6380` works against your server; `redis-benchmark -p 6380 -t set,get` runs.
- `INCR` from 100 concurrent clients loses no increments.

## Stretch: reproduce i01
Write a tiny client with a connection pool. Send a command, then cancel the caller's context **before reading the reply**, and return the connection to the pool. The next borrower reads the previous caller's reply. Then fix the pool: a connection whose request was interrupted mid-flight must be closed, not reused.
