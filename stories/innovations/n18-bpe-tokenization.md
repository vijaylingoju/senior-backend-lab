---
id: n18-bpe-tokenization
title: Byte-pair encoding: a 1994 compression trick inside every LLM
track: stories
kind: innovation
year: 2016
company: Philip Gage; University of Edinburgh; OpenAI
tags: tokenization, compression, llm costs
builds: t13, ai1
summary: A simple compression algorithm became the way language models split text into tokens, and it's why the same sentence costs different amounts in different languages.
---
# Byte-pair encoding: a 1994 compression trick inside every LLM

## The problem

Neural networks work on numbers, so text must be split into units with IDs. **Words** as units means an enormous vocabulary, and any word not in it (a new name, a typo, a rare word) becomes "unknown". **Characters** as units means tiny vocabularies but very long sequences, which makes models slower and worse at learning meaning.

## The idea

In 1994, Philip Gage published **byte-pair encoding** in *The C Users Journal* as a data compression algorithm: repeatedly find the most frequent pair of adjacent bytes and replace it with a new symbol not used in the data, recording each replacement.

In 2016, Rico Sennrich, Barry Haddow and Alexandra Birch at the University of Edinburgh adapted it for neural machine translation ("Neural Machine Translation of Rare Words with Subword Units"). Start from characters, repeatedly **merge the most frequent adjacent pair** into a new token, and stop at a chosen vocabulary size. Common words become single tokens; rare words split into meaningful pieces (`unbelievable` → `un` + `believ` + `able`). Nothing is ever "unknown".

OpenAI's **GPT-2** (2019) used **byte-level** BPE, starting from the 256 possible bytes rather than characters, so any string at all, in any script, with emoji, can be encoded. Variants of this approach are used across today's large language models.

## The consequence you pay for

The merges are learned from the training data. Languages and scripts that were common in that data get efficient tokens; others get split into more pieces. The same sentence in Telugu or Hindi can take **several times more tokens** than its English translation, depending on the tokenizer. Since APIs charge per token, and context windows are measured in tokens, that means higher cost and less room for context.

## Why it matters to you

- In [AI-1](../../ai/ai1-llm-gateway.md), you rate-limit and bill by tokens. Knowing how text becomes tokens is how you estimate costs and set budgets per language and use case.
- Tokenization explains model quirks: trouble counting letters in a word, odd behaviour with numbers, and sensitivity to spacing.

## Build the toy

[T13 Byte-pair encoding tokenizer](../../toys/t13-bpe-tokenizer.md): train merges on a small corpus, encode and decode exactly, and compare English and Telugu token counts.

## Ask yourself

1. Why does starting from bytes instead of characters mean no input is ever "unknown"?
2. Your users write in Hinglish and Telugu. How would you estimate their token costs before launch?
3. Why might a model struggle to count the letters in a word?

*Sources: Philip Gage, "A New Algorithm for Data Compression" (The C Users Journal, 1994); Sennrich, Haddow and Birch, "Neural Machine Translation of Rare Words with Subword Units" (ACL 2016); Radford et al., "Language Models are Unsupervised Multitask Learners" (OpenAI, 2019).*
