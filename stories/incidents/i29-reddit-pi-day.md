---
id: i29-reddit-pi-day
title: Reddit's Pi Day outage and the renamed Kubernetes label
track: stories
kind: incident
year: 2023
company: Reddit
tags: kubernetes, upgrades, networking, labels
builds: t18
summary: A Kubernetes upgrade removed a deprecated node label. The networking configuration still selected nodes by that label, and Reddit was down for 314 minutes.
---
# Reddit's Pi Day outage and the renamed Kubernetes label

**March 14, 2023 (Pi Day).** Reddit was down for 314 minutes, a number they noted with some irony. Their postmortem, "You Broke Reddit: The Pi-Day Outage", is one of the best-written incident reports out there.

## The setting

Reddit ran on Kubernetes clusters using **Calico** for networking. Calico uses BGP to share routes between nodes, and in larger clusters it uses **route reflectors**, special nodes that relay routes so every node doesn't have to talk to every other. Calico's configuration decided which nodes act as route reflectors with a **node selector**, matching nodes by label.

## What happened

1. Reddit upgraded a critical cluster from Kubernetes 1.23 to **1.24**.
2. Kubernetes 1.24 **removed** a long-deprecated node label, `node-role.kubernetes.io/master`, in favour of `node-role.kubernetes.io/control-plane`.
3. Reddit's Calico configuration used the **old label** to select route reflector nodes.
4. After the upgrade, the selector matched **no nodes**. No route reflectors meant routes stopped propagating, and networking inside the cluster broke. Most of Reddit's traffic depended on that cluster.
5. Rolling back a Kubernetes control-plane upgrade isn't a simple "undo". The team restored the cluster from a backup, a procedure they had documented but not practised often, under pressure.

## The root cause

**An implicit dependency on a name** that changed in an upgrade. The deprecation had been announced well in advance, but nothing connected that announcement to the Calico configuration that used the label.

## The lesson for you

- **Selectors fail silently.** A label selector that matches nothing isn't an error; it's an empty set. Assert that critical selectors match the expected number of things.
- **Read deprecation notes against your config**, not just your code. Search your repos for every deprecated name before upgrading.
- **Practise restores.** Reddit had a procedure; it was slow because it was rarely exercised. Same lesson as [GitLab](i09-gitlab-database-deletion.md).
- **Upgrades are migrations.** Canary clusters, one at a time, with a tested rollback.

## Ask yourself

1. In [T18](../../toys/t18-k8s-controller.md), what does your controller do if its label selector suddenly matches zero pods? Is that the same as "scale to zero"?
2. Which of your Kubernetes manifests depend on labels set by something else?
3. How would you test a cluster upgrade before doing it to production?

*Source: Reddit Engineering, "You Broke Reddit: The Pi-Day Outage" (2023).*
