# Senior Backend Lab

**A Go-first lab for getting from SDE-1 to senior backend engineer.** Fourteen production-style problems you build, load-test and break on purpose, six timed LLD drills, an AI-systems track, twenty-one toy rebuilds of famous systems, and 75 stories: real outages told down to the line of code, and how the big ideas (MapReduce, Dynamo, Kafka, Raft, Spanner, Transformers, MCP and more) were invented.

**Read it as a website:** https://vijaylingoju.github.io/senior-backend-lab/ (search, filters, progress tracking, dark mode, works on a phone).

---

## Why this exists

Most interview prep stops at "draw boxes and say Kafka". Senior interviews at large product companies go further: *what breaks first, how do you know, what did you trade away, and how would you roll it out without downtime?* You can only answer those well if you have built, measured and broken real systems. This lab is a guided way to do that in 1 to 3 hours a day.

What makes it different from a list of problems:

- **Every problem is a running service, not a diagram.** You build it in Go against real Postgres, Redis and Kafka, then load-test it with an open-model k6 test and watch it in Grafana.
- **Failure drills.** Each problem has scripted ways to break it (slow Postgres via Toxiproxy, a dead Redis, a consumer killed mid-batch, a hot key) and asks what you expected versus what happened.
- **Senior artifacts.** You write ADRs, a one-page design doc, a postmortem and a results table for each problem. Those become your interview stories.
- **It builds on what you know.** Each problem opens with "Recall first" questions from earlier topics, and the order follows Redis → Kafka → testing → system design.
- **Stories with a build attached.** Every incident and invention story links to the problem or toy where you meet the same idea in your own code, and every problem links back to its stories.
- **LLD in Go, with a twist.** Machine-coding rounds are timed and include a mid-round requirement change, to test whether your design was actually extensible. No Java needed.

## Tracks

| Track | What | Start here |
|---|---|---|
| Guides | Roadmap, the SDE-1-to-senior gap, interview playbook, estimation numbers, Go for LLD, observability, trade-offs, artifact templates, AI coaching rules | [Roadmap](guides/roadmap.md) |
| Problems | 14 problems in 3 levels, 4 to 8 sessions each | [Problems](problems/README.md) |
| LLD drills | 6 timed machine-coding rounds in Go | [LLD drills](lld/README.md) |
| AI systems | LLM gateway, RAG with evals, agent with guardrails, MCP server | [AI track](ai/README.md) |
| Toy builds | 21 small rebuilds: Snowflake IDs, mini Kafka, LSM store, Raft election, TrueTime, mini Redis, paged KV cache... | [Toys](toys/README.md) |
| Stories | 37 incidents and 38 innovations, story-style | [Stories](stories/README.md) |
| Lab kit | One `docker compose up` for Postgres, Redis, Kafka, Prometheus, Grafana, Jaeger, Toxiproxy, k6 | [Lab kit](lab-kit/README.md) |

## The problems

| Level | Problems |
|---|---|
| **1 · Build it right** | [P01 URL shortener at 10k rps](problems/p01-url-shortener.md) · [P02 Distributed rate limiter and load shedder](problems/p02-rate-limiter.md) · [P03 Catalog cache under fire](problems/p03-catalog-cache.md) |
| **2 · Make it distributed** | [P04 Idempotent payments API](problems/p04-idempotent-payments-api.md) · [P05 Notification platform](problems/p05-notification-platform.md) · [P06 Webhook delivery](problems/p06-webhook-delivery.md) · [P07 Durable job queue, test-first](problems/p07-job-queue.md) · [P08 Exactly-once ad-click aggregator](problems/p08-ad-click-aggregator.md) |
| **3 · Own the system** | [P09 Payment transfer with a double-entry ledger](problems/p09-payment-transfer.md) · [P10 Flash sale without overselling](problems/p10-flash-sale.md) · [P11 Chat and presence](problems/p11-chat-presence.md) · [P12 News feed with celebrity fan-out](problems/p12-news-feed.md) · [P13 Ride matching](problems/p13-ride-matching.md) · [P14 Shard a live system without downtime](problems/p14-live-sharding-migration.md) |

Every problem has: the senior angle, recall questions, the brief, functional and non-functional requirements with numbers, estimates, decisions to make, a session-by-session build plan with **Done when** checks, failure drills, hints hidden until you need them, interview questions, real-world reading and what to ship.

## Roadmap at a glance

| Phase | Weeks at 90 min/day | Focus |
|---|---|---|
| A | 1 to 4 | Finish Redis, measure everything: lab kit, P01 to P03, LLD-1 and LLD-2 |
| B | 5 to 9 | Kafka and delivery semantics: P04 to P06, P08, LLD-4, AI-1 |
| C | 10 to 11 | Testing and performance: P07 test-first, profiling sprint, LLD-3, LLD-6 |
| D | 12 to 18 | System design and ownership: P09 to P14, LLD-5, AI-2 to AI-4 |

Interviewing sooner? The [roadmap](guides/roadmap.md) has checkpoints and a 7-day crunch plan.

## How to use it

1. **Clone and start the lab kit**: `cd lab-kit && docker compose up -d`, then open Grafana at http://localhost:3000.
2. **Pick the next problem** from the roadmap. Do one milestone per session: recall (10 min), build (60), write (15), commit (5).
3. **Put your code in** `solutions/<problem>/`, one Go module per problem ([layout](solutions/README.md)).
4. **Tick milestones** on the website (saved in your browser) and in [PROGRESS.md](PROGRESS.md) (saved in git).
5. **Read a story a day** on your phone and answer its "Ask yourself" questions.
6. **Use an AI assistant as a coach, not a solver.** [CLAUDE.md](CLAUDE.md) and the [coach guide](guides/coach.md) set the rules: hints in levels, reviews against a senior rubric, mock interviews on request.

## Build the website locally

The site is generated from the Markdown with plain Python (no dependencies):

```bash
python tools/build_site.py
# then open site/index.html in a browser
```

GitHub Actions rebuilds and deploys it to GitHub Pages on every push to `main` ([workflow](.github/workflows/pages.yml)).

## Repository layout

```text
guides/      roadmap, senior gap, playbook, numbers, Go for LLD, observability, trade-offs, artifacts, coach
problems/    P01 to P14
lld/         LLD-1 to LLD-6
ai/          AI-1 to AI-4
toys/        T01 to T21
stories/     incidents/ (I01 to I37) and innovations/ (N01 to N38)
lab-kit/     docker compose stack, Prometheus, Grafana dashboard, Toxiproxy, k6
solutions/   your code, one Go module per problem
tools/       build_site.py
```

## Sources and accuracy

Incident stories are based on public postmortems and well-documented reports; each names its sources. Where a company didn't publish the code-level cause, the story says so rather than guessing. If you spot an error, open an issue.

## License

[MIT](LICENSE).
