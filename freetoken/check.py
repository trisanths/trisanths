"""Summarize the FreeToken A10G measurements. Python 3, no dependencies."""

import csv
from math import isfinite
from pathlib import Path
from re import fullmatch
from statistics import mean

CONFIGS = ("lru", "lrfu", "lrfu-pf", "lrfu-pf-fc", "lrfu-pf-fc2")


def load(path):
    runs = {}
    with path.open(newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            prompt, config = row["prompt"], row["configuration"]
            speed = float(row["decode_tokens_per_second"])
            miss = float(row["demand_miss_fraction"])
            if not prompt or not isfinite(speed) or speed <= 0 or not 0 <= miss <= 1:
                raise ValueError(f"invalid measurement: {prompt} / {config}")
            group = runs.setdefault(prompt, {})
            if config in group:
                raise ValueError(f"duplicate: {prompt} / {config}")
            group[config] = row
    if len(runs) != 12:
        raise ValueError(f"expected 12 prompts, found {len(runs)}")
    for prompt, group in runs.items():
        if set(group) != set(CONFIGS):
            raise ValueError(f"unexpected or missing configurations for {prompt}")
        prefixes = {row["output_sha1_prefix"] for row in group.values()}
        if len(prefixes) != 1 or not fullmatch(r"[0-9a-f]{12}", prefixes.pop() or ""):
            raise ValueError(f"missing or inconsistent output hash prefixes: {prompt}")
    return runs


def summarize(runs):
    print(f"{'config':<16} {'tokens/s':>10} {'vs LRU':>10} {'miss rate':>11}")
    for config in CONFIGS:
        rows = [group[config] for group in runs.values()]
        rate = mean(float(r["decode_tokens_per_second"]) for r in rows)
        miss = mean(float(r["demand_miss_fraction"]) for r in rows)
        if config == "lru":
            baseline = rate
        print(f"{config:<16} {rate:>10.2f} {rate / baseline - 1:>+10.1%} {miss:>11.2%}")
    print(f"Output hash prefixes match across all five runs for {len(runs)} prompts.")


if __name__ == "__main__":
    summarize(load(Path(__file__).with_name("a10g.csv")))
