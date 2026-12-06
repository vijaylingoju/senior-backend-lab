---
id: i28-fastly-latent-bug
title: Fastly: a valid customer config woke a month-old bug
track: stories
kind: incident
year: 2021
company: Fastly
tags: CDN, latent bugs, configuration, fast recovery
builds: p02
summary: A bug shipped in May sat dormant until one customer made a perfectly valid change in June, and 85% of a global CDN returned errors.
---
# Fastly: a valid customer config woke a month-old bug

**June 8, 2021.** For most of an hour, major news sites, government sites, Reddit, Amazon pages and many others returned errors. They all used **Fastly**, a content delivery network. Fastly published a short, clear postmortem the same day.

## What happened

1. On **May 12**, Fastly deployed a software change. It contained a bug that could only be triggered by a **specific customer configuration** under specific circumstances. Nothing went wrong, so nobody noticed.
2. On **June 8** at 09:47 UTC, one customer pushed a **valid** configuration change that met those circumstances.
3. The bug caused about **85% of Fastly's network** to return errors.
4. Fastly detected the problem within a minute, identified the triggering configuration, disabled it, and had 95% of the network operating normally **within 49 minutes**. They then deployed a fix for the bug itself.

## The root cause

A **latent bug**: code that is wrong but unreached, waiting for the right input. And a system where one customer's configuration could affect the shared fleet globally.

## What's notable

Fastly's response is a model of a good incident: detection in about a minute, a clear trigger found quickly, mitigation by disabling the trigger rather than waiting for a code fix, then a permanent fix, then a public write-up the same day.

## The lesson for you

- **Mitigate first, fix second.** Disabling the trigger restored service; the code fix came after. In your runbooks, step one should always be "stop the bleeding".
- **Latent bugs are why "it's been fine for a month" proves little.** The same lesson as [CrowdStrike's 21st field](i07-crowdstrike-channel-file.md): test the configurations you allow, not just the ones in use.
- **Multi-tenant systems need tenant isolation for failures**, not just for data. One customer's config should be able to break one customer.
- **Fast detection is engineered.** One minute is possible only with good metrics on error rates at the edge and alerts tuned to fire fast.

## Ask yourself

1. In P02, one partner's rule could crash the limiter for every partner. How would you isolate that?
2. What's the fastest way to disable a single customer's configuration in a system you own?
3. How long would it take you to detect a global 85% error rate? Which alert would fire?

*Source: Fastly, "Summary of June 8 outage" (2021).*
