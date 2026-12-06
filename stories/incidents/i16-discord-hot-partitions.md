---
id: i16-discord-hot-partitions
title: Discord's trillions of messages, hot partitions and request coalescing
track: stories
kind: incident
year: 2023
company: Discord
tags: cassandra, scylladb, hot partitions, request coalescing, migrations
builds: p11, p01, p03
summary: A database cluster suffering from hot partitions and GC pauses, a migration of trillions of messages, and singleflight in production.
---
# Discord's trillions of messages, hot partitions and request coalescing

This is a story of a slow-burning operational problem rather than one dramatic outage, and it maps onto your learning almost line by line: **partition keys, hot keys, singleflight, consistent hashing and a live migration**.

## Act one: billions (2017)

Discord started with MongoDB and, as messages grew into the billions, moved to **Cassandra** around 2017. They designed the primary key around how messages are read: by channel, newest first. The partition key was the channel ID plus a **time bucket** (so one busy channel doesn't grow a single partition forever), and the message ID was a **Snowflake**, which sorts by time ([see the Snowflake story](../innovations/n19-snowflake-ids.md)).

## Act two: hot partitions (the years after)

By 2022 the cluster had grown to well over a hundred nodes storing trillions of messages, and it was painful to run:

- **Hot partitions.** A huge server with a busy channel sends a flood of reads to one partition. In Cassandra, one partition lives on a few nodes, so those nodes slow down, and because many queries touch them, latency rises for unrelated channels too.
- **Garbage collection pauses** in the JVM caused unpredictable latency spikes.
- **Compaction** fell behind on busy nodes, making reads slower still. The on-call team spent a lot of time nursing the cluster.

## Act three: the fix in two parts

1. **Data services with request coalescing.** Discord built intermediary services in Rust between the API and the database. If many users request the same rows at the same moment (everyone in a big server opening the same channel after an announcement), the service runs **one** database query and shares the result with all waiting requests. That's exactly Go's `singleflight`. To make coalescing effective across instances, requests for a channel are routed to the same data-service instance with **consistent hash-based routing**, so identical requests meet in the same place.
2. **A new database.** They migrated to **ScyllaDB**, a Cassandra-compatible database written in C++ without a garbage collector.

## The migration

Discord's post describes writing a fast migrator in Rust that moved trillions of messages at millions of messages a second, finishing the migration in days. Reported results were much lower and steadier latency for both reads and writes, and a far smaller cluster.

## The lesson for you

- **Your partition key is your scaling story.** Discord's channel-plus-bucket key bounded partition size, but couldn't stop **read** hotness from popular channels. Bounding size and spreading load are different problems.
- **Singleflight is a production technique**, not an interview trick. It works across instances only if identical requests reach the same instance, which is why routing matters. In P03 you'll measure exactly this trade-off with a distributed lock instead.
- **Operational pain is a valid reason to migrate**, and the migration itself is a project to design (P14).

## Ask yourself

1. In P01, a viral short link is a hot key. Would consistent-hash routing of requests to instances help your singleflight? What would it cost?
2. Why does bucketing by time bound partition size but not partition heat?
3. Discord could have tuned Cassandra harder. What signals tell you it's time to change the technology instead?

*Sources: Discord Engineering, "How Discord Stores Billions of Messages" (2017) and "How Discord Stores Trillions of Messages" (2023).*
