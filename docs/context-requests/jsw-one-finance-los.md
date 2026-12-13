# Context request: JSW One Finance LOS

Use this file with the assistant that can read the office shared folder. Paste the master instruction first. Then paste one round.

This pack has 13 questions. Each one fills one slot in the visual contract for the page. It does not ask for sensitive, corporate or regulatory material.

## Slot map

| Page section (visual contract) | Filled by |
|---|---|
| Header: role, company, timeline | Already known |
| Header: one outcome line | You, from what is already public |
| 1 The problem: before and after | Question 6 |
| 2 Context: personas | Question 7 |
| 3 How it works: swimlane, state machine, screens | Questions 8, 9, 10 |
| 4 Architecture: system context | Question 11 |
| 5 Decisions: 4–6 cards | Question 4 |
| 6 Build rhythm: cycle and ownership map | Questions 2 and 3 |
| 7 Impact: sourced results | You, from what is already public |
| 8 Vision and next: pillars | Question 12 |
| 9 Looking back | Question 5 |
| Diagrams to redraw | Question 13 |

## Master instruction (paste first)

```
I am Aakash Aggarwal. "I" and "me" mean me.
You help me write a public case study about how we built the JSW One Finance
lending origination system (LOS) with an AI-first build rhythm.
I worked on the LOS as a full-stack builder.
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
1. Keep each answer under 250 words. Use short sentences.
2. End each answer with "Source:" (the file paths) and "Confidence:" (High, Medium or Low).
3. If you cannot find the answer, or it is out of scope, write "NOT FOUND". Do not guess. Do not invent numbers.
4. Describe systems by role. Use no customer, partner or vendor names, and no internal hostnames, URLs, keys or code.
5. When you quote my documents, copy my exact words. Use quotation marks.
6. For diagrams, give Mermaid text.

Confirm that you understand. Do not answer yet.
```

## Round 1: how it was built

1. Find the 10 most important documents about how the LOS was built and how it works. Skip out-of-scope documents. For each, give the path, the title, the date and a one-line summary.
2. Describe one cycle of the build rhythm as 5 stages, from idea to release. For each stage, state what AI does and what a person decides. Name the gates that block a release.
3. I was behind four pieces: the workflow, the API orchestration, application ownership and assignment logic, and the dependency graphs. For each piece, state: (a) what it does, in two sentences; (b) how it is built: engine, configuration or code; (c) who built it: AI agents, me by hand, or both; (d) one design decision, with the option that lost and the reason. For assignment logic, skip any rule that depends on credit policy or risk.
4. List 6 product or architecture decisions from the specs or decision records. For each, state the context, the options, the choice and the cost. Skip decisions driven mainly by regulation, credit policy or risk.
5. What was the hardest problem in building the LOS? State why, and how it was solved. Then state the main known limitation today.

## Round 2: how it works, the vision, the diagrams

6. Describe the lending process before the digital LOS in 4 plain steps, and after in 4 plain steps. Say who does each step, and whether it is automated, human-assisted or manual. Give no numbers.
7. List the user personas, one line each: who they are and their main task.
8. Describe one end-to-end flow from lead to disbursement as numbered steps. Group the steps by actor. Mark each step automated, human-assisted or manual. Skip rules, thresholds and checks.
9. List the application states and the allowed transitions as a Mermaid state diagram.
10. Pick the 3 most important screens. For each, state the purpose, the key elements and the file path or Figma link.
11. Draw the system context as a Mermaid diagram. Name each system by its role. For each node, add one line: its role, and what it exchanges with its neighbours.
12. Use the vision HTML and the vision deck. State the goal and the principles in 100 words. List the pillars. For each, state the current state and the target state, and mark it shipped, in progress or planned. Skip targets, financials and dates. Then state whether the HTML is one self-contained file, and describe its interactive parts.
13. List the 5 clearest diagrams in the folder for a reader outside the company. For each, give the path, the type and the tool. For Mermaid diagrams, paste the source. For each, list the labels that must not appear in public material.

## What you provide yourself

These come from you, not from the folder. Use only what is already public.

- One outcome line for the top of the page, with its source.
- The product results you can state, each with its source.
- Confirmation that the build numbers on the page still hold: 360+ sessions, 131 days, 560K+ lines, delivery accuracy 82% to 90%+, 4.5:1 feature-to-fix.

## How to send the answers to Claude

- Paste the answers in the chat, one round at a time.
- Read each answer first. Remove anything you do not want to share.
- Send diagram exports as files in the chat, or paste the Mermaid text.
- Do not commit raw answers to this repository. It is public.
