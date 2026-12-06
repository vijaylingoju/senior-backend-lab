---
id: p14-live-sharding-migration
title: Shard a live system without downtime
track: problems
level: 3
phase: D
sessions: 5
days: 4 to 5
stack: Go, PostgreSQL (several instances), k6
concepts: shard keys, logical versus physical shards, routing layers, backfill, dual writes, change data capture, verification by checksums, shadow reads, percentage rollouts, rollback plans
stories: i19, i09, i20, i12, n04
toys: t02
summary: The most senior problem in the lab. Move your URL shortener from one Postgres to four while k6 keeps hitting it, with a rollback plan you actually test.
---
# P14 · Shard a live system without downtime

Designing a sharded system on a whiteboard is common. **Migrating a live one** is what seniors actually get trusted with, and it is where the worst incidents in this lab's story collection come from. You'll use your P01 service and its data.

## Why this problem (the senior angle)

- It's mostly **planning, verification and rollback**, not code. That is exactly what the senior and staff bar is about.
- You'll apply the expand-contract pattern you studied for schema changes, at the scale of a whole database.
- You'll write the plan first and have it reviewed (by your coach, playing a skeptical staff engineer) before touching data.

## The brief

Your URL shortener's single Postgres is approaching its storage limit (you estimated this in P01). Move to 4 Postgres instances. Traffic must continue at 2,000 redirects/s and 50 creates/s throughout, with zero lost links and no more than a few seconds of elevated latency. You must be able to roll back at every step until the final one.

## Requirements

| Requirement | Target |
|---|---|
| Downtime | None for redirects; creates may pause for at most 5 s at cutover |
| Data loss | Zero links lost, verified by checksum |
| Rollback | Possible at every phase before contract |
| Resharding | Going from 4 to 8 later must not need another full migration |

## Design decisions you must make

1. **Shard key.** The short code? The owner? What do lookups use?
2. **Logical shards.** Map, say, 1,024 logical shards onto 4 physical databases, so later moves are "move some logical shards", not "rehash everything". Where does the mapping live and how is it cached?
3. **Copy strategy.** Dual writes from the application, or change data capture (logical replication, or your outbox) from the old database? What does each do with failures halfway through a write?
4. **Verification.** Checksums per logical shard range on both sides; shadow reads that compare results and log mismatches.
5. **Cutover.** Reads first or writes first? By percentage? Per logical shard?

## Build plan

- [ ] **S1 · The plan.** `docs/migration-plan.md`: phases, entry and exit criteria for each, metrics watched, rollback steps for each, and who would be on call. Ask your coach for a skeptical review and revise. **Done when** the plan survives the review.
- [ ] **S2 · Routing.** Logical-to-physical mapping table, a router in the repository layer, 4 new databases with the schema. **Done when** a flag can route a percentage of logical shards to the new layout.
- [ ] **S3 · Copy and keep in sync.** Backfill in batches with throttling while live writes continue through your chosen sync method. Checksums per range. **Done when** checksums match under live k6 traffic.
- [ ] **S4 · Shadow reads and cutover.** Compare reads from old and new, then move reads by percentage, then writes. **Done when** you've also executed a rollback from 50% back to 0% under load.
- [ ] **S5 · Contract and write-up.** Stop writes to the old database, keep it read-only for a while, then retire it. Write the timeline and a postmortem of everything that surprised you. **Done when** the postmortem is written.

## Interview questions

1. How do you shard a 5 TB table that is serving production traffic?
2. Dual writes or CDC? What can go wrong with dual writes?
3. How do you prove no data was lost?
4. Why logical shards? How do you rebalance a hot shard?
5. What is your rollback plan after writes have moved?

## Real-world reading

- [The TSB migration](../stories/incidents/i19-tsb-migration.md): a big-bang cutover that locked out customers for weeks.
- [GitLab's deleted database](../stories/incidents/i09-gitlab-database-deletion.md) and [Atlassian's deleted sites](../stories/incidents/i20-atlassian-site-deletion.md).
- [GitHub's 43-second partition](../stories/incidents/i12-github-43-second-partition.md).
- [Consistent hashing](../stories/innovations/n04-consistent-hashing.md).

## Ship it

`solutions/p14-sharding/`: the migration plan, routing code, verification tooling, timeline and postmortem.
