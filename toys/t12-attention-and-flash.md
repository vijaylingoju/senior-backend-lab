---
id: t12-attention-and-flash
title: T12 · Attention, then FlashAttention's trick
track: toys
sessions: 2
stories: n13, n14
summary: Scaled dot-product attention from scratch, then the tiled online-softmax that lets FlashAttention avoid storing the full attention matrix.
---
# T12 · Attention, then FlashAttention's trick

## Build (Go with plain slices, or Python with NumPy)
1. Scaled dot-product attention: softmax(QKᵀ / √d) · V, with a causal mask.
2. Multi-head: split, attend, concatenate.
3. **Online softmax**: process K and V in blocks, keeping a running max and running sum per query row, rescaling the partial output when the max changes. Never materialise the full N×N matrix.

## Prove it
- Blocked and naive outputs match to 1e-5 for random inputs, N = 512, d = 64.
- Peak memory of the naive version grows with N²; the blocked one with N × block size. Measure it.

## Stretch
Count how many times each version reads K and V. FlashAttention's real speed-up comes from memory traffic between GPU memory levels, not from fewer arithmetic operations. Explain why in one paragraph.
