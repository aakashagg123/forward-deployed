# Context request: JSW One Finance LOS

Use this file with the assistant that can read the office shared folder. Paste the master instruction first. Then paste one round.

This pack has 11 questions. Each one fills a section of the page. It does not ask for sensitive, corporate or regulatory material.

## Page outline and who fills it

| # | Page section | Filled by |
|---|---|---|
| 1 | The platform | Question 1 |
| 2 | OKRs I owned | Question 2 |
| 3 | The full-stack builder (FSB) work I did | Question 3 |
| 4 | How we build: spec-driven development | Question 4, and Round 2 question 10 |
| 5 | Key technical challenges, and how we tackled them | Round 2, questions 6 to 9 and 11 |
| 6 | Solutioning notes, with diagrams | Round 2 (one diagram per topic) |
| 7 | The overall LOS vision, high level | Question 5 |

## Master instruction (paste first)

```
I am Aakash Aggarwal. "I" and "me" mean me.
You help me write a public work-experience page about how we built the JSW One Finance
lending origination system (LOS) with an AI-first build rhythm.
I worked on the LOS as a full-stack builder (FSB).
Read only the shared folder. Do not use outside knowledge.

Out of scope. Do not open, quote or summarize any document that is mainly about:
- regulation or compliance (RBI, KYC, audit, legal, data protection)
- credit policy, risk models, scorecards or underwriting rules
- financial results, volumes, portfolio or asset quality
- board, management or investor material
- customers, borrowers, partners, vendors or any personal data
- security reviews, credentials or access
- contracts, pricing, HR or compensation
If a document is mainly about these topics, skip it. Do not mention it.

Rules for every answer:
1. Keep each answer under 300 words. Use short sentences.
2. End each answer with "Source:" (the file paths) and "Confidence:" (High, Medium or Low).
3. If you cannot find the answer, or it is out of scope, write "NOT FOUND". Do not guess. Do not invent numbers.
4. Describe systems by role. Use no customer, partner or vendor names, and no internal hostnames, URLs, keys or code.
5. When you quote my documents, copy my exact words. Use quotation marks.
6. For diagrams, give Mermaid text.
7. For identity and access topics, describe the design only: roles, groups and flows. Give no realm names, client IDs, secrets, URLs or policies.

Confirm that you understand. Do not answer yet.
```

## Round 1: the platform, my work, the vision

1. Describe the LOS platform in 150 words: what it is, the products it supports, the main user groups, and the systems it connects to, named by role. Then give a Mermaid system-context diagram. Skip volumes and regulation.
2. List the OKRs I owned for the LOS. For each, give the objective and its key results in their exact words, and the period. Replace any financial target or volume with [redacted].
3. List the full-stack work I did on the LOS, by layer: product and spec, workflow, API and middleware, data model and graphs, identity and access design, screens, tests and release. For each layer, state what I built, and name the document that shows it (path and title). State what AI agents built, and what I built or reviewed by hand.
4. Describe how the team built the LOS differently from a typical enterprise build. Compare the typical way with our way, step by step: how work is specified, planned, built, reviewed and released. State what AI does and what a person decides at each step. Name the gates. Give one example feature, with dates. Give the results the team measured, each with its source.
5. Use the vision HTML and the vision deck. State the goal and the principles in 100 words. List the pillars. For each, state the current state and the target state. Skip targets, financials and dates. Then state whether the HTML is one self-contained file, and describe its interactive parts.

## Round 2: key technical challenges and solutioning notes

Apply this template to each topic below. If the answer is long, ask one topic at a time.

```
Template:
(a) The problem, in two sentences.
(b) The constraints.
(c) The options considered, the choice, and the reason.
(d) How it works, as a Mermaid diagram.
(e) Who built it: AI agents, me by hand, or both.
(f) The result, in plain words. Give no numbers unless the source states them.
```

6. Keycloak users. How users, roles and groups are modelled and provisioned for the LOS. The sign-in flow. How roles map to actions in the LOS.
7. Application assignment. How an application gets an owner, and how ownership changes: the inputs, the strategy, reassignment and escalation. Skip rules that depend on credit policy or risk.
8. CAM. What the CAM is in our documents (give the full name the folder uses). How it is generated and assembled. Which data feeds it. How it moves through the workflow. Skip credit rules and decision logic.
9. API middleware for API orchestration. The order of calls for one application. Which calls are synchronous and which are asynchronous. Retries, timeouts and idempotency. How a new API is added. How failures are handled.
10. Spec-driven development. How a spec becomes code: the spec format, the review, how agents use the spec, the gates, and how drift is caught. Describe the structure of one spec, with no content.
11. Query management. What a query is in the LOS. Who raises it and who answers it. The states and transitions. How it ties to the workflow and to ownership. Skip anything about credit decisions.

## How to send the answers to Claude

- Paste the answers in the chat, one round at a time.
- Read each answer first. Remove anything you do not want to share.
- Send diagrams as Mermaid text, or as files.
- Do not commit raw answers to this repository. It is public.
- Keep the approval record for publishing in a private note.
