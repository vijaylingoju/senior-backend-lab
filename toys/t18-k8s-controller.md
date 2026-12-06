---
id: t18-k8s-controller
title: T18 · A Kubernetes-style controller
track: toys
sessions: 1
stories: n10, i29
summary: Desired state, observed state and a reconcile loop that is level-triggered and idempotent. No cluster required.
---
# T18 · A Kubernetes-style controller

## Build
1. A fake API server in memory with resources `Deployment{replicas}` and `Pod`, a watch channel of change events, and resource versions for optimistic concurrency.
2. A controller with a work queue (deduplicated keys, rate-limited retries) that reconciles: count pods for a deployment, create or delete to match.
3. Chaos: randomly delete pods, drop watch events, and make create calls fail 20% of the time.

## Prove it
- Despite chaos, the system converges to the desired replica count every time.
- Explain why reconcile reads the **current state** instead of acting on the event's content (level-triggered versus edge-triggered).

## Stretch
Add a label selector and break it the way Reddit's upgrade broke a renamed label in [i29](../stories/incidents/i29-reddit-pi-day.md).
