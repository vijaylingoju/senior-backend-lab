---
id: i06-cloudflare-feature-file-panic
title: A doubled config file and one unwrap()
track: stories
kind: incident
year: 2025
company: Cloudflare
tags: config validation, rust, panics, database permissions
builds: p02, p05
summary: A database permission change duplicated rows in a query, a generated config file doubled, and a hard limit plus an unwrap() turned it into a global outage.
---
# A doubled config file and one unwrap()

**November 18, 2025.** For about three hours, a large share of requests through Cloudflare failed with 5xx errors, taking many well-known sites and apps with them. At first it looked like a huge attack, because the failures came and went every few minutes. The real cause was a database query that started returning duplicate rows.

## The setting

Cloudflare's Bot Management scores each request with a machine-learning model that reads a **feature file**, a list of the features it uses. The file is regenerated every few minutes by a query against a ClickHouse cluster and pushed to every machine, so the model adapts quickly to new bot behaviour.

The proxy code that loads the file preallocates memory for features, with a hard limit of 200. Normal usage was around 60.

## What happened

1. Engineers rolled out a change to ClickHouse **permissions** that made access to underlying tables explicit, as part of improving the security of distributed queries.
2. The query building the feature file read column metadata from `system.columns`, filtering by table name but **not by database name**. After the change, it could see the same table in a second, underlying database, so it returned each column **twice**.
3. The feature file more than doubled, past the 200-feature limit.
4. In the proxy, loading features past the limit returned an error, and the caller handled it with Rust's `.unwrap()`, which **panics** on an error. Machines that loaded the file failed to serve traffic.
5. The permission change was rolling out gradually across the ClickHouse cluster, so each five-minute regeneration ran on an updated node (bad file) or an old one (good file). The network flapped between broken and healthy, which is why it looked like an attack.

Recovery: stop generating and distributing the bad file, push a known-good one, restart the proxies.

## The root cause

Several small things lined up:

- A query that relied on an **implicit assumption** (only one database is visible) that a permission change broke.
- A generated file treated as trusted, with **no validation** before global distribution.
- A **hard limit** whose overflow path was "crash" rather than "keep the last good file and alert".

## What they changed

Cloudflare described hardening how it ingests internally generated configuration (treating it like user input), adding more global kill switches for features, preventing error reporting from overwhelming resources, and reviewing failure modes across core proxy modules.

## The lesson for you

- **Internal config is untrusted input.** Validate generated files before shipping: size, count, schema, and a diff against the last good version. Refuse to publish if it changed by more than a threshold.
- **Fail to the last known good**, not to a crash. In Go: when a hot-reloaded config fails validation, log loudly, keep the old one, and expose a metric.
- **`unwrap()` in Rust is Go's `if err != nil { panic(err) }`.** Both say "this can't happen". Be sure it can't.
- **Filter on everything that identifies the thing**, not just the part you assume is unique.

## Ask yourself

1. In P05, templates and preferences come from a store. What happens if a template is suddenly 10 times larger?
2. Flapping failures look like attacks. What on your dashboard would tell you it's a deploy or a data change instead?
3. Which of your services would crash on a bad config instead of keeping the previous one?

## Build it, break it

Give your [P02](../../problems/p02-rate-limiter.md) limiter hot-reloadable rules with validation and last-known-good fallback, then feed it a broken file during a load test.

*Source: Cloudflare blog postmortem of the November 18, 2025 outage.*
