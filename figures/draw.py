"""Render the figures in the experiments README using just Python 3."""

import csv
import html
import sys
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT.parent))
from freetoken.check import load


def read(file):
    with (ROOT / file).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def series():
    runs = load(ROOT.parent / "freetoken/a10g.csv")
    prompts = sorted(
        tuple(
            float(group[c]["decode_tokens_per_second"]) for c in ("lru", "lrfu-pf-fc2")
        )
        for group in runs.values()
    )
    shapes = read("shapes.csv")
    if any(int(r["k"]) * int(r["n"]) != 2**24 for r in shapes):
        raise ValueError("weight count changed")
    wording = read("wording.csv")
    if any(not (0 <= float(r["forced"]) <= 1 - float(r["none"])) for r in wording):
        raise ValueError("invalid response frequencies")
    return prompts, shapes, wording


def draw(mobile, dark):
    prompts, shapes, wording = series()
    before, after = (mean(col) for col in zip(*prompts))
    gain = after / before - 1
    fp16 = [float(r["fp16_tflops"]) for r in shapes]
    ratio = max(fp16) / min(fp16)
    low = min(float(r["forced"]) for r in wording)
    high = max(float(r["forced"]) for r in wording)
    bg, ink, muted, grid, gray, faint, blue, green, red = (
        (
            "#151b23",
            "#f0f6fc",
            "#a8b5c4",
            "#33404d",
            "#92a2b4",
            "#384756",
            "#79b8ff",
            "#58ceba",
            "#f69a72",
        )
        if dark
        else (
            "#f6f8fa",
            "#1c242c",
            "#505e6c",
            "#d9e0e7",
            "#68798d",
            "#d3dce5",
            "#1164b3",
            "#007467",
            "#b64a21",
        )
    )
    width, height = (352, 336) if mobile else (816, 205)
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" font-family="Arial,Helvetica,sans-serif">',
        "<title>Decode, matrix multiplication and rule transfer. See the accompanying tables for data.</title>",
        f'<rect width="{width}" height="{height}" rx="8" fill="{bg}"/>',
    ]
    add = svg.append

    def line(x1, y1, x2, y2, color=grid, weight=1, extra=""):
        add(
            f'<path d="M{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}" fill="none" stroke="{color}" stroke-width="{weight}" {extra}/>'
        )

    def text(x, y, value, size=12, color=muted, anchor="start", weight=400, more=""):
        add(
            f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}" {more}>{html.escape(str(value))}</text>'
        )

    def dot(x, y, r, color, hollow=False):
        add(
            f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{bg if hollow else color}" stroke="{color}" stroke-width="1.5"/>'
        )

    def panel(i, title, metric, unit):
        x, y = (14, i * 112) if mobile else (20 + 272 * i, 0)
        if i:
            if mobile:
                line(14, y, 338, y)
            else:
                line(x - 20, 18, x - 20, height - 18)
        add(f'<g transform="translate({x},{y})">')
        text(
            0,
            25,
            title,
            12 if mobile else 13,
            muted,
            weight=600,
            more='letter-spacing="1.1"',
        )
        text(
            0,
            56 if mobile else 58,
            metric,
            25 if mobile else 31,
            ink,
            weight=400,
            more='font-family="Georgia,Times New Roman,serif"',
        )
        if mobile:
            for j, s in enumerate(unit.split("|")):
                text(0, 78 + 15 * j, s, 12)
            add('<g transform="translate(151,17) scale(.73)">')
        else:
            text(0, 79, unit.replace("|", " "), 13)
            add('<g transform="translate(0,95)">')

    def end():
        add("</g></g>")

    def label(x, y, txt, anchor="middle", color=muted):
        text(x, y, txt, 14 if mobile else 12, color, anchor)

    panel(0, "QWEN  /  A10G", f"{gain:+.1%}", "mean decode speed|over 12 prompts")
    for n in (25, 40, 55):
        y = (55 - n) * 2.4
        line(24, y, 232, y)
        label(17, y + 4, n, "end")
    for i, (a, b) in enumerate(prompts):
        x = 33 + i * 17.25
        ya, yb = (55 - a) * 2.4, (55 - b) * 2.4
        line(x, ya, x, yb, blue, 1.8)
        dot(x, ya, 2.8, gray, True)
        dot(x, yb, 2.8, blue)
    dot(5, 94, 3, gray, True)
    label(14, 98, "LRU", "start")
    dot(65, 94, 3, blue)
    label(74, 98, "new cache", "start")
    label(232, 98, "tokens/s", "end")
    end()
    panel(1, "ANE  /  M2 PRO", f"{ratio:.1f}×", "FP16 matmul|in TFLOPS")
    for n in (0, 4, 8):
        y = (8 - n) * 9
        line(21, y, 231, y)
        label(13, y + 4, n, "end")
    for i, r in enumerate(shapes):
        x = 34 + i * 46.5
        label(x, 94, ("K=" if i == 0 else "") + f"{int(r['k']) // 1024}k")
    pts = [(34 + i * 46.5, 72 - v * 9) for i, v in enumerate(fp16)]
    for a, b in zip(pts, pts[1:]):
        line(*a, *b, green, 2.3)
    for x, y in pts:
        dot(x, y, 3, green)
    end()
    panel(2, "RULE ACCURACY", f"{high:.0%} → {low:.1%}", "same rule,|new wording")
    for i, r in enumerate(wording):
        y = i * 21
        label(0, y + 10, r["wording"], "start")
        add(f'<rect x="68" y="{y}" width="164" height="11" fill="{faint}"/>')
        add(
            f'<rect x="68" y="{y}" width="{164 * float(r["forced"]):.2f}" height="11" fill="{red}"/>'
        )
        size = 164 * float(r["none"])
        add(
            f'<rect x="{232 - size:.2f}" y="{y}" width="{size:.2f}" height="11" fill="{gray}"/>'
        )
    for x, color, word in (
        (0, red, "correct"),
        (70, faint, "other"),
        (135, gray, "no choice"),
    ):
        add(f'<rect x="{x}" y="89" width="9" height="9" fill="{color}"/>')
        label(x + 14, 98, word, "start")
    end()
    add("</svg>")
    return "\n".join(svg) + "\n"


if __name__ == "__main__":
    for small in (False, True):
        for night in (False, True):
            name = (
                ("mobile-" if small else "") + ("dark" if night else "light") + ".svg"
            )
            (ROOT / name).write_text(draw(small, night), encoding="utf-8")
