# Three experiments

<picture>
  <source media="(max-width: 710px) and (prefers-color-scheme: dark)" srcset="mobile-dark.svg">
  <source media="(max-width: 710px)" srcset="mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="dark.svg">
  <img width="100%" src="light.svg" alt="Qwen decoded faster on all 12 prompts. On an M2 Pro, FP16 throughput peaked at K = 2048 in a five-shape sweep. Rewording a substitution rule dropped accuracy from 97% to as low as 1.5%.">
</picture>

Run `python3 figures/draw.py` from the repository root to redraw these plots from the saved measurements. It uses the Python standard library and runs offline.

## 1. Which prompts got faster?

Each line in the first chart connects two runs of the same prompt, sorted by baseline speed. The open dot is LRU. For the blue dot I switched to LRFU, prefetched up to one expert per layer and used a model to predict which experts I’d need in the next 8 and 16 tokens. With 2,048 of 10,240 routed experts in VRAM, mean decode went from 31.14 to 42.75 tokens/s. All 12 pairs improved. The gains ranged from 34.6% to 42.7%.

The [separate upstream serving test](https://github.com/FlashML-org/FreeToken/pull/1080) used four prompts, no trained predictor and lossless compression. That test measured a 16.1% improvement.

[All five configurations](../freetoken/README.md) · [60 measurements](../freetoken/a10g.csv) · [Run the checks](../freetoken/check.py) · [Writeup](https://trisanth.com/blog/freetoken)

## 2. How much does matrix shape matter?

I held M at 1,024 and K × N at 16,777,216. The x-axis shows K in multiples of 1,024. The five shapes did the same number of floating point operations and held 32 MiB of FP16 weights each. On my M2 Pro, the fastest shape ran at 4.4× the throughput of the slowest. That's a matrix multiplication measurement. End-to-end prefill also depends on attention, transfers and dispatch.

| K | N | FP16 TFLOPS | W8A16 TFLOPS |
|---:|---:|---:|---:|
| 1,024 | 16,384 | 5.09 | 6.55 |
| 2,048 | 8,192 | 7.64 | 8.39 |
| 4,096 | 4,096 | 5.72 | 8.54 |
| 8,192 | 2,048 | 3.26 | 4.44 |
| 16,384 | 1,024 | 1.73 | 1.75 |

[Plot data](shapes.csv) · [Raw measurements, first sweep](https://github.com/trisanths/ane-llm-prefill/blob/9c673b3c29044b3c165c18dd1da48dfa3cc710f3/results/redlaw.jsonl) · [Benchmark code](https://github.com/trisanths/ane-llm-prefill/blob/9c673b3c29044b3c165c18dd1da48dfa3cc710f3/reduction_law.py)

## 3. What did the model answer when I reworded a rule?

For each substitution problem, I kept the underlying table, labels and correct answer fixed and changed the wording. The model had five choices. To get credit, it had to name exactly one candidate and get it right.

| Wording | Correct | Other responses | No candidate named |
|---|---:|---:|---:|
| Native | 97.0% | 1.5% | 1.5% |
| Personnel | 4.5% | 6.1% | 89.4% |
| Abstract | 4.5% | 30.3% | 65.2% |
| Inventory | 1.5% | 4.6% | 93.9% |

In the inventory version the model usually failed to name *any* candidate. A single accuracy number hides that distinction. Other responses include wrong choices and answers that named multiple candidates. That column uses the remainder after subtracting the two reported percentages, so it includes rounding.

[Plot data](wording.csv) · [Original scoring table and controls](https://github.com/trisanths/neural-reasoning-models/blob/66b03503098ae40ff1ae6ed37c993995297ac679/decoupled-reasoner/src/disc/TEMPLATE.md) · [Figure generator](draw.py)
