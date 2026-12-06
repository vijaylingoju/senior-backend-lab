---
id: t13-bpe-tokenizer
title: T13 · Byte-pair encoding tokenizer
track: toys
sessions: 1
stories: n18
summary: Train a byte-level BPE vocabulary on a small corpus, then encode and decode. You'll understand why token counts vary by language.
---
# T13 · Byte-pair encoding tokenizer

## Build
1. Start from bytes (256 base tokens). Repeatedly merge the most frequent adjacent pair, recording merges, until the vocabulary reaches a target size.
2. `Encode(text)` applies merges in learned order; `Decode(ids)` inverts it.

## Prove it
- `Decode(Encode(s)) == s` for random Unicode strings, including Telugu and Hindi text and emoji.
- Compare token counts for the same sentence in English and Telugu after training on mostly English text. Explain the difference and what it means for API costs.

## Stretch
Add a pre-tokenisation regex that splits on spaces and punctuation before merging, as GPT-2 did, and compare vocabularies.
