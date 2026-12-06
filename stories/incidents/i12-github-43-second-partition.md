---
id: i12-github-43-second-partition
title: Forty-three seconds of partition, twenty-four hours of repair
track: stories
kind: incident
year: 2018
company: GitHub
tags: mysql, failover, consensus, consistency, multi-region
builds: t07, p14
summary: A short network cut let automation fail over databases to the other coast. Writes landed on both sides, and GitHub chose correctness over a quick recovery.
---
# Forty-three seconds of partition, twenty-four hours of repair

**October 21, 2018.** GitHub was degraded for 24 hours and 11 minutes. Users saw out-of-date data and delayed webhooks and builds. The trigger was a network cut that lasted 43 seconds.

## The setting

GitHub ran MySQL clusters with primaries in a US East Coast data center and replicas elsewhere, including the West Coast. **Orchestrator**, an open-source tool for managing MySQL topology, handled automatic failover. Orchestrator nodes used Raft to agree on decisions.

## What happened

1. During routine maintenance to replace failing optical equipment, connectivity between the East Coast network hub and the main East Coast data center was lost for **43 seconds**.
2. Orchestrator nodes on the other side of the cut formed a quorum and did what they were configured to do: promote West Coast replicas to primaries.
3. Connectivity returned. Applications started writing to the new West Coast primaries.
4. But the East Coast primaries had accepted a short window of writes that **hadn't replicated** to the West before the cut. Now each side had writes the other didn't.
5. Applications in the East were now writing across the country with much higher latency, and performance degraded.
6. GitHub faced a choice: fail back quickly and risk losing or mangling those writes, or keep the site degraded while restoring the East Coast databases from backups, replaying the West Coast's writes, and reconciling the orphaned writes. **They chose data integrity.** The restore of multi-terabyte databases took most of a day.

## The root cause

Automated failover that was correct by its own rules but **didn't account for cross-region topology and replication lag**, combined with applications that weren't built to run against primaries on the other side of the country.

## What they changed

GitHub adjusted Orchestrator's configuration to prevent primaries being promoted across regions, accelerated work to run GitHub from multiple data centers in an active-active way, and improved status communication.

## The lesson for you

- **Failover is a consistency decision, not just an availability one.** Promoting a replica that is behind means accepting data loss or divergence. Know which, before automation chooses for you.
- **A partition doesn't have to be long to be expensive.** Your designs should say what happens during a 30-second cut, not just a 30-minute outage.
- **"Correctness over availability" is a call seniors make out loud**, with the business, and then own.
- This is the CAP trade-off from [the CAP story](../innovations/n36-cap-theorem.md), in production.

## Ask yourself

1. In [T07](../../toys/t07-raft-election.md), what stops an old leader in a minority partition from committing? Why didn't that protect GitHub's MySQL writes?
2. If your P09 ledger failed over to a replica 2 seconds behind, what would be lost, and how would reconciliation find it?
3. When is automatic failover the wrong default?

*Source: GitHub Engineering, "October 21 post-incident analysis" (2018).*
