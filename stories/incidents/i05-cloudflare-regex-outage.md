---
id: i05-cloudflare-regex-outage
title: One regular expression, every CPU on Cloudflare's network
track: stories
kind: incident
year: 2019
company: Cloudflare
tags: regex, backtracking, global deploys, CPU
builds: p02
summary: A firewall rule with a catastrophically backtracking regex was deployed globally in seconds and pinned every core serving HTTP.
---
# One regular expression, every CPU on Cloudflare's network

**July 2, 2019.** For 27 minutes, sites behind Cloudflare returned 502 errors around the world. The network wasn't under attack. It was running a regular expression.

## The setting

Cloudflare's Web Application Firewall (WAF) inspects requests with managed rules, many of them regular expressions, to block attacks like cross-site scripting. New rules are deployed **globally within seconds**, on purpose: when a new attack appears, customers want protection everywhere at once.

## What happened

An engineer deployed a new WAF rule to catch a kind of XSS attack. Its regular expression contained this fragment:

```
.*(?:.*=.*)
```

On certain inputs this causes **catastrophic backtracking**. A backtracking engine lets `.*` match everything, fails to find what follows, gives back one character, tries again; with several `.*`s in sequence the number of combinations it tries explodes with the length of the input. The engine doesn't crash. It just runs, and runs.

Within seconds, CPU on every machine handling HTTP and HTTPS hit 100%.

Two things made it worse:

1. **Global, instant deployment.** No canary, no staged rollout.
2. **A missing guard.** A protection that would have limited excessive CPU use by a regex had been removed by mistake during a refactor weeks earlier.

Engineers stopped it with a global kill switch for the WAF managed rules, then reverted the rule.

## The root cause

A regex engine **without guaranteed run time**, processing **untrusted input**, deployed with **no staged rollout**. Change any one of those three and the damage is limited.

## What they changed

Cloudflare's postmortem listed changes including moving to a regex engine with run-time guarantees (such as RE2 or Rust's regex crate, which don't backtrack), restoring CPU protection, staged rollouts for rule changes, and better access to kill switches.

## The lesson for you

- **Go's `regexp` package is based on RE2** and runs in time linear in the input. That's a deliberate design decision, and now you know what it protects you from. Backtracking regex libraries for Go exist (for features like lookbehind); using one opts you back into this risk.
- **Configuration is code.** A rule, a flag, a rate-limit table: if it changes behaviour on every machine, it deserves the same rollout as a binary.
- **Kill switches are part of the design.** Your P02 limiter's shadow mode is the same idea.

## Ask yourself

1. Your P02 rate-limit rules are configuration. What's your rollout plan if a bad rule blocks everyone?
2. What stops one CPU-heavy request from starving a Go service? (A context timeout doesn't stop code that never checks it.)
3. Security teams want instant global deploys. How would you give them speed with safety?

## Build it, break it

In [P02](../../problems/p02-rate-limiter.md), write a deliberately wrong rule and roll it out in shadow mode first, watching the metrics before enforcing.

*Source: Cloudflare blog, "Details of the Cloudflare outage on July 2, 2019".*
