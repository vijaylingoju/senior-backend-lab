---
id: go-for-lld
title: Go for low-level design
track: guides
order: 4
summary: Why you don't need Java for LLD rounds, how every classic pattern maps to Go, and a layout for a 90-minute machine-coding round.
---
# Go for low-level design

**Short answer: stay with Go.** Most product companies let you pick a mainstream language for machine-coding and LLD rounds, and Go is widely accepted. Confirm with the recruiter for each loop; if a company truly mandates Java, it will say so up front, and that is rare for backend roles. Switching languages now would cost you months that are better spent on design judgment.

What interviewers grade is not "classes". They grade **modelling, separation of concerns, extensibility, correctness under concurrency and testability**. Go does all of these, and its explicitness is often easier to read in a 90-minute round than an inheritance tree.

## Say this at the start of the round

> "I'll use Go. I'll model entities as structs with methods, put behaviour that varies behind small interfaces, and use composition instead of inheritance. Where you'd expect an abstract class, I'll use an interface plus an embedded struct for shared behaviour."

That one sentence removes any doubt about OOP vocabulary.

## The mapping

| Java / OOP idea | Go equivalent |
|---|---|
| Class | `struct` + methods |
| Constructor | `func NewX(...) *X` that validates and returns `(*X, error)` when it can fail |
| Interface | `interface`, implemented implicitly; define it where it is **used**, keep it small |
| Abstract class | Interface for the contract + embedded struct for shared fields and methods |
| Inheritance | Composition and embedding |
| Enum | `type Status int` + `const ( ... = iota )` + a `String()` method |
| Exceptions | Returned `error`; sentinel errors with `errors.Is`; typed errors with `errors.As` |
| `synchronized` | `sync.Mutex` held by the struct that owns the state |
| Singleton | A value created once in `main` and passed in (dependency injection); avoid globals |
| Generics | Type parameters, for containers like a cache or a heap |

## Patterns interviewers expect

**Strategy**: a pricing rule, a slot allocator, a matching algorithm.

```go
type SlotPicker interface {
    Pick(spots []*Spot, v Vehicle) (*Spot, error)
}

type NearestFirst struct{}

func (NearestFirst) Pick(spots []*Spot, v Vehicle) (*Spot, error) {
    for _, s := range spots {
        if s.Free() && s.Fits(v.Size()) {
            return s, nil
        }
    }
    return nil, ErrNoSpot
}
```

**Factory**: a function that returns the interface.

```go
func NewNotifier(ch Channel) (Notifier, error) {
    switch ch {
    case Email:
        return &emailNotifier{}, nil
    case SMS:
        return &smsNotifier{}, nil
    default:
        return nil, fmt.Errorf("unknown channel %v: %w", ch, ErrUnsupported)
    }
}
```

**State**: an elevator, an order, a vending machine. Use an explicit transition table; it is easier to test than scattered `if`s.

```go
type OrderState int

const (
    Created OrderState = iota
    Paid
    Shipped
    Cancelled
)

var allowed = map[OrderState][]OrderState{
    Created: {Paid, Cancelled},
    Paid:    {Shipped, Cancelled},
}

func (o *Order) To(next OrderState) error {
    for _, s := range allowed[o.state] {
        if s == next {
            o.state = next
            return nil
        }
    }
    return fmt.Errorf("%v -> %v: %w", o.state, next, ErrBadTransition)
}
```

**Observer**: subscribers as an interface or as functions; for async delivery, a buffered channel per subscriber, and a clear rule for what happens when it is full (drop, block, or disconnect).

**Decorator**: middleware. `func Logging(next Handler) Handler` is a decorator, and you've written plenty.

**Repository**: an interface for storage so the service can be tested with an in-memory fake.

## A layout for a 90-minute round

One module, a few packages at most. Don't over-structure; evaluators want to see it run.

```
parking/
  main.go            // wires everything, runs a demo scenario
  domain.go          // entities, enums, errors
  strategy.go        // interfaces for what varies + implementations
  service.go         // use cases; owns locking
  store.go           // in-memory repository behind an interface
  service_test.go    // table-driven tests, includes a concurrent test
```

## Concurrency, the part Go makes you good at

- Decide **who owns each piece of state**. One mutex per aggregate (per parking floor, per show) beats one global lock.
- Never hold a lock while calling something slow or external.
- Write one test that hammers the service from 100 goroutines and run it with `go test -race`.
- If two resources must be locked, lock in a consistent order (same lesson as Postgres deadlocks).

## Errors that read well

```go
var (
    ErrNoSpot         = errors.New("no free spot")
    ErrAlreadyParked  = errors.New("vehicle already parked")
    ErrBadTransition  = errors.New("invalid state transition")
)
```

Wrap with context (`fmt.Errorf("park %s: %w", plate, err)`), check with `errors.Is`. Interviewers notice this.

## What to practise

The [LLD drills](../lld/README.md) are written as timed rounds. Do each once timed, then refactor it for 30 minutes to add one new requirement without editing old code. That second pass is where extensibility becomes a habit.
