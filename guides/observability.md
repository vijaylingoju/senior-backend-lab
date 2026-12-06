---
id: observability
title: Observability lab, and is Grafana worth it?
track: guides
order: 5
summary: Why a one-time Prometheus and Grafana setup pays off even for small projects, what to measure, and how to run load tests that tell the truth.
---
# Observability lab, and is Grafana worth it?

**Yes, for small projects too, if you set it up once and reuse it.** The [lab kit](../lab-kit/README.md) gives you Postgres, Redis, Kafka, Prometheus, Grafana and k6 in one `docker compose up`. After the first session, wiring a new problem in is about 15 minutes: expose `/metrics` and import the starter dashboard.

What it buys you in interviews is evidence: "At 3,000 requests a second the p99 jumped from 8 ms to 140 ms. Pool wait time went from zero to 60 ms, so I knew the bottleneck was connection acquisition, not the query." That one sentence is worth more than any diagram.

What is **not** worth it for this lab: Loki, Tempo, alert routing, multi-cluster setups. Add tracing (OpenTelemetry to Jaeger) once you reach Level 2, where requests cross Kafka and you actually need it.

A note on your resume: once you have built this, measured with it and can defend it three questions deep, it is honest to list. Until then, leave it off.

## What to measure

**RED for every service** (requests):
- **Rate**: requests per second, by route and status class.
- **Errors**: 5xx rate, and business errors separately (insufficient balance is not an outage).
- **Duration**: a histogram, so you can read p50, p95, p99.

**USE for every resource** (things requests wait on):
- **Utilisation**: pool connections in use, CPU, Redis memory.
- **Saturation**: pool wait count and wait duration, queue depth, consumer lag.
- **Errors**: connection failures, timeouts.

**Domain metrics**: cache hit ratio, outbox lag, webhook delivery attempts, rate-limit rejections. These are what make a dashboard yours.

## Instrumenting a Go service

```go
var reqDur = prometheus.NewHistogramVec(prometheus.HistogramOpts{
    Name:    "http_request_duration_seconds",
    Help:    "HTTP request latency",
    Buckets: []float64{.001, .0025, .005, .01, .025, .05, .1, .25, .5, 1, 2.5},
}, []string{"route", "method", "code"})
```

- Label by **route template** (`/r/{code}`), never by the raw path, or you create one time series per short code and melt Prometheus. That is called a cardinality explosion.
- Export pool stats: `pgxpool.Pool.Stat()` gives `AcquiredConns`, `IdleConns`, `EmptyAcquireCount` (waits) and `AcquireDuration`. Export them as gauges and counters on a 5-second ticker or a custom collector.
- Go runtime metrics come free with the default registry: goroutines, GC pauses, heap.

## Reading percentiles

- **p50** is the typical user. **p99** is one request in a hundred, but a page that makes 20 backend calls hits a p99 on most loads.
- Averages hide everything. Never report an average latency.
- Histogram percentiles in Prometheus are estimates within bucket bounds; choose buckets around your SLO (if the target is 50 ms, have buckets at 25, 50 and 100 ms).
- PromQL: `histogram_quantile(0.99, sum by (le, route) (rate(http_request_duration_seconds_bucket[1m])))`.

## Load tests that tell the truth

**Use an open model.** k6's `constant-arrival-rate` executor sends N requests per second no matter how slow the server is, like real users do. The default closed model (a fixed number of virtual users looping) slows down when your server slows down, so it hides the problem. This trap is called **coordinated omission**, and knowing it is a senior-level signal.

```js
export const options = {
  scenarios: {
    redirects: {
      executor: 'constant-arrival-rate',
      rate: 2000, timeUnit: '1s', duration: '2m',
      preAllocatedVUs: 200, maxVUs: 1000,
    },
  },
  thresholds: { http_req_duration: ['p(99)<50'], http_req_failed: ['rate<0.001'] },
};
```

**Find the knee.** Step the rate up (500, 1,000, 2,000, 4,000, 8,000) and plot p99 against throughput. Latency stays flat, then bends sharply. The bend is your capacity; run production at well below it.

**Change one thing at a time** and keep a results table in the problem's README:

| Run | Change | Rate | p50 | p99 | Errors | Pool wait | Note |
|---|---|---|---|---|---|---|---|
| 1 | baseline, pool 10 | 2,000/s | 3 ms | 18 ms | 0 | 0 | |
| 2 | pool 10 | 4,000/s | 9 ms | 210 ms | 0.2% | 80 ms | knee: pool saturated |
| 3 | pool 40 | 4,000/s | 4 ms | 35 ms | 0 | 2 ms | |
| 4 | pool 200 | 4,000/s | 6 ms | 60 ms | 0 | 0 | worse: DB contention |

The numbers above are illustrative. Yours will differ; that is the point of running it.

## The dashboard you open first

Top row: request rate, error rate, p99 by route. Second row: pool in-use and wait, Redis hit ratio, goroutines. Third row: domain metrics for the problem. If you can't tell within 30 seconds of opening it whether the service is healthy, redesign the dashboard.

## Failure injection

Use **Toxiproxy** (in the lab kit) between your service and Postgres or Redis to add latency, drop connections or cut bandwidth, without changing code. Slow dependencies cause more outages than dead ones, because they hold connections, goroutines and memory while they wait. Every problem has failure drills built on this.
