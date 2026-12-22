<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/banner-dark.png">
  <img src="img/banner-light.png" width="100%" alt="MoE inference. A GPU cache holds 2,048 of 10,240 routed experts.">
</picture>

# What changed between 31.14 and 42.75 tokens/s?

I had 2,048 GPU cache slots for 10,240 routed experts. The biggest jump in this experiment came from starting one expert copy early. That took mean decode from 33.17 to 38.76 tokens/s. Adding a second prediction window at the end bought another 0.27 tokens/s on average.

[How the cache works](https://trisanth.com/blog/freetoken) · [Interactive replay](https://trisanth.com/blog/freetoken#replay) · [Experiment code](https://github.com/trisanths/FreeToken/tree/2ebafa6c64f91b0a5a70bd6f97ff0183678be8fc)

## The original A10G experiment

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/cache-flow-dark.svg">
  <img src="img/cache-flow.svg" width="100%" alt="Weight placement, eviction and one early expert copy. With the predictor, mean decode rose from 31.14 to 42.75 tokens per second.">
</picture>

Qwen3.6-35B-A3B-FP8 on one 24 GB NVIDIA A10G, batch size 1, greedy decoding. Each row below averages the same 12 prompts, with equal weight per prompt. The percentage compares each mean with the LRU mean.

| Cache policy | Decode (tokens/s) | Gain over LRU | Demand miss rate |
|---|---:|---:|---:|
| LRU | 31.14 | — | 28.75% |
| LRFU | 33.17 | 6.5% | 26.23% |
| LRFU + one prefetch | 38.76 | 24.5% | 18.38% |
| Add a 16-token predictor | 42.49 | 36.4% | 14.63% |
| Use an 8- and 16-token predictor instead | **42.75** | **37.3%** | **14.40%** |

The last configuration beat LRU on all 12 prompts. The smallest gain was 34.6% on AIME-7 and the largest was 42.7% on Summary. Each label is a single prompt, so those numbers say little about differences between whole tasks.

## Check the arithmetic

Run [check.py](check.py) beside [a10g.csv](a10g.csv) with Python 3. Both files are in this directory. The [original CSV](https://trisanth.com/blog/data/a10g.csv) is also on my site.

```sh
python3 check.py
```

The script checks that every prompt has all five configurations and that their recorded output hash prefixes agree. The CSV stores the first 12 characters of each output hash. That check doesn't measure answer accuracy. This script analyzes saved measurements. Running inference again would require the model, prompts and trained predictors.

## Why there's a different number in the PR

[FreeToken #1080](https://github.com/FlashML-org/FreeToken/pull/1080) tests the port against upstream using the serving API, four AIME prompts and 256 output tokens per prompt. It uses default sampling, LRFU, prefetch and lossless transfer compression, with the predictor off. Mean decode in that test went from 30.31 to 35.20 tokens/s (+16.1%). The 37.3% run above used the trained predictor and left compression off.
