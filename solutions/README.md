---
id: solutions
title: Solutions layout
track: guides
order: 10
summary: Where your code goes, how each solution folder is laid out, and what a reviewer (or interviewer) should find in it.
---
# Solutions layout

Your code lives here, one **Go module per problem**, so each solution builds, tests and runs on its own, and each folder can be linked from your resume.

```text
solutions/
  go.work                      # optional: go work init ./p01-url-shortener ./p02-rate-limiter ...
  p01-url-shortener/
    go.mod                     # module github.com/<you>/senior-backend-lab/solutions/p01-url-shortener
    cmd/server/main.go         # wiring only: config, pools, routes, shutdown
    internal/                  # domain, store, cache, http handlers
    migrations/                # goose SQL migrations
    k6/                        # load-test scripts copied from lab-kit/k6 and adapted
    dashboards/                # the Grafana dashboard JSON you ended with
    docs/
      design.md                # one-page design doc (template in guides/artifacts.md)
      adr/0001-*.md            # decisions, one per file
      postmortem-*.md          # one per failure drill that surprised you
    README.md                  # what, how to run, results table, conclusions
  lld/
    lld1-lru-ttl-cache/        # LLD drills: one module each, tests first
  toys/
    t05-mini-kafka/            # toy builds
  ai/
    ai1-llm-gateway/
```

## What every solution README must have

1. **One paragraph**: what it does and the one decision you're proudest of.
2. **How to run**: `docker compose up -d` in `lab-kit/`, then the exact commands.
3. **Results table** from the plateau of an open-model k6 run: offered rate, completed rate, p50, p95, p99, error rate, what saturated first.
4. **Failure drills**: one line each, what you expected, what happened, what you changed.
5. **Links** to the design doc, ADRs and postmortems.

That README is what an interviewer reads in the two minutes before your call. Write it for them.

## Shared code: keep it small

It's tempting to build a shared `pkg/` early. Don't. Copy the skeleton (config, logging, metrics middleware, graceful shutdown) from the previous problem and improve it. By P04 you'll know what's truly common, and you can extract a small `solutions/kit` module then, with a short ADR explaining why.

## Rules that keep the repo honest

- **Never commit secrets.** API keys go in `.env` (ignored by git); commit a `.env.example` with placeholder values.
- **Tests run against real dependencies** using the lab kit or `testcontainers-go`. Mocks only for things you don't own and can't run (an LLM provider, a card network).
- **Every performance claim has a k6 run behind it**, with the script committed.
- **Tick milestones** in [PROGRESS.md](../PROGRESS.md) and on the site as you go.
