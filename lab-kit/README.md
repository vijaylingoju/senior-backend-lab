---
id: lab-kit
title: Lab kit
track: guides
order: 9
summary: One docker compose stack for every problem: Postgres with pgvector, Redis, Kafka, Prometheus, Grafana with a starter dashboard, Jaeger, Toxiproxy and k6.
---
# Lab kit

Set this up once in your first session. After that, every problem starts with `docker compose up -d` and wiring a new service in takes about 15 minutes.

## What's in it

| Service | Port | What it's for |
|---|---|---|
| Postgres 16 + pgvector | 5432 (direct), 15432 (via Toxiproxy) | Main database; `pg_stat_statements` on; slow queries over 200 ms logged |
| Redis 7 | 6379 (direct), 16379 (via Toxiproxy) | Cache, locks, rate limits, streams |
| Kafka 3.8 (KRaft, one broker) | 9092 | Events. Auto-create is **off**: create topics with a partition count you chose |
| Prometheus | 9090 | Scrapes your service at `host.docker.internal:8080` to `:8082`, plus the exporters; receives k6 results |
| Grafana | 3000 | No login. Dashboard **Lab → Lab: service overview** is provisioned |
| Jaeger | 16686 (UI), 4317/4318 (OTLP) | Traces from OpenTelemetry |
| Toxiproxy | 8474 (API) | Adds latency, drops and cuts between your service and Postgres or Redis |
| postgres-exporter, redis-exporter | internal | Database and cache metrics for the dashboard |
| k6 (profile `load`) | none | Open-model load tests, results pushed to Prometheus |

Kafka is not behind Toxiproxy, because its advertised listeners make proxying awkward. For Kafka failure drills, stop the broker (`docker compose stop kafka`) or pause it (`docker compose pause kafka`).

## Start

```powershell
cd lab-kit
docker compose up -d
docker compose ps
```

Open Grafana at http://localhost:3000, Prometheus at http://localhost:9090/targets and Jaeger at http://localhost:16686.

Connection strings for your service:

```text
DATABASE_URL=postgres://lab:lab@localhost:5432/lab?sslmode=disable
DATABASE_URL_TOXIC=postgres://lab:lab@localhost:15432/lab?sslmode=disable
REDIS_ADDR=localhost:6379
REDIS_ADDR_TOXIC=localhost:16379
KAFKA_BROKERS=localhost:9092
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

Use the `_TOXIC` addresses whenever you plan to run a failure drill. Reset everything with `docker compose down -v` (this deletes the data volumes).

## Wire your Go service into the dashboard

The dashboard expects these metric names. Use the same ones in every problem, so the dashboard works everywhere without edits.

| Metric | Type | Labels |
|---|---|---|
| `http_request_duration_seconds` | histogram | `route` (the template like `/r/{code}`, never the raw path), `method`, `code` |
| `http_requests_in_flight` | gauge | none |
| `db_pool_acquired_conns`, `db_pool_idle_conns`, `db_pool_max_conns` | gauge | none |
| `db_pool_empty_acquire_total` | counter | none |

Go runtime metrics (`go_goroutines`, `go_gc_duration_seconds`, memory) come free with the default Prometheus registry.

A middleware sketch with `github.com/prometheus/client_golang` and Go 1.22 routing:

```go
var (
	reqDur = promauto.NewHistogramVec(prometheus.HistogramOpts{
		Name:    "http_request_duration_seconds",
		Help:    "HTTP request latency.",
		Buckets: []float64{.001, .0025, .005, .01, .025, .05, .1, .25, .5, 1, 2.5},
	}, []string{"route", "method", "code"})
	inFlight = promauto.NewGauge(prometheus.GaugeOpts{
		Name: "http_requests_in_flight", Help: "Requests being served."})
)

func metrics(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		inFlight.Inc()
		defer inFlight.Dec()
		rec := &statusRecorder{ResponseWriter: w, code: 200}
		start := time.Now()
		next.ServeHTTP(rec, r)
		route := r.Pattern // set by http.ServeMux in Go 1.23+: "GET /r/{code}"
		if route == "" {
			route = "unmatched"
		}
		reqDur.WithLabelValues(route, r.Method, strconv.Itoa(rec.code)).
			Observe(time.Since(start).Seconds())
	})
}
```

Choose histogram buckets around your SLO: if the target is p99 under 50 ms, have buckets at 25, 50 and 100 ms so the answer isn't hidden inside one wide bucket. For pgx pool metrics, read `pool.Stat()` every few seconds (or in a custom collector) and set the gauges; `EmptyAcquireCount()` feeds the counter.

## Load test the right way

```powershell
docker compose --profile load run --rm k6 run /scripts/redirects.js
docker compose --profile load run --rm -e RATE=2000 k6 run /scripts/redirects.js
```

[`k6/redirects.js`](k6/redirects.js) uses the **open model** (`ramping-arrival-rate`): requests arrive at a set rate whether or not your server keeps up. That's how real traffic behaves. A closed model (a fixed number of virtual users in a loop) slows down when your server slows down, so it under-reports latency. This is called **coordinated omission**, and knowing it is a senior signal.

Read results on the plateau, not the ramp. Write them in a table in your solution README: rate offered, rate completed, p50, p95, p99, error rate, and what saturated first (CPU, pool, Redis, Postgres). Copy the script for each problem and change the endpoint and mix.

## Break things with Toxiproxy

Toxiproxy has an HTTP API. From PowerShell:

```powershell
# Add 200 ms latency (plus up to 50 ms jitter) to every Postgres response
curl.exe -s -X POST http://localhost:8474/proxies/postgres/toxics -H "Content-Type: application/json" -d '{\"name\":\"slow\",\"type\":\"latency\",\"stream\":\"downstream\",\"attributes\":{\"latency\":200,\"jitter\":50}}'

# Remove it
curl.exe -s -X DELETE http://localhost:8474/proxies/postgres/toxics/slow

# Cut Redis completely, then bring it back
curl.exe -s -X POST http://localhost:8474/proxies/redis -H "Content-Type: application/json" -d '{\"enabled\":false}'
curl.exe -s -X POST http://localhost:8474/proxies/redis -H "Content-Type: application/json" -d '{\"enabled\":true}'
```

Other useful toxics: `timeout` (stop all data and close after a delay), `bandwidth` (slow link), `reset_peer` (connection reset), `limit_data`. In Go tests, use the `github.com/Shopify/toxiproxy/v2/client` package to add and remove toxics from code.

## Is Grafana worth it for small projects?

Yes, because you set it up once here and reuse it for every problem. The [observability guide](../guides/observability.md) explains what to measure and how to read it. The payoff is in interviews: "p99 went from 8 ms to 900 ms when the pool saturated at 20 connections; I found it on the pool-wait panel" is a sentence only someone who has measured can say.

## Tracing

Point the OpenTelemetry Go SDK at `http://localhost:4318` (OTLP HTTP) and open Jaeger at http://localhost:16686. [T21](../toys/t21-trace-propagation.md) walks through propagating trace context across HTTP and Kafka.

## Troubleshooting

- **Prometheus target `app` is down**: your service isn't running, or isn't listening on 8080 to 8082, or Docker can't reach the host. On Docker Desktop for Windows, `host.docker.internal` works out of the box.
- **Kafka client can't connect**: from the host use `localhost:9092`; from another container use `kafka:29092`.
- **Port already in use**: something local (a Postgres install, for example) holds the port. Stop it or change the left-hand port in `docker-compose.yml`.
- **Everything is slow on Windows**: give Docker Desktop at least 4 CPUs and 6 GB of memory, and keep load tests short.
