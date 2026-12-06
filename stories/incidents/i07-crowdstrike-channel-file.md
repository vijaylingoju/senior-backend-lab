---
id: i07-crowdstrike-channel-file
title: Twenty inputs where the code expected twenty-one
track: stories
kind: incident
year: 2024
company: CrowdStrike
tags: kernel, config rollout, bounds checks, staged deploys
builds: p14, p02
summary: A content update for a security sensor made a kernel driver read past the end of an array, and about 8.5 million Windows machines crashed at once.
---
# Twenty inputs where the code expected twenty-one

**July 19, 2024.** Airports, hospitals, banks and broadcasters found Windows machines stuck on a blue screen, rebooting into the same crash. Microsoft estimated 8.5 million devices were affected, and some airlines took days to recover. It wasn't a cyberattack. It was a configuration update for security software.

## The setting

CrowdStrike's Falcon sensor runs as a Windows kernel driver, which is what lets it see and stop attacks. It gets two kinds of updates:

- **Sensor releases** (code), which customers can stage across their fleet.
- **Rapid Response Content** (configuration that the sensor's detection engine interprets), pushed quickly to all machines so new threats are covered within hours.

Detection logic uses **Template Types**, each declaring a set of input fields, and **Template Instances** (the content) that match against those fields.

## What happened

A Template Type for detecting suspicious use of named pipes declared **21 input fields**. But the sensor code that supplied values to it provided only **20**. For months it didn't matter: the content in use never looked at the 21st field.

On July 19 at 04:09 UTC, a new content file (Channel File 291) shipped instances that **did** use the 21st field. The content interpreter read an input that wasn't there: an **out-of-bounds memory read** in kernel mode, which on Windows means a blue screen. The sensor loaded its content during boot, so machines crashed again on every restart.

CrowdStrike reverted the content 78 minutes later, but crashed machines couldn't receive the fix. Each needed hands-on recovery: boot into safe mode or a recovery environment and delete the file, often after typing in a BitLocker recovery key.

## The root cause

CrowdStrike's root cause analysis described several layers failing together:

- A **mismatch between declared and supplied inputs** that wasn't caught at build time or in tests.
- **No runtime bounds check** on the input array in the interpreter.
- A gap in the **content validator** that let the problematic content through.
- The content went to **every machine at once**, not in stages.

## What they changed

Bounds checks and input-count validation, broader testing of template types, and **staged deployment of Rapid Response Content** with customer control over timing.

## The lesson for you

- **Configuration that changes behaviour is code** and deserves canaries. The same lesson as [Cloudflare's regex](i05-cloudflare-regex-outage.md), somewhere a crash costs far more.
- **"This field is never used" is a time bomb.** Latent mismatches become outages when data changes, not code. Test the configurations you *could* ship, not just the ones you do.
- **Blast radius is a design parameter.** Ask: if this is wrong, how many machines does it reach in the first ten minutes?
- **Recovery that needs a human per machine doesn't scale.** Design rollbacks that work when the target is unhealthy.

## Ask yourself

1. What do you deploy to every instance at once without a canary? Feature flags? Rate-limit rules? Prompts?
2. How would you roll out a new Lua script to the Redis behind P02 safely?
3. In [P14](../../problems/p14-live-sharding-migration.md), what's your equivalent of staged content rollout?

*Source: CrowdStrike's Preliminary Post Incident Review and its External Technical Root Cause Analysis of Channel File 291 (2024).*
