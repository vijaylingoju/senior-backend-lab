---
id: n12-react
title: React: re-render everything, and let a diff decide what changes
track: stories
kind: innovation
year: 2013
company: Facebook
tags: frontend, virtual DOM, reconciliation, declarative UI
builds: t11
summary: A Facebook engineer's prototype treated UI as a function of state. The idea was mocked at its public launch and then took over frontend development.
---
# React: re-render everything, and let a diff decide what changes

## The problem

Facebook's web app around 2011 had complex, constantly changing UI: news feed, chat, notifications, ads. The common approach was to manipulate the DOM by hand when data changed: find this element, update that text, add this class. As features grew, keeping the DOM in sync with the data became a constant source of bugs. Every new feature had to know about every other piece of UI it might affect.

## The idea

**Jordan Walke**, an engineer at Facebook, built a prototype (early on called FaxJS) with a radical premise: **describe the UI as a function of state**, and whenever state changes, **re-render the whole component tree** as if from scratch. Doing that to the real DOM would be far too slow, so React renders to a lightweight **virtual DOM** (plain JavaScript objects), **diffs** the new tree against the previous one, and applies only the minimal real DOM changes.

Diffing two arbitrary trees optimally is expensive (roughly cubic in the number of nodes). React made it linear with two heuristics:

1. Elements of **different types** produce different trees, so React replaces the subtree instead of comparing deeper.
2. Developers mark list items with stable **keys**, so React can match children across renders even when they move.

React was used in Facebook's news feed, then in Instagram's web app, and was **open-sourced at JSConf US in May 2013**. The reaction was skeptical: mixing HTML-like **JSX** into JavaScript looked like a step backwards. Within a few years, the model won.

## What came after

- **React Native** (2015) applied the same model to mobile apps.
- **Fiber** (React 16, 2017) rewrote the reconciler so rendering work can be split into units, paused and resumed, letting urgent updates (typing) interrupt less urgent ones (rendering a big list).
- **Hooks** (2019) replaced class lifecycles with functions like `useState` and `useEffect`.

## Why it matters to you

You use React already. Two backend parallels make this story useful beyond the frontend:

- **Declarative state plus reconciliation** is exactly the Kubernetes controller idea ([n10](n10-borg-to-kubernetes.md)): describe what should be true, and let a loop compute the changes.
- **Fiber's interruptible work** is the same idea as **cooperative cancellation** with Go's `context`: long work checks whether it should stop or yield.

## Build the toy

[T11 Mini React reconciler](../../toys/t11-mini-react-reconciler.md) in TypeScript: a virtual tree, a diff, minimal patches and keyed lists, with a count of real DOM operations.

## Ask yourself

1. Why does a list without keys cause unnecessary DOM work when an item is inserted at the top?
2. What's the similarity between a reconciler and a database migration tool that computes a schema diff?
3. Why was "re-render everything" a performance improvement rather than a cost?

*Sources: React's open-source history and the React team's published talks and documentation on reconciliation and Fiber.*
