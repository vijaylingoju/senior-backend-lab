---
id: i14-roblox-73-hour-outage
title: Roblox's 73 hours, and the service-discovery layer underneath everything
track: stories
kind: incident
year: 2021
company: Roblox
tags: consul, service discovery, go, contention, observability
builds: t07, p11
summary: The cluster every service used to find every other service slowed to a crawl because of two problems at once, and the monitoring depended on it too.
---
# Roblox's 73 hours, and the service-discovery layer underneath everything

**October 28 to 31, 2021.** Roblox was down for 73 hours. Tens of millions of daily players couldn't play. Roblox and HashiCorp later published a long, candid postmortem about why it took so long.

## The setting

Roblox ran its own data centers. **HashiCorp Consul** provided service discovery (where is service X?), health checks, and a key-value store used by many systems. Consul servers agree on state using **Raft** and store their log in **BoltDB**, an embedded key-value store. Consul itself is written in Go.

## What happened

1. Consul's performance degraded sharply. Write latency rose, and because almost everything depended on Consul, almost everything failed.
2. The team assumed a hardware problem and replaced servers with more powerful machines. It didn't help.
3. They tried resetting the cluster state and reducing load. Partial improvements, then collapse again.
4. Diagnosis was slow because **much of the monitoring and tooling depended on the same infrastructure** that was down.
5. Eventually two root causes emerged, working together:
   - A Consul feature called **streaming**, recently enabled, behaved badly under very high read and write load: contention in its implementation (involving Go channels) blocked work.
   - **BoltDB's freelist**: BoltDB doesn't hand freed pages back to the operating system; it tracks them in a freelist. Under Roblox's write pattern, the freelist had grown so large that each write spent a lot of time handling it, making every Raft log write slow.
6. Disabling streaming and dealing with the BoltDB issue restored performance. Then bringing back traffic had to be done slowly to avoid overloading cold caches.

## The root cause

A critical shared dependency with **two independent performance pathologies**, a **recent change** that made one of them appear, and **observability that shared fate** with the system it observed.

## What they changed

Roblox described changes including more isolation and redundancy in their infrastructure, monitoring that doesn't depend on Consul, partitioning their Consul usage, and closer work with HashiCorp on the issues found.

## The lesson for you

- **Everything has a "Consul".** Your shared dependency might be Redis, a config service or Kafka. Know which one would take everything down, and protect it more than anything else.
- **Correlate symptoms with recent changes first.** A feature enabled weeks earlier became the trigger under peak load. Recent changes, even old-looking ones, are the first suspects.
- **Go channels aren't free.** Under extreme contention, any synchronisation becomes a bottleneck. Profile under realistic load (you'll do this in P07).
- **Storage engines have personalities.** Free space handling, compaction and write amplification matter at scale; [T06](../../toys/t06-lsm-kv-store.md) shows why.

## Ask yourself

1. Which component in P11 is your "Consul"? What happens if it's slow rather than down?
2. How would you know your monitoring is lying because it shares a dependency with production?
3. After a 3-day outage, why can't you just turn all the traffic back on?

*Source: Roblox, "Roblox Return to Service 10/28-10/31, 2021" (January 2022).*
