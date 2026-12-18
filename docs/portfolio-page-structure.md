# Portfolio case-study structure

Every work-experience page under `content/portfolio/products/` follows this structure. It says what each section must answer, what evidence we need to write it, and what we never publish.

## The story

JOFL's LOS was created through an AI-first build rhythm. The work-experience page tells the product and the method as one story. The product is what the LOS does. The build rhythm is how a small team shipped it. Do not split the page into a "product" part and an "AI harness" part.

Aakash worked on the LOS as a full-stack builder. The page must show what he built at each layer, not only what he specified. For JOFL LOS the named pieces are the workflow, API orchestration, application ownership and assignment logic, and dependency graphs.

Copy follows `docs/portfolio-voice.md`.

## The JOFL LOS outline

The JSW One Finance page is the flagship and leads with engineering. Its outline is:

1. The platform
2. OKRs I owned
3. The full-stack builder (FSB) work I did
4. How we build: spec-driven development. This section stands alone as the centrepiece. It holds the principle, the thinking, typical vs. our build, the cycle and gates, the drift check, and the evidence.
5. Key technical challenges, and how we tackled them: Keycloak users, application assignment, CAM, API middleware for API orchestration, query management
6. Solutioning notes, with diagrams, one per challenge
7. The overall LOS vision, high level

The nine-part skeleton below still holds for the other three work-experience pages.

## Steps

Work in three steps for each work-experience page. The question packs are in `docs/context-requests/`: `jsw-one-finance-los.md` for JOFL and `portfolio-page.md` for the others.

The steps:

1. **Collect.** Ask the source questions (see `docs/context-requests/`). Get sourced answers.
2. **Tag.** Mark each item A, B or C (see "Disclosure tiers").
3. **Write.** Use only A items and abstracted B items. Leave a `TODO(Aakash)` comment for anything missing.

## Page skeleton

| # | Section | The reader's question | Must have | Nice to have |
|---|---|---|---|---|
| 0 | Header strip | What is this, and what was your part? | Role, company, timeline, one outcome line with one number | Team size |
| 1 | The problem | What was broken, and for whom? | Starting-state process, the pain, who felt it | Volume or cost of the problem |
| 2 | Context | Who is it for, and what does it cover? | Users and personas, the products at a high level, the problem described in plain terms | Market position |
| 3 | How it works | What does the product do, step by step? | 3–5 end-to-end flows; which steps are automated, assisted or manual | 2–3 sanitized screens |
| 4 | Architecture | How is it built, and what does it connect to? | System context diagram, systems of record, integration styles | Data model, non-functional targets |
| 5 | Decisions and tradeoffs | Why this design? | 4–6 decisions, each with context, options, choice, reason, consequence | A reversed decision, a thing not built |
| 6 | Build rhythm | How was it made, and what did you do? | The cycle (stages, cadence, artifacts), what AI does and what a person decides at each stage, the gates, one measured result, your scope vs. the team's, team size | One feature walked through the cycle, a failure and its fix, how the rhythm changed |
| 7 | Impact | What changed because of it? | At least 1 result: a build metric, or a relative product change that is already public | Quotes, adoption data |
| 8 | Vision and next | Where is it going, and why? | The goal, 3–4 principles or pillars, current state vs. target state | A roadmap view, shipped vs. planned |
| 9 | Looking back | What would you change? | One honest limitation | Open problems |

Sections 1, 3 and 5 carry the credibility. Most weak work-experience pages skip them.

Section 8 applies to a product that is still being built. For a finished product, skip it.

## Diagrams

Each work-experience page carries 3–5 diagrams. Each diagram makes one point.

| Diagram | Point it makes | Goes in section |
|---|---|---|
| Before and after | How the manual process became the digital one | 1 |
| Journey swimlane | Who does what, and which steps are automated | 3 |
| State machine | The life of one record, and the allowed moves | 3 |
| System context | What the system connects to | 4 |
| Decision pipeline | Where rules, AI and people each decide | 3 or 4 |
| Handoff sequence | How two systems exchange data | 4 |
| Vision map | Current state, target state, and the path between | 8 |

Rules:

- Diagrams are interactive. Write them as Mermaid in the page's markdown. The build turns each one into real HTML in the site style (black and grey on white, Inter). See `docs/interactive-diagrams.md`.
- A flow can be stepped through. Any box can be selected to show what it connects to.
- Use at most about 12 nodes. Split a bigger picture into two diagrams.
- Take every label from the sources. Remove internal hostnames, system codenames and names of customers or partners.
- Give each diagram a caption that states its point in one sentence, and alt text.
- Rebuild the diagram in our style from your source diagram. Do not paste a screenshot of an internal diagram.

### Source formats

| Source | What we do |
|---|---|
| Mermaid | Paste it into a ```mermaid fence in the page. Add a caption and notes as `%%` comments. The build lays it out and makes it interactive. |
| HTML artifact | Review it first. Rebuild it as a native site component, or, if it is one self-contained file with no internal data, embed it in a sandboxed `iframe`. An embed needs `frame-src 'self'` in the site policy and a text summary beside it for search engines. |
| Deck | Never publish the deck. Extract its text outline and draw the key slides as diagrams. |

Pick the form by the diagram's type:

- **Flowcharts and state diagrams** are supported today. Use them for flows, journeys, system context and layers.
- **Sequence diagrams** are not supported yet. Draw one as a flowchart, or ask for the feature.

## Metric rules

Every number on a page needs a row in this table, kept in a private note, not in the repo:

| Metric | Definition | Baseline | Current | Period | Source | Attribution | Approved to publish |
|---|---|---|---|---|---|---|---|

- No source, no number. Leave a `TODO(Aakash)` comment instead.
- Label each metric. Build metrics (accuracy, cost, rework) are evidence of the method. Business metrics (turnaround time, volume) are evidence of the product. Show both, and say which is which.
- A company result (such as AUM growth) is context. It is not your impact, unless the page says what you did to cause it.
- Prefer ratios, ranges and indexed values over absolute figures: "about 3x faster", "under 1 day", "5M+ lives".

## Context we never ask for

Do not ask for these, and do not publish them. This list also governs the question packs.

- regulation and compliance material (RBI, KYC, audit, legal, data protection)
- credit policy, risk models, scorecards and underwriting rules
- financial results, volumes, portfolio and asset quality
- board, management and investor material
- customers, borrowers, partners, vendors and personal data
- security reviews, credentials and access
- contracts, pricing, HR and compensation

When a work-experience page needs a product result, Aakash states it, from what is already public. We do not collect it from internal files.

## Disclosure tiers

| Tier | Meaning | Use |
|---|---|---|
| A | Public or approved for external use | Publish as written |
| B | Internal, but safe once abstracted | Publish the abstracted form only |
| C | Confidential | Never publish. Use to understand only. |

Never publish, whatever the tier:

- customer, borrower or partner names, or any personal data
- credentials, keys, internal hostnames or URLs
- credit policy thresholds, scorecard weights, pricing or interest-rate terms
- regulatory or compliance detail
- raw code, raw specs or unredacted screenshots
- unreleased plans, unless the employer approves a high-level version (the goal and the principles, with no dates or commitments)

Record employer approval (who, when) in a private note. The work-experience page is not ready without it.

## Quality bar (done checklist)

- [ ] A stranger can state the problem, the solution, your role and the result after 30 seconds.
- [ ] At least one result with a source: a build metric, or a relative product change that is already public.
- [ ] At least four real decisions, each with the options that were rejected.
- [ ] The build rhythm is shown as a cycle, with who decides what at each stage.
- [ ] The full-stack range is visible: a layer-by-layer view of what Aakash built, with one design decision per layer.
- [ ] Your scope, the team's roles and the team size are stated.
- [ ] `npm run check:prose` passes.
- [ ] No unsourced numbers. No Tier C items.
- [ ] Diagrams use names from the sources, and the system context and one flow are drawn.
- [ ] Employer approval recorded.
- [ ] `npm run audit` passes.

## Coverage today

| Work-experience page | Problem | Context | Flows | Architecture | Decisions | Execution | Impact |
|---|---|---|---|---|---|---|---|
| JSW One Finance | missing | partial | missing | generic | weak | harness only | dev-tool metrics only |
| JSW One MSME | missing | partial | partial | good | partial | good | one metric |
| Marsh | missing | partial | missing | thin | thin | partial | one metric |
| AutoO2 | partial | good | partial | good | good | partial | good |

Order of work: JSW One Finance, then JSW One MSME, Marsh and AutoO2.
