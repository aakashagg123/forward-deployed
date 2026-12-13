# Context request: JSW One Finance LOS

Use this file with the assistant that can read the office shared folder. Paste the master instruction first. Then paste one round at a time.

Ask the rounds in this order: Round 0, 1, 2, 3, 4.

This pack asks only about how the LOS was built, how it works at a high level, and its vision. It does not ask for sensitive, corporate or regulatory material.

## Master instruction (paste first)

```
You help me write a public case study about how we built the JSW One Finance
lending origination system (LOS) with an AI-first build rhythm.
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

Follow these rules for every answer:
1. Answer each question in 150 words or less. Use short sentences.
2. After each answer, write "Source:" and list the file paths you used.
3. Write "Confidence:" and give High, Medium or Low.
4. If you cannot find the answer, or the answer is out of scope, write "NOT FOUND". Do not guess. Do not invent numbers.
5. Describe systems by their role. Do not use customer, partner or vendor names. Do not use internal hostnames, URLs, keys or code.
6. Give a number only with its date and unit.
7. When you quote my documents, copy my exact words. Put them in quotation marks. Do not rewrite them.
8. Write in plain markdown. One section per question.

Confirm that you understand. Do not answer yet.
```

## Round 0: map the folder

1. List the top-level folders. For each folder, state its purpose in one line. Count the files by type.
2. Find the 15 most important documents about how the LOS was built and how it works. Skip out-of-scope documents. Rank them. For each, give the path, title, date and a one-line summary.
3. List the document types that exist: specs, architecture diagrams, Figma links, release notes, decks, runbooks. Give the best example of each.

## Round 1: the AI-first build rhythm

4. Describe the build rhythm from idea to release. List each stage with its inputs, its outputs and its owner. State how long one full cycle takes.
5. State how often the team ships. Give the cadence of sprints, build waves and releases, with dates for the last 6 months.
6. For each stage, state what AI does and what a person decides. Show it as a table.
7. List the artifacts the rhythm produces: spec, plan, contract, review notes, test results. Give one example path for each.
8. Describe the gates: pre-flight checks, human checkpoints and review steps. State what blocks a release.
9. Take one feature with a clear result. Describe it step by step through the rhythm, with dates.
10. State how work splits between AI agents: roles, file lanes, hand-offs and how conflicts are resolved.
11. What went wrong in the first months? List each failure mode and its fix.
12. How did the rhythm change over time? Give each version and the reason for each change.
13. State the measured results of the rhythm: sessions, lines shipped, delivery accuracy, cost and rework ratio. Give the period and the source of each.
14. State what the team could not do before the rhythm and what it can do now. Give the evidence.
15. List the tools and models the rhythm uses. Give no keys and no internal URLs.
16. State the team roles and the rough team size by phase. List the tasks people still do by hand, and why.

## Round 2: the problem and how it works

17. Describe the lending process before the digital LOS in plain steps. State who did each step. Give no numbers.
18. List the main pain points of that process. Cite the source for each.
19. List each user persona (borrower, channel partner, vendor, sales, credit analyst, operations). For each, list the main tasks.
20. For each product (channel finance, vendor finance, term loan), describe the flow from lead to disbursement as numbered steps. Mark each step as automated, human-assisted or manual. Skip rules, thresholds and checks.
21. List the application states and the allowed transitions. Show them as a Mermaid state diagram.
22. Which steps are straight-through, with no human touch? Which steps need review? Describe this in general terms. Give no thresholds.
23. List the 5 most important screens (borrower, partner, analyst). For each, state the purpose and the key elements. Give the Figma link or screenshot path.
24. Describe how the flow handles a failed step in general terms: retry, manual review or stop. Skip verification, bureau and compliance checks.

## Round 3: architecture and decisions

25. Draw the system context as a Mermaid diagram. Name each system by its role. Label each arrow with direction and purpose.
26. List the lending API suite by group. For each group, state its purpose and its consumers. Give no URLs or keys.
27. Describe the customer master in general terms: what it holds, which systems read it and which write it.
28. Describe how the LOS hands off to the LMS: the mechanism (API, event or file) and the data passed in general terms.
29. State the technology stack at a high level: languages, frameworks and the kind of hosting.
30. Where does AI sit in the product? List each use case in one line, with the human oversight around it. Skip anything about credit decisions.
31. List the 8 most important product or architecture decisions in the specs or decision records. For each, state the context, the options considered, the choice, the reasons and the consequences. Skip decisions driven mainly by regulation, credit policy or risk.
32. Which components were built in-house, bought or configured on a platform? State the reason for each.
33. Which decisions did the team change or reverse? State why.
34. What did the team choose not to build? State why.
35. List the known limitations and technical debt in general terms.

## Round 4: the vision and the diagrams

**Vision**

36. Find the LOS vision document. Give the path, title, date and owner.
37. Summarize the vision in 150 words: the goal and the principles. Skip targets, financials and dates.
38. List the pillars of the vision. For each, state the problem it solves and the target state.
39. For each pillar, show the current state and the target state side by side.
40. Which parts of the vision have shipped? Which are in progress? Mark each one. Skip planned items.
41. Describe the structure of the vision HTML: the sections, the headings and the interactive elements. State what each interaction shows.
42. List every external script, stylesheet, font and image that the vision HTML loads. State whether it is one self-contained file.
43. Find the vision deck. Give the path, title, date and slide count. Give a slide-by-slide outline: the title and the 3 key points of each slide. Skip slides about financials, targets and plans with dates.

**Diagrams**

44. List every diagram in the folder. Give the path, the title, the type (context, flow, sequence, state, journey), the tool (Figma, draw.io, PowerPoint, Mermaid, HTML, image) and the last update.
45. Choose the 10 clearest diagrams for a reader outside the company. For each, state what it shows and why it is clear.
46. For every Mermaid diagram that you chose, paste the source text.
47. For every HTML artifact that you chose, give the path, the purpose and the dependencies. State whether it needs live data.
48. For each chosen diagram, list the labels that must not appear in public material.

## How to send the answers to Claude

- Paste the answers in the chat, one round at a time.
- Read each answer before you send it. Remove anything you do not want to share.
- Send diagram exports as files in the chat, or paste the Mermaid text.
- Do not commit raw answers to this repository. It is public.
- Keep the approval record for publishing in a private note.
