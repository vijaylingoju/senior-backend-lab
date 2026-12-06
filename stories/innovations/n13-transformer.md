---
id: n13-transformer
title: The Transformer: "Attention Is All You Need"
track: stories
kind: innovation
year: 2017
company: Google
tags: deep learning, attention, llm, parallelism
builds: t12, ai1
summary: Eight researchers replaced recurrence with attention so training could run in parallel. Every large language model since is built on it, and its cost grows with the square of context length.
---
# The Transformer: "Attention Is All You Need"

## The problem

Before 2017, the best models for language tasks like translation were **recurrent neural networks** (RNNs and LSTMs). They read text one token at a time, carrying a hidden state forward. That has two problems: it's **sequential** (you can't process token 50 before token 49, so training can't use the parallelism of GPUs well), and information from far back has to survive many steps, so long-range relationships are hard to learn.

**Attention** mechanisms already existed as an add-on to RNNs, letting the model look back at relevant earlier words directly.

## The idea

The 2017 paper "Attention Is All You Need" by Ashish Vaswani and seven co-authors at Google asked: what if attention is the **only** mechanism?

**Self-attention**: for every token, compute three vectors, a **query**, a **key** and a **value**. Each token's output is a weighted average of all tokens' values, where the weights come from how well its query matches each key:

```
Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V
```

- Every token attends to every other token **in parallel**: one big matrix multiplication, perfect for GPUs.
- **Multi-head** attention runs several of these side by side so different heads can learn different relationships.
- Since there's no recurrence, **positional encodings** are added so the model knows word order.
- For generation, a **causal mask** stops tokens from attending to future tokens.

Trained on machine translation, the Transformer beat the previous best results while training much faster.

## What came after

Almost everything: **BERT** (2018) and **GPT** (2018) both used Transformers, followed by GPT-2, GPT-3, and today's large language models, including Claude. Vision, speech and protein-structure models adopted it too.

## The cost you'll meet as a backend engineer

`Q·Kᵀ` is an N×N matrix for N tokens. Attention's compute and memory grow with the **square of context length**. That single fact explains:

- why **long contexts cost more** and providers price by tokens;
- why inference engines work so hard on memory ([FlashAttention](n14-flashattention.md), [PagedAttention](n15-pagedattention-vllm.md));
- why output tokens are slower than input tokens (generation is one token at a time, each attending to everything before it);
- why your [AI-1 gateway](../../ai/ai1-llm-gateway.md) rate-limits by **tokens**, not requests.

## Build the toy

[T12 Attention and FlashAttention](../../toys/t12-attention-and-flash.md): scaled dot-product attention from scratch with a causal mask, then the tiled version.

## Ask yourself

1. Why does removing recurrence make training more parallel?
2. Doubling a prompt from 4,000 to 8,000 tokens multiplies the attention matrix by how much?
3. Why is generating 500 output tokens slower than reading 500 input tokens?

*Source: Vaswani et al., "Attention Is All You Need" (NeurIPS 2017).*
