---
id: i31-google-auth-quota
title: Google's login outage and a quota that read zero
track: stories
kind: incident
year: 2020
company: Google
tags: quotas, migrations, grace periods, authentication
builds: p02, p14
summary: A half-finished quota migration reported a critical service's usage as zero. When a grace period expired, automation shrank its storage quota and logins failed worldwide.
---
# Google's login outage and a quota that read zero

**December 14, 2020.** For about 45 minutes, Google services that require sign-in, including Gmail, YouTube and Google Workspace, failed for most users worldwide.

## The setting

Google's **User ID Service** maintains unique account identifiers and handles authentication credentials such as OAuth tokens. Its data lives in a distributed database that uses Paxos for agreement. Like every service, its storage is governed by **automated quota management**, which adjusts allocations based on reported usage.

## What happened

1. In October 2020, as part of migrating to a new quota system, the User ID Service was registered with the new system. **Parts of the old system remained in place**, and they incorrectly reported the service's usage as **zero**.
2. An existing **grace period** on enforcing quota reductions delayed any effect for weeks.
3. On December 14, the grace period expired. Automation saw "usage zero" and **reduced the quota** available to the User ID Service's database.
4. The database could no longer write. Without writes, the Paxos leader couldn't make progress, and the data being served went stale. Authentication lookups started failing.
5. Engineers bypassed the quota enforcement and service recovered.

## The root cause

A **migration left in a half-finished state**, where two systems disagreed and the wrong one was trusted. A **grace period** that delayed the impact long enough to disconnect it from its cause. And automation allowed to **drastically cut** a critical resource without a sanity check.

## What they changed

Google described reviewing the quota management automation to prevent fast reductions in quota, improving monitoring and alerting for incorrect usage data, and reviewing other critical dependencies.

## The lesson for you

- **A reading of zero for a busy service is a bug, not a fact.** Automation acting on metrics should reject values that are impossible (zero usage on a service handling millions of requests) or changes that are too large too fast.
- **Grace periods hide causes.** When something breaks, check changes from the last few weeks, not just today.
- **Migrations aren't done until the old system is gone.** Two sources of truth is the most dangerous phase. That's why [P14](../../problems/p14-live-sharding-migration.md) has an explicit contract phase.

## Ask yourself

1. Your P02 limiter computes limits from config. What sanity check would stop a config that sets a partner's limit to 0?
2. Which automation in your systems can reduce capacity? What bounds its rate of change?
3. How would you design "shrink quota" so it needs a human for large reductions?

*Source: Google Cloud status incident report for the December 14, 2020 authentication outage.*
