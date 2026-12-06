---
id: n11-git
title: Git: written in about ten days after the Linux kernel lost its tools
track: stories
kind: innovation
year: 2005
company: Linus Torvalds and the Linux kernel community
tags: version control, content addressing, hashing, merkle trees
builds: t10
summary: When the kernel's version-control licence was withdrawn, Linus Torvalds built a replacement around one idea, store everything by the hash of its content.
---
# Git: written in about ten days after the Linux kernel lost its tools

## The problem

From 2002, the Linux kernel was developed with **BitKeeper**, a proprietary distributed version-control system whose company offered free licences to open-source developers. In 2005, after a kernel contributor reverse-engineered BitKeeper's protocol, the company withdrew the free licence. The world's largest open-source project suddenly had no version control that met its needs: distributed, fast on a huge codebase, and safe against corruption.

## The idea

Linus Torvalds started writing **Git** in early April 2005. The first commit's message called it "the information manager from hell". Within days Git was managing its own source, and within weeks it was managing the kernel. In July 2005 he handed maintenance to **Junio Hamano**, who has maintained it since.

The design is small and powerful: Git is a **content-addressable object store**.

- A **blob** stores a file's content. Its name is the **hash** of its content (originally SHA-1).
- A **tree** lists names, modes and hashes of blobs and other trees: a directory snapshot.
- A **commit** points to a tree, to its parent commit(s), and records the author and message.
- **Branches and tags** are just names pointing to commit hashes.

Because each object's name is the hash of its content, and commits include their parents' hashes, the history forms a **Merkle tree**: change any byte anywhere in history and every hash after it changes. That gives **integrity checking for free**. It also gives **deduplication** (identical files are stored once) and **cheap branches** (a branch is a 40-character file).

## What came after

- **GitHub** (2008) built a social coding platform on Git and made it the default for most of the software world.
- Git is gradually adding support for SHA-256 as a stronger hash.

## Why it matters to you

Content addressing shows up all over backend systems: **dedupe keys** (hash of the request body as part of an idempotency fingerprint in [P04](../../problems/p04-idempotent-payments-api.md)), **cache keys** for LLM responses in [AI-1](../../ai/ai1-llm-gateway.md), **content hashes** to decide which chunks need re-embedding in [AI-2](../../ai/ai2-rag-with-evals.md), Docker image layers, and Merkle trees for replica comparison in [Dynamo](n03-dynamo.md).

## Build the toy

[T10 Git's object model](../../toys/t10-git-objects.md): store blobs, trees and commits by hash, check out a commit, and match `git hash-object` exactly.

## Ask yourself

1. Why does changing one file in a large repository create only a few new objects?
2. How does content addressing detect corruption?
3. In AI-2, how would hashing chunks let you skip re-embedding unchanged documents?

*Sources: the Git project history and the Linux kernel mailing list, April 2005; Scott Chacon and Ben Straub, Pro Git, chapter "Git Internals".*
