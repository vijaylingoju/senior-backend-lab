---
id: i08-google-service-control-null
title: A blank field, a null pointer and a herd of restarts
track: stories
kind: incident
year: 2025
company: Google Cloud
tags: feature flags, null handling, global replication, backoff
builds: p02, t16
summary: A quota-policy feature shipped without a flag, a policy with blank fields replicated worldwide in seconds, and restarting tasks stampeded their own database.
---
# A blank field, a null pointer and a herd of restarts

**June 12, 2025.** Google Cloud APIs began failing with 503 errors worldwide. So much runs on Google Cloud that other companies went down too; Cloudflare reported an outage of one of its own services that depended on it. Most regions recovered within a couple of hours. One large region took longer, for a reason every backend engineer should know.

## The setting

**Service Control** sits in front of Google Cloud's APIs. For each request it checks authorization, policy and **quota**. It reads policy data from regional Spanner tables, and policy changes replicate globally within seconds so a quota change applies everywhere quickly.

## What happened

1. On May 29, a new feature was added to Service Control for additional quota policy checks. Its code path only ran when a certain kind of policy existed, so it **wasn't exercised** during rollout. It had no feature flag and didn't handle missing fields.
2. On June 12, a policy change containing **unintended blank fields** was inserted. It replicated globally within seconds.
3. Service Control instances in every region read the policy, entered the new path, dereferenced the blank field and **crashed with a null pointer**, then restarted, read the policy again and crashed again.
4. Engineers found the cause quickly and used a "red button" to disable the path. Most regions recovered.
5. In **us-central1**, recovery dragged on. As a large number of Service Control tasks restarted together, they hit the underlying Spanner infrastructure at once. The tasks **didn't use randomised exponential backoff**, so the restart wave overloaded the dependency they needed in order to start.

## The root cause

Three classic ingredients:

- **New code without a feature flag**, so it couldn't be rolled out gradually or switched off on its own.
- **No defensive handling** of malformed data the system itself could produce.
- **Synchronised retries.** Restarts without jittered backoff turned recovery into a thundering herd.

## What they changed

Google's incident report committed to modularising Service Control so individual checks can fail open where appropriate, requiring feature flags for critical binary changes, better error handling and testing, randomised exponential backoff, and better outage communication.

## The lesson for you

- **Every retry loop needs backoff, jitter and a cap.** One more line of code, and the difference between recovering and re-crashing. That covers restarts, reconnects (P11), webhook retries (P06) and client libraries.
- **Global replication of config is a global blast radius.** Validate before the write, not in every reader.
- **Feature flags aren't only for product experiments.** They let you switch off a new code path in seconds without a deploy.
- **Fail open or closed is a per-check decision.** A quota check might fail open; an authorization check must not. You'll make that call in [P02](../../problems/p02-rate-limiter.md).

## Ask yourself

1. When your Go services start and the config database is overloaded, do all pods retry in lockstep?
2. Which checks in P02 should fail open and which closed?
3. Where in your code does a nil from external data become a panic instead of an error?

## Build it, break it

[T16](../../toys/t16-circuit-breaker.md) compares naive retries with budgets and backoff against a failing dependency. Watch the herd form, then disappear.

*Source: Google Cloud's incident report for the Service Control outage of June 12, 2025.*
