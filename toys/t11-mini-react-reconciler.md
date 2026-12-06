---
id: t11-mini-react-reconciler
title: T11 · Mini React reconciler (TypeScript)
track: toys
sessions: 2
stories: n12
summary: A virtual DOM, a diff, and minimal DOM patches, then keys for lists. You know React from the outside; this is the inside.
---
# T11 · Mini React reconciler

## Build (TypeScript, in the browser or with jsdom)
1. `h(type, props, ...children)` creating virtual nodes; `render(vnode, container)`.
2. Function components and a `useState` hook stored per component instance.
3. `diff(oldTree, newTree)` producing patches: create, remove, replace, update props, update text.
4. Keyed children: reorder without recreating nodes.

## Prove it
- Count real DOM operations for a list of 1,000 items where one item changes: should be one.
- Reversing a keyed list moves nodes rather than recreating them; without keys it recreates. Show both counts.

## Stretch
Read about React Fiber: why did React make rendering interruptible? Relate it to cooperative cancellation with `context` in Go.
