---
id: i15-slack-autoscaling-spiral
title: The first Monday of 2021, when Slack's network couldn't keep up
track: stories
kind: incident
year: 2021
company: Slack
tags: autoscaling, networking, capacity, observability
builds: p05, p06
summary: Return-from-holiday traffic hit network gateways that couldn't scale fast enough, and the autoscaler's response made the situation harder to recover from.
---
# The first Monday of 2021, when Slack's network couldn't keep up

**January 4, 2021.** It was the first working day of the year for much of the world, and Slack went down for hours. Slack's postmortem is a great study in how autoscaling, observability and networking interact when traffic spikes.

## The setting

Slack ran on AWS, with its services in multiple VPCs connected through **AWS Transit Gateways**. After a quiet holiday period, client caches were cold, so the first morning back produced an unusual surge of traffic.

## What happened

1. As traffic rose, the Transit Gateways didn't scale fast enough, and **packets were dropped** between Slack's VPCs.
2. Requests between Slack's services got slow. The web tier's servers spent time waiting on the network.
3. Slack's **monitoring and dashboards** were also affected by the network problem, making it harder to see what was happening.
4. Autoscaling reacted to the changed load patterns. Slack's post describes that it removed some instances and then tried to add a large number (around 1,200 servers) at once.
5. Provisioning that many servers at once overwhelmed Slack's own **provisioning service**, which ran into operating-system and cloud limits. Many new instances never became healthy.
6. AWS engineers manually increased Transit Gateway capacity, and Slack gradually recovered.

## The root cause

A network component that **couldn't scale at the rate of the spike**, combined with **autoscaling rules that measured symptoms** (utilisation) rather than causes, and **tooling that had never been tested** at the scale of an emergency scale-up.

## What they changed

Slack described working with AWS on Transit Gateway scaling, revisiting autoscaling configuration, and load testing their provisioning service at much larger scale.

## The lesson for you

- **Autoscaling is a feedback loop, and feedback loops can oscillate.** CPU drops when servers wait on a slow network; a CPU-based scaler then removes capacity at the worst moment.
- **Test your emergency paths at emergency scale.** "Add 1,200 servers" was a path nobody had exercised.
- **Know your known-spike days.** Monday mornings after holidays, festival sales, results days. Pre-scale rather than react.
- **Watch saturation, not just utilisation.** Queue depth, pool wait time and consumer lag tell you about waiting; CPU doesn't.

## Ask yourself

1. In P05, what would make your workers look idle while users wait? Which metric would catch it?
2. If you had to triple your consumer count in five minutes, what would break first?
3. What's the spike day for the product you work on?

*Source: Slack Engineering, "Slack's Outage on January 4th 2021" (2021).*
