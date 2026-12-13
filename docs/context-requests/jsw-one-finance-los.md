# Context request: JSW One Finance LOS

Use this file with the assistant that can read the office shared folder. Paste the master instruction first. Then paste one round at a time.

Ask the rounds in this order: Round 0, Round 5, Round 1, Round 2, Round 4, Round 3.

## Master instruction (paste first)

```
You help me write a public case study about the JSW One Finance lending origination system (LOS).
Read only the shared folder. Do not use outside knowledge.

Follow these rules for every answer:
1. Answer each question in 150 words or less. Use short sentences.
2. After each answer, write "Source:" and list the file paths you used.
3. Write "Sensitivity:" and give a tag.
   A = public or approved for external use.
   B = internal. Safe to share once abstracted.
   C = confidential. Do not share the content. Say only what the item is.
4. Write "Confidence:" and give High, Medium or Low.
5. If you cannot find the answer, write "NOT FOUND". Do not guess. Do not invent numbers.
6. Never include: names of customers, borrowers or partners; personal data;
   credentials; internal URLs or hostnames; credit thresholds, scorecard weights
   or pricing; raw code.
7. Give numbers with their date and unit. Give a range if the exact value is sensitive.
8. Write in plain markdown. One section per question.
9. When you quote my documents, copy my exact words. Put them in quotation marks. Do not rewrite them.

Confirm that you understand. Do not answer yet.
```

## Round 0: map the folder

1. List the top-level folders. For each folder, state its purpose in one line. Count the files by type.
2. Find the 15 most important documents about the LOS. Rank them. For each, give the path, title, date, owner and a one-line summary.
3. List the document types that exist: BRD, PRD, specs, architecture diagrams, API specs, Figma links, dashboards, release notes, decks, runbooks. Give the best example of each.

## Round 5: the AI-first build rhythm (ask this second)

The LOS was created through an AI-first build rhythm. These questions capture that rhythm. Ask them right after Round 0.

63. Describe the build rhythm from idea to release. List each stage with its inputs, its outputs and its owner. State how long one full cycle takes.
64. State how often the team ships. Give the cadence of sprints, build waves and releases, with dates for the last 6 months.
65. For each stage, state what AI does and what a person decides. Show it as a table.
66. List the artifacts the rhythm produces: spec, plan, contract, review notes, test results. Give one example path for each.
67. Describe the gates: pre-flight checks, human checkpoints and security review. State what blocks a release.
68. Take one feature with a clear result. Describe it step by step through the rhythm, with dates.
69. State how work splits between AI agents: roles, file lanes, hand-offs and how conflicts are resolved.
70. What went wrong in the first months? List each failure mode and its fix.
71. How did the rhythm change over time? Give each version and the reason for each change.
72. State the measured results of the rhythm: sessions, lines shipped, delivery accuracy, cost and rework ratio. Give the period and the source of each.
73. State what the team could not do before the rhythm and what it can do now. Give the evidence.
74. List the tools and models the rhythm uses. Give no keys and no internal URLs.
75. State the team size by phase. List the tasks people still do by hand, and why.

## Round 1: the problem, the context, the flows

**Problem and users**

4. Describe the lending process before the digital LOS. List each step, who did it, and which tools they used.
5. List the main pain points of that process. Cite the source for each.
6. State the business case for the digital LOS. State the target outcomes.
7. List each user persona (borrower, channel partner, vendor, sales, credit analyst, operations, risk). For each, list the main tasks.

**Scale and rules**

8. For each product (channel finance, vendor finance, term loan), state the customer type, the ticket-size range and the tenure range. Use ranges.
9. State the LOS volumes: applications per month, disbursements per month, active borrowers. Give the date of each figure.
10. List the regulatory rules that shape the design (RBI NBFC rules, KYC, digital lending guidelines, data protection). For each rule, name the design feature it drives.

**Flows**

11. For each product, describe the flow from lead to disbursement as numbered steps. Mark each step as automated, human-assisted or manual.
12. List all application states and the allowed transitions. Show them as a Mermaid state diagram.
13. Which steps are straight-through, with no human touch? Which steps need review? State the rule that decides this. Give no thresholds.
14. Describe how a credit decision is made. List the inputs, the rule layers, and the AI-assisted steps. Give no thresholds or weights.
15. List the 5 most important screens (borrower, partner, credit analyst). For each, state the purpose and the key elements. Give the Figma link or screenshot path.
16. List the exception paths: bureau timeout, KYC mismatch, e-sign failure, payment failure. For each, state what the system and the user do.

## Round 2: architecture and decisions

**Architecture**

17. Draw the system context as a Mermaid diagram. Show every system the LOS connects to. Label each arrow with direction and purpose.
18. List the lending API suite. For each API group, state its purpose and its consumers. Give no URLs or keys.
19. Describe the customer master. State the entities it holds, how it matches and deduplicates records, and which systems read and write it.
20. Describe how the LOS hands off to the LMS. State the mechanism (API, event or file), the data passed and the governance rules.
21. List the third-party integrations (bureau, KYC, e-sign, banking and payments, GST, account aggregator). For each, state the purpose, the integration style and the fallback.
22. State the technology stack, the hosting model and the data stores. Stay high level.
23. State the non-functional requirements: availability, latency targets, audit trail, security controls, data retention.
24. List each AI use case in the LOS. For each, state the input, the output, the human oversight and the guardrails.

**Decisions**

25. List the 8 most important product or architecture decisions in the specs or decision records. For each, state the context, the options considered, the choice, the reasons and the consequences.
26. Which components were built in-house, bought, or configured on a platform? State the reason for each.
27. Which decisions did the team change or reverse? State why.
28. What did the team choose not to build? State why.
29. List the known limitations and technical debt today.

## Round 3: execution, impact, disclosure

**Execution**

30. Show the program timeline. List the phases and major releases with month-level dates.
31. State the team size and the roles by phase. Give counts. Give no names.
32. State who decided what: product, engineering, credit, risk, business. Give examples of product decisions.
33. List the features and releases shipped. Group them by theme. Use the release notes or the change log.
34. Describe how the team plans, specifies, reviews and releases work. Include the AI development harness: the stages, the gates and the artifacts it produces.

**Impact**

35. List every metric the team tracks for the LOS (turnaround time, approval rate, straight-through rate, drop-off, uptime, cost per application, and others). For each, state the definition, the baseline, the current value, the period and the source dashboard or report.
36. State the turnaround time from application to disbursement, before and after the digital LOS. Give the source.
37. State the share of applications that are processed straight-through. Give the period.
38. State disbursement volume, AUM and borrower counts by quarter. Mark which figures appear in external material.
39. State the asset-quality metrics that exist (approval rate, delinquency). Tag them. Do not give values that are tagged C.
40. List the claims about the LOS in management decks or board updates. For each, state the source.
41. List any quotes or written feedback from users, partners or management. Give the source. Give no names.

**Disclosure**

42. List the company policies about publishing or sharing work externally (confidentiality, external content, social media). Give the document title and date.
43. List the names and terms that must not appear in public material (customers, partners, vendors, internal system names).
44. For every answer above, list the items that are tag A. List the items that are tag B and how to abstract each one.

## Round 4: the LOS vision and the diagrams

**Vision**

45. Find the LOS vision document. Give the path, title, date and owner.
46. Summarize the vision in 150 words: the goal, the principles and the time horizon.
47. List the pillars or themes of the vision. For each, state the problem it solves and the target state.
48. For each pillar, show the current state and the target state side by side.
49. Which parts of the vision have shipped? Which are in progress? Which are planned? Mark each one.
50. State the main assumptions and risks in the vision.
51. Which parts of the vision are approved for external use? State who approved them and when.

**Diagrams**

52. List every diagram in the folder. Give the path, the title, the type (context, flow, sequence, state, data model, deployment, journey), the tool (Figma, draw.io, PowerPoint, Mermaid, image) and the last update.
53. Choose the 10 clearest diagrams for a reader outside the company. For each, state what it shows and why it is clear.
54. For each chosen diagram, list the labels that must not appear in public material.
55. Export each chosen diagram as a source file (SVG, Mermaid or draw.io XML) if the tool allows it. State where the exports are.

**Formats: Mermaid, HTML and the deck**

56. For the vision HTML file, give the path and the size. State whether it is one self-contained file. List every external script, stylesheet, font and image it loads.
57. List every internal URL, hostname, name and block of embedded data in the vision HTML.
58. Describe the structure of the vision HTML: the sections, the headings and the interactive elements (tabs, toggles, charts). State what each interaction shows.
59. Find the vision deck. Give the path, title, date and slide count. Give a slide-by-slide outline: the title and the 3 key points of each slide.
60. State which sections repeat across the HTML and the deck. State which differ. State which version is the latest.
61. For every Mermaid diagram, paste the source text. State the diagram type and the file it came from.
62. For every other HTML artifact, give the path, the purpose and the dependencies. State whether it needs live data.

## How to send the answers to Claude

- Send only tag A items and abstracted tag B items.
- Paste the answers in the chat, one round at a time.
- Send diagram exports as files in the chat, or paste the Mermaid text. Send only the ones tagged A or B.
- Do not commit raw answers to this repository. It is public.
- Keep the metric table and the employer approval record in a private note.
