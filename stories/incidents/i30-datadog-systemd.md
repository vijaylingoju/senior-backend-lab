---
id: i30-datadog-systemd
title: Datadog: a security update restarted networking everywhere at once
track: stories
kind: incident
year: 2023
company: Datadog
tags: fleet management, automatic updates, kubernetes networking, correlated failures
builds: t18
summary: An automatic OS update restarted a networking daemon that wiped routes the container network depended on, on tens of thousands of machines in the same hour.
---
# Datadog: a security update restarted networking everywhere at once

**March 8, 2023.** Datadog, the monitoring company, had a major outage across multiple regions and cloud providers. Customers lost visibility into their own systems for many hours. Datadog later estimated the revenue impact at about $5 million.

## The setting

Datadog ran large Kubernetes fleets using **Cilium**, an eBPF-based container network, which installs its own network routes on each machine. The machines ran Ubuntu with **automatic security updates** enabled, scheduled for the same time window on every machine.

## What happened

1. A security update for **systemd** was published, and on March 8 the automatic update ran across Datadog's fleet within the same window.
2. Updating systemd **restarted `systemd-networkd`**, the networking daemon.
3. On restart, `systemd-networkd` **removed routes it didn't manage**, including the routes Cilium had installed.
4. Machines lost container networking. Because the update ran at nearly the same time everywhere, **tens of thousands of nodes** in several regions failed together.
5. Recovery was long: Kubernetes control planes had to be brought back, and huge numbers of nodes had to be repaired or replaced at once, hitting cloud provider limits along the way.

## The root cause

A **correlated failure**: the same change, applied at the same time, to every machine, with a side effect nobody had observed because it only appeared on restart of a daemon in combination with Cilium's routes. Datadog's redundancy across regions and providers didn't help, because every region shared the same update schedule.

## What they changed

Datadog disabled automatic updates in favour of controlled rollouts, configured `systemd-networkd` not to remove routes it doesn't own, and worked on faster recovery at large scale.

## The lesson for you

- **Redundancy only helps against independent failures.** Multiple regions with the same config, same update schedule and same deploy pipeline fail together.
- **Every change to a fleet is a deploy**, including OS updates, base images and certificates. Stage them like code.
- **Recovery at scale is its own capacity problem.** Replacing 10 nodes is routine; replacing 10,000 at once hits quotas and rate limits.

## Ask yourself

1. What in your infrastructure changes on every machine at the same time? (Cron jobs, certificate renewals, base image updates.)
2. Your three Redis replicas are in three zones. Name a failure that hits all three.
3. In [T18](../../toys/t18-k8s-controller.md), how should a controller behave when 90% of pods fail at once? Recreate them all immediately?

*Source: Datadog, "2023-03-08 Incident: A deep dive into our incident response" and related engineering posts (2023).*
