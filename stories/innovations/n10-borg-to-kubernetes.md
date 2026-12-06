---
id: n10-borg-to-kubernetes
title: From Borg to Kubernetes: a decade of Google's cluster lessons, open-sourced
track: stories
kind: innovation
year: 2014
company: Google
tags: kubernetes, orchestration, reconciliation, declarative APIs
builds: t18
summary: Google ran nearly everything on an internal cluster manager for a decade, then rebuilt its best ideas in the open. The core idea is a loop, not a script.
---
# From Borg to Kubernetes: a decade of Google's cluster lessons, open-sourced

## The problem

Running thousands of services on hundreds of thousands of machines by hand is impossible. Someone has to decide which machine runs what, restart things that die, roll out new versions and pack work tightly enough that machines aren't wasted.

## Borg

From the early 2000s, Google ran most of its workloads on **Borg**, an internal cluster manager. Engineers submitted **jobs** with resource requests; Borg placed tasks on machines, restarted failures and mixed latency-sensitive services with batch work on the same machines to use capacity well. Google described it publicly in a 2015 paper. A research successor, **Omega**, explored a different scheduler architecture.

## Kubernetes

In June 2014, Google announced **Kubernetes**, an open-source system started by Joe Beda, Brendan Burns and Craig McLuckie, with many engineers who had worked on Borg and Omega. Version 1.0 arrived in July 2015, and Google donated it to the newly formed **Cloud Native Computing Foundation**.

Kubernetes kept Borg's lessons and fixed some of its regrets:

- **Pods**: a group of containers scheduled together, sharing a network namespace, so helpers (sidecars) can run beside the main process.
- **An IP per pod**, instead of Borg's shared host ports that every application had to manage.
- **Labels and selectors** instead of rigid job structures, so a service, a deployment and a monitoring rule can each select the pods they care about.
- **A declarative API**: you state the **desired state** ("3 replicas of version 7"), not the steps.
- **Controllers**: independent loops that each watch some resources and **reconcile** actual state toward desired state, forever.

## The reconcile loop is the big idea

A script says "create 3 pods". If one fails halfway, the script is confused. A controller says "there should be 3; I see 2; create 1", and runs again whenever anything changes. It doesn't care **why** there are 2. That makes it robust to crashes, missed events and partial failures. It's called **level-triggered** (react to the current level) rather than **edge-triggered** (react to each change event).

You've written edge-triggered code (handle this webhook, process this message). Reconcile loops are the alternative that makes systems self-correcting, and they're the right shape for your outbox workers and recovery jobs too.

## Why it matters to you

- [P04](../../problems/p04-idempotent-payments-api.md)'s recovery worker is a reconcile loop: "top-ups in `charging` older than 30 s should be resolved".
- [Reddit's Pi Day outage](../incidents/i29-reddit-pi-day.md) is a labels-and-selectors story.

## Build the toy

[T18 Kubernetes-style controller](../../toys/t18-k8s-controller.md): a fake API, a work queue and a reconcile loop that converges despite dropped events and failing calls.

## Ask yourself

1. Why does a level-triggered controller survive a missed watch event?
2. What makes a reconcile function safe to run many times?
3. Which job in your work is a script that should be a reconcile loop?

*Sources: Verma et al., "Large-scale cluster management at Google with Borg" (EuroSys 2015); Burns et al., "Borg, Omega, and Kubernetes" (ACM Queue, 2016).*
