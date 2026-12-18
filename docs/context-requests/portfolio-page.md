# Context request: portfolio page (template)

Use this template to collect source material for any work-experience page page under `content/portfolio/products/`. It is for JSW One MSME, Marsh and AutoO2. JSW One Finance has its own pack: `jsw-one-finance-los.md`.

The structure it serves is in `docs/portfolio-page-structure.md`. The voice is in `docs/portfolio-voice.md`.

This template asks only about how the product was built, how it works at a high level, and your part in it. It does not ask for sensitive, corporate, regulatory or investor material.

## How to use it

1. Pick the product. Copy its values from the table.
2. Paste the master instruction. Replace the three bracketed values.
3. Ask Rounds 0 to 6 in order, one at a time.
4. Ask the product block for your product (J, M or A).
5. Answer Part 2 yourself, in this chat.

| Product | [PRODUCT] | [COMPANY] | [PERIOD] | Run it where |
|---|---|---|---|---|
| JSW One MSME | JSW One MSME (jswonemsme.com), a B2B marketplace for MSMEs | JSW One Platforms | November 2021 to April 2024 | The office shared folder |
| Marsh | BenefitsCircle and QoverPro | Marsh | November 2019 to November 2021 | Your own archives. Use only material you are free to share. |
| AutoO2 | AutoO2, a motor insurance claims platform | AutoO2 (Carmenta Solutions) | June 2015 to April 2018 | Your own archives and the company drive |

## Master instruction (paste first)

```
I am Aakash Aggarwal. "I" and "me" mean me.
You help me write a public work-experience page about [PRODUCT] at [COMPANY], [PERIOD].
Read only the folder I gave you. Do not use outside knowledge.

Out of scope. Do not open, quote or summarize any document that is mainly about:
- regulation or compliance (RBI, IRDAI, KYC, audit, legal, data protection)
- credit policy, underwriting rules, pricing models or risk models
- financial results, volumes, portfolio, valuation or fundraising terms
- board, management or investor material
- customers, borrowers, partners, vendors, policyholders or any personal data
- security reviews, credentials or access
- contracts, pricing, HR or compensation
If a document is mainly about these topics, skip it. Do not mention it.

Follow these rules for every answer:
1. Answer each question in 150 words or less. Use short sentences.
2. After each answer, write "Source:" and list the file paths you used.
3. Write "Confidence:" and give High, Medium or Low.
4. If you cannot find the answer, or the answer is out of scope, write "NOT FOUND". Do not guess. Do not invent numbers.
5. Describe systems and organizations by their role. Do not use customer, partner or vendor names. Do not use internal hostnames, URLs, keys or code.
6. Give a number only with its date and unit.
7. When you quote my documents, copy my exact words. Put them in quotation marks. Do not rewrite them.
8. Write in plain markdown. One section per question.

Confirm that you understand. Do not answer yet.
```

## Round 0: map the folder

1. List the top-level folders. For each folder, state its purpose in one line. Count the files by type.
2. Find the 15 most important documents about how [PRODUCT] was built and how it works. Skip out-of-scope documents. Rank them. For each, give the path, title, date and a one-line summary.
3. List the document types that exist: specs, architecture diagrams, Figma links, release notes, decks, runbooks. Give the best example of each.

## Round 1: the problem and the users

4. Describe the process before [PRODUCT] in plain steps. State who did each step. Give no numbers.
5. List the main pain points of that process. Cite the source for each.
6. State why the team built [PRODUCT]. State the goal in plain words. Skip financial targets.
7. List each user persona. For each, list the main tasks.
8. State the scope of [PRODUCT]: what it covers and what it does not cover.

## Round 2: how it works

9. Describe the main flows end to end as numbered steps. Mark each step as automated, human-assisted or manual. Skip rules, thresholds and checks.
10. List the states of the main record (order, application, claim or policy) and the allowed transitions. Show them as a Mermaid state diagram.
11. List the 5 most important screens. For each, state the purpose and the key elements. Give the Figma link or screenshot path.
12. Describe how the flow handles a failed step in general terms: retry, manual review or stop.
13. Which steps are straight-through, and which need a person? Describe this in general terms. Give no thresholds.
14. List the notifications and messages the product sends. State the trigger of each. Give no message text that names a person or a company.

## Round 3: how it was built

If the team did not use AI, describe the method it used.

15. Describe how the team built [PRODUCT], from idea to release. List the stages, the artifacts and the owner of each. State how long one cycle took.
16. State how often the team shipped. Give the cadence, with dates, for one year.
17. List the artifacts the team produced: specs, plans, review notes, test results. Give one example path for each.
18. Describe the gates before a release. State what blocked a release.
19. Take one feature with a clear result. Describe it step by step, with dates.
20. List the features and releases shipped. Group them by theme. Use the release notes or the change log.
21. List the 8 most important product or architecture decisions. For each, state the context, the options considered, the choice, the reasons and the consequences. Skip decisions driven mainly by regulation, credit policy or risk.
22. Which components were built in-house, bought or configured on a platform? State the reason for each.
23. Which decisions did the team change or reverse? State why.
24. What did the team choose not to build? State why.
25. What went wrong along the way? List each failure and its fix.
26. List the known limitations and technical debt in general terms.
27. State the team roles and the rough team size by phase.

## Round 4: architecture

28. Draw the system context as a Mermaid diagram. Name each system by its role. Label each arrow with direction and purpose.
29. List the main components. For each, state its responsibility.
30. Describe the integrations by role and by style (API, event or file). Skip vendor names, checks and compliance.
31. Describe the main data entities in general terms.
32. State the technology stack at a high level: languages, frameworks and the kind of hosting.

## Round 5: my part

33. List the layers of the stack that my work touched: screens, APIs, data model, workflow, integrations, tests and release. For each layer, list the main components.
34. Use the commit history, the tickets and the documents. State the areas where I authored changes, with counts by month. Give no code.
35. List the specs, design documents and decision records that I wrote. Give the path and the title.
36. List the design decisions that I made. For each, state the options considered and the reasons.
37. State what I did by hand, and what the team or the tools did.
38. Which part of the work was the hardest? State why, and how it was solved.
39. List the roles of the people I worked with. Give no names.

## Round 6: diagrams and what comes next

40. List every diagram in the folder. Give the path, the title, the type (context, flow, sequence, state, journey), the tool (Figma, draw.io, PowerPoint, Mermaid, HTML, image) and the last update.
41. Choose the 10 clearest diagrams for a reader outside the company. For each, state what it shows and why it is clear.
42. For every Mermaid diagram that you chose, paste the source text.
43. For every HTML artifact that you chose, give the path, the purpose and the dependencies. State whether it needs live data.
44. For each chosen diagram, list the labels that must not appear in public material.
45. Is there a vision, roadmap or next-steps document for [PRODUCT]? Summarize its principles in 100 words. Skip targets, financials and dates.

## Product block J: JSW One MSME

Ask this after Round 6.

J1. Describe the order-creation-and-checkout (OCC) flow as numbered steps, from opportunity to payment confirmation. Mark the pre-order steps (Salesforce) and the post-order steps (ERP).
J2. Describe how the order engine connects to Salesforce CRM and to ERP. State the sequence of calls, the style (API, event or file) and what each system owns. Name the systems by role.
J3. Describe the assisted and the straight-through order-booking flows. State what is the same and what differs. State in general terms how an order takes each path.
J4. Describe the discounts and cashbacks engine in general terms: the concepts, how it attaches to pricing and how an offer is set up. Give no rates and no customer terms.
J5. Describe how the catalogue and pricing system feeds the order flow. State the tradeoffs the team made. Give no prices.
J6. List the funnel features by theme: direct plant ordering, automated order confirmation, customer notifications, marketing automation, deals and discounts, shipment tracking and WhatsApp Business. For each theme, state the problem it solved and the decision behind it.
J7. Describe ledger-based credit offset in general terms: where it sits in the OCC flow and how it works with payment reconciliation. Skip credit policy and limits.
J8. Describe the technical documentation repository that I built: its structure and how the teams used it.

## Product block M: Marsh

Ask this after Round 6.

M1. Describe how a partner program went from proposition to live, in steps. Use one program as the example. Name it by role, for example "a travel marketplace".
M2. Describe how QoverPro embeds cover in a partner's product: the entry points, the user journey and the hand-offs. Skip regulatory steps.
M3. Describe the BenefitsCircle e-insurance website: the main journeys for an employee and for an employer. Give the screens.
M4. Describe the three chatbot use-cases: the purpose, the flow and how each was built. Give no customer data.
M5. List the client-facing propositions: pet, trip protection, renters, EV charging station, cyber and personal accident. For each, state the problem, the customer and the product decision behind it. Skip pricing and underwriting.
M6. Describe the platform stack that I owned: the components, and what a new program needed to go live.
M7. Describe the one program that ran on an in-house platform. State how its build differed from the other programs.
M8. Describe the Digital Influencers cohort: what it was and what I contributed.

## Product block A: AutoO2

Ask this after Round 6.

A1. Describe the two product lines: the consumer marketplace and the enterprise claims stack. State who bought each one and why.
A2. Describe the photo-driven claim flow from the vehicle owner's side and from the insurer's side. Give the steps and the screens.
A3. Describe in general terms how ARAS and Claims Cloud assess damage: the inputs, the steps and where a person decides. Skip model details and insurer rules.
A4. Describe the repair auction in steps: how a job is published, the bids, the award and the insurer's final say. State the design choices and the reasons.
A5. Describe how the workshop network was recruited, onboarded and rated. Give the steps and the criteria in general terms.
A6. Describe the web app and the API: what each offered, and how an insurer integrated.
A7. Describe the change of focus between the two product lines. State the reasons and the evidence.
A8. List the milestones with month-level dates: first prototype, launch, 500+ workshops, pre-seed, the claims mandates and the grant. Skip investor terms and financials.
A9. State the founding team roles and the rough size by phase.

## Part 2: the Portfolio index page

You answer these yourself, in this chat. Do not ask an assistant. They set the page that frames all four work-experience pages.

P1. Who must the Portfolio page convince? Choose up to two: hiring leader, CTO, founder, investor, client, peer.
P2. What role or engagement do you want the page to bring you?
P3. What three things should a reader remember after one minute?
P4. In what order should the four work-experience pages appear, and why?
P5. Give a one-line pitch for each work-experience page, in your own words.
P6. What from VIP Industries or the earlier roles should the page show, or leave out?
P7. Which numbers are already public? List each with a source link.
P8. What other proof can the page link to: talks, articles, repositories (astack, gatsby), awards? List each with a link.
P9. What do you not want on the page?

## How to send the answers to Claude

- Paste the answers in the chat, one round at a time.
- Read each answer before you send it. Remove anything you do not want to share.
- Send diagram exports as files in the chat, or paste the Mermaid text.
- Do not commit raw answers to this repository. It is public.
- Keep the approval record for publishing in a private note.
