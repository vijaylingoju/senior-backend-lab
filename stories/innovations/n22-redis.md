---
id: n22-redis
title: Redis: a log analyser that outgrew MySQL
track: stories
kind: innovation
year: 2009
company: Salvatore Sanfilippo (antirez)
tags: redis, data structures, single-threaded design, open source
builds: t17, p02, p03
summary: An Italian developer needed faster writes for a real-time analytics startup, wrote an in-memory data-structure server, and chose a single thread on purpose.
---
# Redis: a log analyser that outgrew MySQL

## The problem

In 2009, **Salvatore Sanfilippo**, known online as antirez, was building **LLOOGG**, a real-time web analytics tool in Italy: website owners embedded a script and watched visitors arrive live. Each site needed a list of its most recent page views, updated constantly. MySQL struggled with the write load and the "push to a list, trim to the last N" pattern.

## The idea

He wrote a small in-memory server, first prototyped in Tcl and then in C, that kept **data structures** in memory: not just strings, but **lists**, then **sets**, **sorted sets** and **hashes**, each with atomic commands (`LPUSH`, `LTRIM`, `SADD`, `ZADD`, `INCR`). He open-sourced it in 2009 as **Redis** (REmote DIctionary Server). It spread quickly through Hacker News and early adopters; VMware hired him to work on it full-time in 2010.

Three design choices define Redis:

1. **Data structures, not just values.** You saw why in your Module 4 quiz: a sorted set is a leaderboard; a list is a queue; a hash is an object. The server does the work atomically, instead of the client reading, modifying and writing back.
2. **A single thread executes commands.** No locks inside the data structures; each command runs to completion before the next. That's why `INCR` is atomic and why a **Lua script** runs atomically. It's also why one slow command (`KEYS *` on millions of keys) blocks everyone. Later versions added I/O threads for networking, but command execution stayed single-threaded.
3. **Memory first, persistence optional.** Snapshots (RDB) and an append-only file (AOF) give configurable durability, which is why your notes say Redis shouldn't automatically be treated as a durable source of truth ([Twilio learned it](../incidents/i02-twilio-redis-billing.md)).

## What came after

Redis became one of the most widely used databases in the world. In 2024, Redis Ltd. changed its licence away from the permissive BSD licence, which led the Linux Foundation to launch **Valkey**, a fork, backed by several cloud providers. Antirez, who had stepped away in 2020, returned to the project, and Redis later added an open-source licence option again. The episode is a good case study in how open-source licensing affects infrastructure choices.

## Why it matters to you

Everything in your Redis module follows from the single-threaded data-structure design: atomic counters for [P02](../../problems/p02-rate-limiter.md)'s limiter, Lua for check-and-set, sorted sets for [P10](../../problems/p10-flash-sale.md)'s hold expiry and [P12](../../problems/p12-news-feed.md)'s timelines, and the hot-key problem when one key gets all the traffic.

## Build the toy

[T17 Mini Redis](../../toys/t17-mini-redis.md): a RESP server that `redis-cli` can talk to, with one goroutine executing commands, so you feel why atomicity comes for free.

## Ask yourself

1. Why does a single thread make `INCR` atomic without locks?
2. Why is `KEYS *` dangerous in production, and what do you use instead?
3. Which of your designs depend on Lua scripts being atomic?

*Sources: Salvatore Sanfilippo's posts and talks on Redis's origins; the Redis and Valkey project histories.*
