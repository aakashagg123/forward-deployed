---
collapse: mobile
description: "Agent-led market research pipeline: agents scan and structure evidence, a model scores it with uncertainty shown, and claims are fact-checked across passes."
keywords: ["agent-led research", "market research pipeline", "knowledge repository", "uncertainty-aware scoring", "fact-checking agents", "Claude Code"]
---

# Market research agents: an agent-led research pipeline

*A private system that scans the market, turns what it finds into structured evidence, and scores that evidence with a model that shows what it does not know.*

**Status:** private and running · **Built with:** Claude Code agents and a deterministic scoring model · **Output:** research notes, never advice

<!-- TODO(Aakash): confirm the scanning stage. The system's own notes say some data sources block automated fetching, so this page says agents read public sources where they can, and that a field stays unknown when no source confirms it. -->
<!-- TODO(Aakash): confirm that fact-check passes re-run on each note. The page says agents re-check each claim against its source and date. -->

## The problem

Market research fails in a familiar way. The flattering facts get checked first, and the awkward ones stay blank. A thin file then looks as good as a thorough one, and nobody can see the difference.

I wanted a system where missing evidence shows up as uncertainty, where a failure signal can stop a candidate early, and where a person makes the final call.

## How it works

Agents do the reading and the checking. A small deterministic model does the judging. A person reviews the result.

```mermaid
flowchart LR
  %% layout: lanes
  %% title: The market research pipeline
  %% caption: Figure 1. One pass through the pipeline, by who does the work. Agents read and check, a model judges, and a person decides. Press Next step to walk through it.
  %% summary: Agents scan public market sources and structure what they find. A model runs hard gates, routes the candidate by type, scores it as a range, tests scenarios and asks what would have to be true. Agents then fact-check each claim against its source. A person reviews the note.
  %% mode: steps
  %% info S: Agents read public filings and market sources where those can be read. They record where each fact came from and when.
  %% info T: Findings go into a typed input. A field that no source confirms stays unknown. It is never filled with a guess.
  %% info G: Hard gates run before any score. A gate fires on evidence of failure. Missing data returns a blocked result, never a pass.
  %% info R: The model routes each candidate by type, because different types of business need different tests.
  %% info C: The score is a range, not a point. Unknown inputs widen the range instead of costing points.
  %% info N: Scenarios are arithmetic on stated assumptions. They carry no probabilities and are not forecasts.
  %% info W: The model works backwards from an outcome to what would have to be true for it.
  %% info F: Agents re-check each claim in the note against its source and date. A claim that fails the check is fixed or flagged.
  %% info P: A person reads the note, sees the uncertainty and decides. The system never acts on its own output.
  subgraph AG["Agents"]
    S["Scan the<br/>market"]
    T["Structure<br/>the evidence"]
    F["Fact-check<br/>pass"]
  end
  subgraph MD["Model"]
    G["Run the<br/>gates"]
    R["Route by<br/>type"]
    C["Score as<br/>a range"]
    N["Test<br/>scenarios"]
    W["Ask what<br/>must be true"]
  end
  subgraph PE["Person"]
    P("Review the<br/>note")
  end
  S --> T --> G --> R --> C --> N --> W --> F --> P
  classDef key fill:#000
  classDef gate fill:#fff
  class C key
  class P gate
```

## Design principles

**Unknown is not zero.** Every input is a pass, a fail or unknown. Unknown never scores as a pass or a zero. It widens the range the model reports, and the width is the headline, not a footnote. A name scored on a few verified facts reports a wide range and says so.

**Gates run before the score.** A hard gate can stop a candidate on evidence of failure, and a score never overrides it. A gate never fires on absence of evidence. Missing data sends the analyst to look, instead of passing or rejecting by default.

**Assumptions are dated data.** The market assumptions and the scoring weights live in data files, not in code. Each file carries a date. The weights can be swapped, and every report shows how much a result depends on which weights were used.

**Not advice, not a forecast.** Scenarios show what follows from stated assumptions. They carry no probabilities, because a probability on a guess only hides the guess. I treat the score as a structured note-taking device, not a ranker. This is research, not investment advice, and I am not a registered adviser.

## The living knowledge base

The notes the agents write are a knowledge repository that stays alive. Each claim carries its source and the date it was read. Fact-check passes re-run against those sources, and a claim that no longer holds is corrected or flagged. A new pass updates the same notes instead of starting a new pile of documents.

The same idea runs [gatsby](/musings/), the knowledge repository behind the [AI knowledge graph](/learning-zone/).

## Architecture

| Layer | What it does | Who does the work |
|---|---|---|
| Collection | Reads public filings and market sources where they can be read, and records the source and date of each fact | Agents |
| Structured input | A typed schema in which every qualitative field is pass, fail or unknown | Agents fill it, the schema enforces it |
| Model | Hard gates, routing by type, a ranged score, scenarios and a what-must-be-true check | A deterministic model |
| Assumptions | Dated data files for market conditions and scoring weights, swappable and reported with each result | A person edits them |
| Knowledge base | Notes with sources, dates and a check history, updated in place | Agents |
| Review | The final read and the decision | A person |

Two choices hold the design together. The model is deterministic, so the same input and assumptions always give the same output, and a result can be audited. The agents never score. They gather and check evidence, and the model alone judges it.

## What I do not publish

I do not publish company names, scores, weights, thresholds, results or holdings. This page describes how the system works, not what it found.
