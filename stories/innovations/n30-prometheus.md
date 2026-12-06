---
id: n30-prometheus
title: Prometheus: two ex-Googlers rebuild Borgmon at SoundCloud
track: stories
kind: innovation
year: 2012
company: SoundCloud, then the CNCF
tags: monitoring, metrics, time series, observability
builds: p01, p02
summary: Former Google engineers missed Google's internal monitoring, so they built an open one around pulling metrics and labelling them. It became the second project in the Cloud Native Computing Foundation.
---
# Prometheus: two ex-Googlers rebuild Borgmon at SoundCloud

## The problem

In 2012, **SoundCloud** was moving to many services running on a cluster scheduler. Instances came and went constantly. The monitoring tools they had were built for fixed lists of servers and didn't fit. Two engineers who had come from Google, **Matt T. Proud and Julius Volz**, missed **Borgmon**, Google's internal monitoring system for Borg ([n10](n10-borg-to-kubernetes.md)).

## The idea

They started **Prometheus** at SoundCloud in 2012 and announced it publicly in early 2015. Its design:

- **Pull, not push**: the server **scrapes** each target's `/metrics` HTTP endpoint on an interval. Missing a scrape is itself a signal (`up == 0`), and service discovery tells Prometheus what to scrape as instances come and go.
- **A multi-dimensional data model**: every series is a metric name plus **labels**, like `http_requests_total{route="/r/{code}", code="200"}`. You slice and aggregate by labels in queries.
- **PromQL**: a query language built for time series: rates, sums by label, quantiles from histograms.
- **A local time-series database**, later rewritten with compression ideas from Facebook's **Gorilla** paper (2015).
- **Alerting rules** in Prometheus, with a separate **Alertmanager** for routing and silencing.

In 2016, Prometheus became the second project to join the **Cloud Native Computing Foundation**, after Kubernetes. **Grafana**, an open-source dashboard tool started by Torkel Ödegaard in 2014, became the usual way to visualise it.

## The sharp edges

- **Cardinality.** Every unique combination of label values is a separate series. Putting a user ID or raw URL in a label creates millions of series and can bring Prometheus down. Use route **templates**, never raw paths (see the [observability guide](../../guides/observability.md)).
- **Histograms versus averages.** Percentiles come from histogram buckets, so choose buckets around your SLO.
- **Pull at scale** needs federation or remote storage for long retention and many targets.

## Why it matters to you

The [lab kit](../../lab-kit/README.md) uses Prometheus and Grafana for every problem, and the [observability guide](../../guides/observability.md) explains how to use them properly. When you can say "I instrumented RED metrics, labelled by route template, and read p99 from histograms during an open-model load test", you're speaking the language of people who run production systems.

## Ask yourself

1. Why does a pull model make "the service is down" easy to detect?
2. Why is labelling by user ID a bad idea?
3. Why can't you average p99 values across instances?

*Sources: SoundCloud's announcement of Prometheus (2015); the Prometheus project documentation and history; Pelkonen et al., "Gorilla: A Fast, Scalable, In-Memory Time Series Database" (VLDB 2015).*
