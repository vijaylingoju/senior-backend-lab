---
id: i10-aws-s3-typo
title: The typo that took down S3, and the status page with it
track: stories
kind: incident
year: 2017
company: Amazon Web Services
tags: operations, tooling, blast radius, cold restarts
builds: p14
summary: A debugging command removed far more servers than intended, two core S3 subsystems needed a full restart they hadn't done in years, and the status page couldn't say so.
---
# The typo that took down S3, and the status page with it

**February 28, 2017.** For about four hours, Amazon S3 in the us-east-1 region couldn't serve requests. A large part of the internet that stored images, files and static sites there broke with it. AWS's own status dashboard showed green for a while, because it depended on S3 too.

## The setting

S3 has internal subsystems. Two matter here: the **index** subsystem, which manages metadata and the location of every object in the region, and the **placement** subsystem, which allocates storage for new objects. The S3 team was debugging slowness in the billing system.

## What happened

1. An authorised engineer ran a command from an established playbook to remove a small number of servers from one of the subsystems used by billing.
2. One input to the command was entered incorrectly. A much larger set of servers was removed, including servers supporting the index and placement subsystems.
3. Both subsystems needed a **full restart**. Neither had been fully restarted in the larger regions for many years, during which S3 had grown enormously. The restart, including safety checks on metadata, took far longer than anyone expected.
4. Until the index subsystem came back, S3 couldn't serve GET, LIST, PUT or DELETE requests. Other AWS services that depended on S3 in the region were affected.
5. The AWS Service Health Dashboard couldn't be updated because its administration depended on S3; AWS posted updates on Twitter instead.

## The root cause

A tool that allowed **one command to remove too much capacity too fast**, and core subsystems whose **cold-start time had never been measured** at their current size.

## What they changed

AWS changed the tool to remove capacity more slowly and to refuse to take any subsystem below its minimum required capacity. They prioritised partitioning the index subsystem into smaller cells to reduce blast radius and speed up recovery, and moved the status dashboard so it could run across regions.

## The lesson for you

- **Tools should make the dangerous thing hard.** Rate limits on destructive operations, minimum-capacity guards, a dry-run that prints what will happen, a confirmation that echoes the count.
- **Measure your cold start.** "How long does it take to restart from zero?" is a capacity question. Caches that need warming, indexes that need loading and consumers that need to catch up all count.
- **Cells limit blast radius.** Splitting a system into independent smaller copies means one failure takes down a slice, not everything.
- **Your status page must not depend on the thing it reports on.** The same goes for monitoring (see [Roblox](i14-roblox-73-hour-outage.md)).

## Ask yourself

1. How long would your P03 service take to recover to normal latency after a Redis restart with an empty cache?
2. What would a "minimum capacity" guard look like in a script that scales down Kafka consumers?
3. Which of your dashboards would go dark in the outage they're meant to show?

*Source: AWS, "Summary of the Amazon S3 Service Disruption in the Northern Virginia (US-EAST-1) Region" (2017).*
