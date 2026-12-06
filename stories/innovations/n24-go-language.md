---
id: n24-go-language
title: Go: designed while waiting for a C++ build
track: stories
kind: innovation
year: 2009
company: Google
tags: go, language design, concurrency, csp
builds: t04, p07
summary: Three engineers at Google designed a language for large teams and networked servers. Its choices, including what it left out, explain how you write Go today.
---
# Go: designed while waiting for a C++ build

## The problem

Google in 2007 was full of large C++ codebases. Builds of big binaries took a long time; Rob Pike later described a build taking about 45 minutes as part of the motivation. Dependencies were tangled, the language was large and complex, and writing concurrent network servers safely was hard. Java and Python each solved some problems but not others.

## The idea

In **September 2007**, **Robert Griesemer, Rob Pike and Ken Thompson** (Thompson co-created Unix and C) started sketching a new language. Russ Cox and Ian Lance Taylor joined soon after. Go was announced as open source on **November 10, 2009**, and **Go 1.0**, with its compatibility promise, shipped in **March 2012**.

Pike's 2012 talk "Go at Google: Language Design in the Service of Software Engineering" explains the decisions as answers to large-scale engineering problems, not language theory:

- **Fast compilation**: a dependency model where unused imports are errors, and the compiler reads each dependency once.
- **Simplicity**: a small language a large team can read uniformly; `gofmt` ends formatting debates.
- **Composition over inheritance**: interfaces satisfied implicitly, structs embedded. (See [Go for LLD](../../guides/go-for-lld.md): this is why you don't need Java.)
- **Errors as values**, handled explicitly where they happen.
- **Concurrency built in**: **goroutines** and **channels**, based on Tony Hoare's **Communicating Sequential Processes** (1978). The Go proverb: "Don't communicate by sharing memory; share memory by communicating."

## What came after

Go became the language of cloud infrastructure: **Docker**, **Kubernetes**, **etcd**, **Prometheus**, **Terraform** and **Consul** are all written in it. Later releases filled in long-requested features carefully: **modules** (1.11 onward), **generics** (1.18, 2022), and the **loop-variable** fix (1.22, 2024), which gave each iteration its own variable and removed a classic goroutine bug where closures captured a shared loop variable.

## Why it matters to you

Knowing why Go is the way it is makes you better at defending it:

- In LLD rounds: interfaces, embedding and explicit errors **are** the design patterns, done Go's way.
- In design rounds: goroutines make per-connection designs ([P11](../../problems/p11-chat-presence.md)) natural, but you still own lifetimes, leaks and backpressure.
- In code review: Go's culture prefers obvious code to clever code, which is a senior value in any language.

## Build the toy

[T04 MapReduce on goroutines](../../toys/t04-mapreduce.md) is a CSP-style pipeline of goroutines and channels with failure handling. [P07](../../problems/p07-job-queue.md) is where you profile and leak-test Go for real.

## Ask yourself

1. Why did Go choose implicit interface satisfaction?
2. What bug did the Go 1.22 loop-variable change remove? Write a 5-line example of it.
3. When would you use a mutex rather than a channel?

*Sources: Rob Pike, "Go at Google: Language Design in the Service of Software Engineering" (2012); the Go project's FAQ and release notes.*
