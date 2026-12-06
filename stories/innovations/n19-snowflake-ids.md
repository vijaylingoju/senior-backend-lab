---
id: n19-snowflake-ids
title: Snowflake: how Twitter made IDs without a database
track: stories
kind: innovation
year: 2010
company: Twitter, Instagram, Discord
tags: ids, distributed systems, clocks, sharding
builds: t01, p01
summary: Moving off MySQL meant losing auto-increment IDs. Twitter packed time, machine and sequence into 64 bits, and the format spread everywhere.
---
# Snowflake: how Twitter made IDs without a database

## The problem

In 2010, Twitter was moving tweet storage from MySQL toward Cassandra. MySQL had given them **auto-increment** IDs for free. Cassandra had nothing equivalent. They needed IDs that were:

- **unique** across many machines, without asking a central database for each one;
- **roughly sortable by time**, so "newest tweets" could be found by ID;
- **64 bits**, to fit existing systems and stay compact;
- **fast**: tens of thousands per second per machine, with low latency.

UUIDs were 128 bits and random, which ruled them out.

## The idea

Twitter's engineering blog announced **Snowflake** in June 2010. Each ID packs three fields into a 64-bit integer:

```
| 1 bit unused | 41 bits: milliseconds since a custom epoch | 10 bits: machine | 12 bits: sequence |
```

- 41 bits of milliseconds lasts about **69 years** from the chosen epoch.
- 10 bits of machine ID allows 1,024 generators (Twitter split them into datacenter and worker).
- 12 bits of sequence allows 4,096 IDs per millisecond per machine. If a machine runs out within a millisecond, it waits for the next one.

No coordination is needed at runtime, only at setup (each generator gets a unique machine ID). IDs sort roughly by time ("k-sorted"), because the timestamp is in the high bits.

## The catch: clocks

The design trusts the machine clock. If the clock goes **backwards** (an NTP correction, a [leap second](../incidents/i22-cloudflare-leap-second-go.md)), a generator could produce IDs it has already produced, or out of order. Snowflake-style generators refuse to generate (or wait) when they detect the clock moving backwards.

## What came after

- **Instagram** (2012) generated IDs inside **PostgreSQL** with a PL/pgSQL function: 41 bits of time, 13 bits of logical shard ID and 10 bits of a per-shard sequence, so the ID also tells you which shard holds the data.
- **Discord** uses Snowflake IDs for messages, which is why its message storage can be ordered and bucketed by ID ([i16](../incidents/i16-discord-hot-partitions.md)).
- **UUIDv7**, standardised in RFC 9562 (2024), puts a millisecond timestamp in the high bits of a UUID: time-ordered and generated anywhere, at 128 bits.

## Why it matters to you

In [P01](../../problems/p01-url-shortener.md), ID generation is your first ADR. Snowflake, a range allocator, a sequence and random codes each have a different story about coordination, predictability and failure. Time-ordered IDs also matter for **B-tree index locality**: random UUIDv4 keys scatter inserts across the index, while time-ordered keys append near the end.

## Build the toy

[T01 Snowflake ID generator](../../toys/t01-snowflake-ids.md), including a test where the clock goes backwards, and a Postgres comparison of UUIDv4, UUIDv7 and Snowflake keys.

## Ask yourself

1. What should a generator do if the clock moves back 5 ms? 5 seconds?
2. Why are Snowflake IDs bad as public URL codes for P01?
3. Why do random primary keys make B-tree inserts slower?

*Sources: Twitter Engineering, "Announcing Snowflake" (2010); Instagram Engineering, "Sharding & IDs at Instagram" (2012); RFC 9562 (2024).*
