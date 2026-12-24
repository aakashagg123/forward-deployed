# Work-experience page structure

Every page under `content/portfolio/products/` describes live work experience. This note says what each page must answer, what evidence it needs, and what we never publish.

Copy follows `docs/portfolio-voice.md`.

## Two forms

| Form | Used for | Length |
|---|---|---|
| Short | JSW One Finance (current, confidential work) | About 250 words. No tables, diagrams or architecture. |
| Full | JSW One MSME, Marsh, AutoO2 (past work) | Nine sections, with diagrams. |

Pick the short form whenever the work is current or the employer has not approved detail.

## Short form

Seven short parts:

1. **Header:** title, one italic line, then role, company, timeline and status.
2. **Intro:** what the company does and what the author leads. Two or three sentences.
3. **What I own:** a list of the product areas.
4. **The work:** one line each for product, workflow, integration, access and AI.
5. **Full-stack builder:** what was built, and what engineering did with it.
6. **How we build:** one or two sentences on the operating model.
7. **Outcome:** one public result, and a link to the Experience page.

Never describe mechanisms: no system names, no architecture, no step-by-step flows, no decisions or options, no metrics beyond ones already on the Experience page.

## Full form

Work in three steps for each page. The question pack is `docs/context-requests/portfolio-page.md`.

1. **Collect.** Ask the source questions. Get sourced answers.
2. **Tag.** Mark each item A, B or C (see "Disclosure tiers").
3. **Write.** Use only A items and abstracted B items. Leave a `TODO(Aakash)` comment for anything missing.

| # | Section | The reader's question | Must have |
|---|---|---|---|
| 0 | Header strip | What is this, and what was your part? | Role, company, timeline, one outcome line with one number |
| 1 | The problem | What was broken, and for whom? | The starting-state process, the pain, who felt it |
| 2 | Context | Who is it for, and what does it cover? | Users, the products at a high level |
| 3 | How it works | What does the product do, step by step? | 3–5 end-to-end flows |
| 4 | Architecture | How is it built, and what does it connect to? | A system context diagram, systems of record |
| 5 | Decisions and tradeoffs | Why this design? | 4–6 decisions with options, choice and reason |
| 6 | Execution | What did you do? | Your scope against the team's, team size |
| 7 | Impact | What changed because of it? | At least one result that is already public |
| 8 | Vision and next | Where is it going? | Only for a product still being built |
| 9 | Looking back | What would you change? | One honest limitation |

Full-form pages carry 3–5 diagrams. Each makes one point and has a caption. Write them as Mermaid in the page's markdown, as `docs/interactive-diagrams.md` describes. Use labels from the sources, and remove hostnames, codenames and the names of customers or partners.

## Metric rules

Every number on a page needs a row in a private note, not in the repo: metric, definition, baseline, current value, period, source, attribution and approval to publish.

- No source, no number. Leave a `TODO(Aakash)` comment instead.
- A company result, such as AUM growth, is context. It is not your impact unless the page says what you did to cause it.
- Prefer ratios, ranges and indexed values over absolute figures.

## Context we never ask for

Do not ask for these, and do not publish them:

- regulation and compliance material (RBI, KYC, audit, legal, data protection)
- credit policy, risk models, scorecards and underwriting rules
- financial results, volumes, portfolio and asset quality
- board, management and investor material
- customers, borrowers, partners, vendors and personal data
- security reviews, credentials and access
- contracts, pricing, HR and compensation

When a page needs a product result, Aakash states it, from what is already public.

## Disclosure tiers

| Tier | Meaning | Use |
|---|---|---|
| A | Public or approved for external use | Publish as written |
| B | Internal, but safe once abstracted | Publish the abstracted form only |
| C | Confidential | Never publish. Use to understand only. |

Never publish, whatever the tier: customer, borrower or partner names or personal data; credentials, keys, internal hostnames or URLs; credit policy thresholds, scorecard weights, pricing or interest terms; regulatory detail; raw code, raw specs or unredacted screenshots; unreleased plans.

The repository is public, and git history keeps what was once published. Decide what a page says before it is committed, not after.

## Done checklist

- [ ] A stranger can state the role, the work and the result after 30 seconds.
- [ ] No unsourced numbers. No Tier C items.
- [ ] Full form only: at least four real decisions, a diagram with a caption, and a stated scope.
- [ ] Employer approval recorded in a private note.
- [ ] `npm run check:prose` and `npm run audit` pass.
