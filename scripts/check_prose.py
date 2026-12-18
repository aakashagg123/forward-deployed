#!/usr/bin/env python3
"""Prose check for the site's work-experience pages and copy.

Applies the readability thresholds from gatsby's CONTENT_FRAMEWORK.md (section 4)
using the same counting rules as gatsby's scripts/check_module.py, plus the
"LLM tells" list from gatsby's VOICE-GUIDE.md.

  average sentence length   pass <= 20 words   warn 21-24   fail >= 25
  sentences over 30 words   pass <= 12%        warn 13-19%  fail >= 20%
  Flesch reading ease       pass >= 50         warn 45-49   fail < 45

Usage: python3 scripts/check_prose.py [file-or-dir ...]   (default: portfolio, about, musings)
Exit code 1 if any file fails a readability threshold. Tell hits are reported, not failed.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULTS = [ROOT / "content" / "portfolio", ROOT / "content" / "about", ROOT / "content" / "musings"]

AVG = (20, 25)       # pass <=, fail >=
LONG_PCT = (12, 20)  # pass <=, fail >=
FLESCH = (50, 45)    # pass >=, fail <

# From VOICE-GUIDE.md "What not to do". Each entry: (label, regex).
TELLS = [
    ("opener", r"\b(let'?s dive in|in today'?s [a-z -]*world|it'?s important to note|here'?s the thing|let'?s be honest)\b"),
    ("not-X-but-Y", r"\bnot (just|only|merely) [^.]{1,60}\bbut\b"),
    ("it's-not-X-it's-Y", r"\b(it|this|that)(?:'s| is) not [^.;—]{1,50}[,;—] ?(it|this|that)(?:'s| is)\b"),
    ("closer", r"^(in summary|ultimately|in conclusion)\b"),
    ("buzzword", r"\b(game-changer|game changing|unlock(?:s|ed|ing)?|leverag(?:e|es|ed|ing)|navigat(?:e|es|ed|ing)|landscape|robust|seamless(?:ly)?)\b"),
    ("invented-past?", r"\b(in my experience|i'?ve seen|a client once|when i was a)\b"),
]


def syllables(word):
    w = word.lower()
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and n > 1:
        n -= 1
    return max(n, 1)


def strip_source(text):
    text = re.sub(r"\A---\n.*?\n---\n", "", text, flags=re.S)   # frontmatter
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)          # TODO comments


def paragraphs(text):
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    text = re.sub(r"<details>.*?</details>", "", text, flags=re.S)
    out, cur = [], []

    def flush():
        if cur:
            out.append(" ".join(cur))
            cur.clear()

    for raw in text.split("\n"):
        line = raw.strip()
        if not line or line.startswith(("|", "#", "<", "!", "---")):
            flush()
            continue
        line = re.sub(r"^>\s?", "", line).strip()
        starts_item = bool(re.match(r"^(?:[-*]|\d+\.)\s+", line))
        line = re.sub(r"^(?:[-*]|\d+\.)\s+(?:\[[ x]\]\s*)?", "", line)
        if starts_item:
            flush()
        if line:
            cur.append(line)
    flush()
    return out


def clean(p):
    p = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", p)
    return re.sub(r"[*`_]", "", p)


def sentences(p):
    p = re.sub(r"\b(e\.g|i\.e|et al|vs|etc|approx|Fig)\.", lambda m: m.group(0).replace(".", "~"), p)
    return [s.replace("~", ".") for s in re.split(r"(?<=[.!?])\s+", p) if len(s.split()) > 3]


def readability(text):
    words = sents = syl = longs = 0
    for p in paragraphs(text):
        p = clean(p)
        ss = sentences(p)
        ws = re.findall(r"[A-Za-z']+", p)
        words += len(ws)
        sents += len(ss)
        longs += sum(1 for s in ss if len(s.split()) > 30)
        syl += sum(syllables(w) for w in ws)
    if not sents:
        return None
    avg = words / sents
    flesch = 206.835 - 1.015 * avg - 84.6 * (syl / max(words, 1))
    return dict(words=words, sents=sents, avg=round(avg, 1), long=round(100 * longs / sents), flesch=round(flesch))


def band(value, limits, higher_is_better=False):
    good, bad = limits
    if higher_is_better:
        return "pass" if value >= good else ("fail" if value < bad else "warn")
    return "pass" if value <= good else ("fail" if value >= bad else "warn")


def tells(text):
    hits = []
    for n, raw in enumerate(text.split("\n"), 1):
        if raw.lstrip().startswith(("#", "|", "<", "```")):
            continue
        line = clean(raw)
        for label, rx in TELLS:
            if re.search(rx, line, re.I):
                hits.append((n, label, raw.strip()[:90]))
        if line.count("—") > 2:
            hits.append((n, "em-dash chain", raw.strip()[:90]))
    return hits


def files(args):
    targets = [Path(a) for a in args] if args else DEFAULTS
    out = []
    for t in targets:
        out += sorted(t.rglob("*.md")) if t.is_dir() else [t]
    return [f for f in out if f.name != "SUMMARY.md"]


def main():
    failed = False
    print(f"{'file':58s} {'avg':>5} {'>30w%':>6} {'Flesch':>6}  result")
    detail = []
    for f in files(sys.argv[1:]):
        text = strip_source(f.read_text(encoding="utf-8"))
        r = readability(text)
        rel = str(f.relative_to(ROOT)) if f.is_absolute() and ROOT in f.parents else str(f)
        if not r:
            continue
        bands = (band(r["avg"], AVG), band(r["long"], LONG_PCT), band(r["flesch"], FLESCH, True))
        worst = "fail" if "fail" in bands else ("warn" if "warn" in bands else "pass")
        failed |= worst == "fail"
        print(f"{rel[:58]:58s} {r['avg']:>5} {r['long']:>6} {r['flesch']:>6}  {worst}")
        for n, label, snippet in tells(text):
            detail.append(f"  {rel}: {label}: {snippet}")
    if detail:
        print(f"\nTells ({len(detail)}):")
        print("\n".join(detail[:60]))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
