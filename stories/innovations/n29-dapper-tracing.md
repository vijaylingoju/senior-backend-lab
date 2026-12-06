---
id: n29-dapper-tracing
title: Dapper: following one request through thousands of machines
track: stories
kind: innovation
year: 2010
company: Google, then Twitter, Uber and the OpenTelemetry project
tags: observability, distributed tracing, sampling
builds: t21, p06
summary: When one search request touched thousands of servers, logs couldn't explain why it was slow. Google's answer became Zipkin, Jaeger and OpenTelemetry.
---
# Dapper: following one request through thousands of machines

## The problem

A single Google web search fans out to many services and thousands of machines. When one request is slow, which of those calls was slow? Logs on each machine don't connect to each other, and asking every team to add custom instrumentation was never going to happen consistently.

## The idea

Google's 2010 technical report on **Dapper** (Benjamin Sigelman and colleagues) described its internal tracing system:

- A **trace** is the tree of work for one request, identified by a **trace ID** generated at the entry point.
- Each unit of work (a call to a service, a database query) is a **span** with its own ID, its **parent span's** ID, a name, and start and end times.
- IDs are **propagated** with every request, so each service can record spans that link into the same tree.
- **Instrumentation lives in shared libraries** (the RPC framework, threading and control-flow libraries), so application developers get tracing without changing their code.
- **Sampling**: tracing every request at Google's scale would be too expensive, so Dapper recorded only a small fraction of requests, which was still plenty for understanding latency.

## What came after

- **Zipkin** (Twitter, open-sourced in 2012) brought Dapper-style tracing to everyone.
- **Jaeger** (Uber, open-sourced in 2017) followed.
- Two competing standards for instrumentation, **OpenTracing** and Google's **OpenCensus**, merged in 2019 into **OpenTelemetry**, now the common standard for traces, metrics and logs.
- The **W3C Trace Context** standard defined the `traceparent` header, so different systems can propagate the same trace.

## Why it matters to you

Once requests cross Kafka ([P05](../../problems/p05-notification-platform.md), [P06](../../problems/p06-webhook-delivery.md)), metrics tell you **that** something is slow and logs tell you **what** happened in one place; traces tell you **where** the time went across the whole path. Two senior details to mention:

- **Propagation through queues**: trace context goes in Kafka record headers, so the consumer's span links to the producer's.
- **Tail sampling**: deciding to keep a trace **after** seeing it was slow or failed, which needs a collector that sees whole traces rather than the first service deciding blindly.

## Build the toy

[T21 Trace context propagation](../../toys/t21-trace-propagation.md): propagate `traceparent` by hand across HTTP and Kafka, build a tiny collector, then switch to OpenTelemetry and Jaeger.

## Ask yourself

1. Why must instrumentation live in shared libraries to be adopted widely?
2. How does a consumer of a Kafka message continue the producer's trace?
3. Why can't head-based sampling (deciding at the first service) guarantee you keep all error traces?

*Source: Sigelman et al., "Dapper, a Large-Scale Distributed Systems Tracing Infrastructure" (Google Technical Report, 2010).*
