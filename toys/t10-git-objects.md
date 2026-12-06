---
id: t10-git-objects
title: T10 · Git's object model
track: toys
sessions: 1
stories: n11
summary: Blobs, trees and commits stored by the hash of their content. Build enough to commit a folder and check it out again.
---
# T10 · Git's object model

## Build
1. `hash-object`: store content as `blob <size>\0<content>`, zlib-compressed, under `.mygit/objects/xx/yyyy...` named by its SHA-1.
2. `write-tree`: a tree object listing mode, name and hash of each entry, recursively.
3. `commit-tree`: a commit pointing at a tree and a parent, with author and message.
4. `checkout <commit>`: rebuild the working folder from objects.

## Prove it
- Your blob hashes match `git hash-object` for the same files.
- Changing one file in a 1,000-file folder adds only a handful of new objects (the changed blob and the trees above it).

## Stretch
Why did Git choose content addressing? Write how it gives integrity checking and cheap branching for free.
