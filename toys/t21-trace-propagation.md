---
id: t21-trace-propagation
title: T21 · Trace context propagation
track: toys
sessions: 1
stories: n29
summary: Carry a trace across an HTTP call and a Kafka message by hand, then with OpenTelemetry, and see one request as one trace.
---
# T21 · Trace context propagation

## Build
1. By hand: generate a trace ID and span IDs, pass them in a `traceparent` header (W3C format: version, trace ID, parent span ID, flags) over HTTP and in Kafka record headers, log spans as JSON lines with start and end times.
2. A tiny collector that reads the JSON lines and prints the tree with durations.
3. Then replace it with OpenTelemetry's Go SDK exporting to Jaeger from the lab kit.

## Prove it
One request crossing service A (HTTP) to service B to Kafka to consumer C shows as one tree in both your collector and Jaeger.

## Stretch
Sample 1% of traces but always keep traces with errors (tail sampling). Why can't the first service decide that on its own?
