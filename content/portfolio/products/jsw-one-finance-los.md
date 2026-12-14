---
collapse: mobile
description: "Case study: how six people and AI agents built a configurable loan origination platform at JSW One Finance, with spec-driven development."
---

# JSW One Finance — lending origination platform

*A configurable loan origination platform, built by six people and AI agents.*

**Role:** SPM (AI), product lead and full-stack builder (FSB) · **Company:** JSW One Finance (JOFL) · **Timeline:** November 2024 – present

JOFL's loan origination system (LOS) takes an MSME loan case from lead to sanction. Six of us built it, with AI agents working alongside: me as product lead, one Principal Engineer, two backend engineers, one frontend engineer and one QA engineer.

<!-- TODO(Aakash): say whether the team size changed over time. -->

This page covers what the platform is, what I built, and how we build: a spec-driven approach that changed how we make enterprise software. It then walks through five technical problems that shaped the design. Each problem has a solutioning note with a diagram you can click through.

## 1. The platform

The LOS is a configurable platform for MSME lending. Product teams configure journeys, forms, access rules and credit memo formats, and a new product needs no new code. It supports two product lines: a term loan against property journey and a channel finance journey.

Six groups use it: relationship managers, credit analysts, credit managers, approvers, operations staff, and the admins who configure products. Behind the screens it connects to a workflow engine, an identity and sign-in broker, and customer data and verification services. A loan management system takes over after sanction.

```mermaid
flowchart LR
  %% title: The LOS and what it connects to
  %% caption: Figure 1. The platform sits between its users and four kinds of system. Select a box to see what it connects to.
  %% mode: select
  %% info LOS: Product teams configure journeys, forms, access rules and credit memo formats here.
  %% info WF: Carries each case through its workflow stages.
  %% info ID: Staff sign in with corporate credentials through Keycloak. It is live.
  %% info DV: The external data and checks a case needs while it is assessed.
  %% info LMS: Takes over the loan after sanction.
  U["Relationship managers,<br/>analysts, credit managers,<br/>approvers, operations"] --> LOS
  A["Admins and<br/>product configurators"] --> LOS
  LOS["<b>Loan origination platform</b><br/>web app · configurator ·<br/>queries · credit memo"]
  LOS --> WF["Workflow engine"]
  LOS --> ID["Identity and<br/>sign-in broker"]
  LOS --> DV["Customer data and<br/>verification services"]
  LOS --> LMS["Loan management system<br/>(after sanction)"]
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef purple fill:#e1d5e7,stroke:#9673a6
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef yellow fill:#fff2cc,stroke:#d6b656
  class U,A blue
  class LOS orange
  class WF yellow
  class ID purple
  class DV,LMS green
```

## 2. OKRs in my PRD

I wrote the product requirements document (PRD) for the term loan workflow. Its goals table sets five objectives, and I kept to them while we built.

| Goal | Objective | What success looks like |
|---|---|---|
| Operational efficiency | Cut credit turnaround time from lead to sanction | A shorter average time from lead to sanction after launch |
| Data quality | Remove manual spreading errors | The system computes all financial spreading, and no analyst edits a formula in production |
| Audit readiness | Make every loan file audit-ready | Each sanctioned application has a complete, system-generated audit trail before disbursement |
| Scale | Support portfolio growth | The platform handles a growing number of live applications without slowing down |
| Borrower experience | Answer borrower queries faster | Borrowers get a stage-wise notification soon after each status change |

<!-- TODO(Aakash): the PRD sets numeric targets (time, percentages). They are removed here. Decide whether to publish them. The sources do not say this was a formal OKR cycle, so the heading says "in my PRD". -->

## 3. The full-stack builder work I did

FSB is the team's name for a product role that runs from strategy to shipped detail. On the LOS it meant working at every layer of the stack.

| Layer | What I built |
|---|---|
| Product and spec | PRDs, specs, user stories and test cases. I am the named author. |
| Workflow | Stage models for the workflow engine, and a spec for a workflow designer. |
| API and middleware | The design of the API registry, and the routes behind it. |
| Data model and graphs | Data model migrations, and a generated knowledge graph. |
| Identity and access | The access-rule design and the credential-management PRD. A teammate built the sign-in integration. |
| Screens | The design system, the visual contracts and the mockups. |
| Tests and release | Unit, end-to-end and backend tests, the merge gate and the git hooks. |

AI agents did the bulk of the file-level implementation, working in parallel. A no-code tool built the first scaffold, and an agent wrote the postmortem on four broken flows. I wrote the 15 core invariants, designed the architecture and the process, and approved every merge. I also tested in a real browser, which caught the four flows that passed green tests.

## 4. How we build: spec-driven development

Agents build fast, and they build whatever a prompt implies. Early on we gave them loose prompts. Column counts, field wiring and UX drifted from what we meant, and nobody could say where the drift began. That pushed us to change the unit of work. A task now starts as an approved spec, becomes an approved plan, and only then becomes a build. A person approves at every step.

> **Patch the harness, not the prompt.**

That is the team's rule. When an agent gets something wrong, we change the harness around it: the spec template, a lint rule, a hook or a gate.

### The thinking behind it

Four facts shaped the design. A single change has a large blast radius. Parallel agents collide on shared files. Rules written as prose get skipped under load. Green tests showed that a screen rendered, and they did not show that it worked. Each fact became a rule: a blast-radius table in every plan, one writer per shared file, rules as lint rules and hooks, and a real-backend check before merge.

We tried two simpler routes first. A prompt the orchestrator wrote for itself failed. A spec without a plan hid the change surface. The route that held was an approved spec, then an approved plan with a blast-radius table, then dispatch.

### How it differs from a typical build

A typical enterprise build passes work from a PRD to tickets, from tickets to engineers, and from engineers to a release board. Each hand-off adds waiting and loses detail. Our rhythm keeps the steps and changes who does the work. AI agents produce each artifact, and a person approves it before the next step starts.

| Step | Typical build | Our way |
|---|---|---|
| Specify | PRD, tickets and meetings | AI drafts the spec and a person approves it. A prompt the orchestrator wrote for itself does not count. |
| Plan | Estimate and assign | AI writes the plan: a high-level design, a per-file design and a blast-radius table. A person approves it, after a budget is declared. |
| Build | Engineers work in parallel | AI workers build in waves, and each shared file has one writer. A person starts each wave with a new message. |
| Review | Peer code review | Two independent AI judges review, one for correctness and one for taste. The rules are lint rules and hooks. |
| Release | Test, QA and a release board | AI runs the tests, the screenshots and the real-backend checks. A person alone approves the merge to main. |

### One cycle, with the gates

```mermaid
flowchart TB
  %% title: One cycle of the build rhythm
  %% caption: Figure 2. One cycle, from discovery to merge. The yellow boxes are the human gates. Press Next step to walk through it.
  %% mode: steps
  %% info C: Nothing is planned until a person approves the spec.
  %% info D: The blast-radius table lists every file a change can touch.
  %% info F: Each shared file has one writer, so parallel workers cannot collide.
  %% info G: A screenshot shows that a screen rendered. The real-backend check shows that it works.
  %% info H: Compares each changed file with the spec.
  %% info I: A person alone approves the merge to main.
  A["Discovery"] --> B["Spec"]
  B --> C("A person approves the spec")
  C --> D["Plan<br/>high-level design · per-file design ·<br/>blast-radius table"]
  D --> E("A person approves the plan")
  E --> F["Build in waves<br/>one writer per file"]
  F --> G["Gates<br/>types · tests · screenshots ·<br/>real-backend check"]
  G --> H["Spec-adherence check"]
  H --> I("A person approves the merge")
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef yellow fill:#fff2cc,stroke:#d6b656
  classDef green fill:#d5e8d4,stroke:#82b366
  class A,B,D blue
  class F,G,H green
  class C,E,I yellow
```

Eleven gates run along the way: spec approval, plan approval, preflight, a declared budget, a hard stop between waves, the two-judge review, the spec-adherence check, screenshots, the real-backend action check, the test baseline comparison and human merge approval. The team's rule for screenshots is short: no screenshots, no merge.

### Keeping the build honest

A spec has twenty sections. They run from a changelog and a reviewer matrix, through functional requirements, acceptance criteria and error handling, to risks, open questions, test cases and an appendix. Each test cites an acceptance criterion, and the spec-adherence matrix compares each changed file with the spec. That is how we catch drift.

```mermaid
flowchart LR
  %% title: How we catch drift from the spec
  %% caption: Figure 3. Tests and the adherence matrix both trace back to the approved spec, and both feed the merge gate. Press Next step to follow it.
  %% mode: steps
  %% info S: The acceptance criteria are the fixed point everything else cites.
  %% info T: Each test cites one acceptance criterion.
  %% info X: Compares each changed file with the spec.
  %% info G: Passes only when tests and the matrix both agree with the spec.
  S["Approved spec<br/>acceptance criteria"] --> T["Tests<br/>each cites a criterion"]
  S --> X["Spec-adherence matrix"]
  F["Changed files"] --> X
  T --> G["Merge gate"]
  X --> G
  G --> H("A person approves")
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef yellow fill:#fff2cc,stroke:#d6b656
  class S blue
  class T,X green
  class F orange
  class G orange
  class H yellow
```

### What it produced

Take application assignment, which we built in August 2026. The plan had four waves with at most three workers each. Wave 1 built the data table. Wave 2 built the routes and the client. Wave 3 built the store and the dashboard screens, and its live check compared the screens with the mockups. One row deviated, because seed data was missing.

The build leaves numbers behind, and each one comes from the repo.

| Build evidence | Value |
|---|---|
| AI-assisted sessions | 360+ over 131 days |
| Production code shipped | 560K+ lines |
| Delivery accuracy | From an unguided 82% to a sustained 90%+ |
| Feature-to-fix commit ratio | 4.5:1 |
| Project instruction file | 499 lines down to 126 |
| Agent-team skill file | 3,309 lines down to 252 |
| Contract tests | 8 tests, 29 assertions, all passing |
| Custom lint rules | 20 |
| End-to-end specs | 83 |

The harness also taught us a hard lesson. Four core flows shipped broken behind clean type checks, green tests and screenshots. A screenshot shows that a screen rendered, and nothing more. That failure produced the real-backend check, which now runs before every merge.

### Who built it

Both of us. I designed the process and added a rule after each failure. Agents wrote much of the code. A multi-task sprint cannot start without both approved artifacts.

## 5. Key technical challenges

Five problems shaped the platform. Each row links to its solutioning note below.

| Challenge | The problem | What we did |
|---|---|---|
| [Keycloak users](#note-1-keycloak-users) | The early LOS had no login gate, so access rules could not be tested. | Added an open-source identity broker linked to corporate sign-in, with a deny-by-default access engine. |
| [Application assignment](#note-2-application-assignment) | New cases piled onto the first active user in each role. | Assigned owners round-robin within a zone, and kept every owner change as a new row. |
| [CAM](#note-3-cam) | Credit managers rebuilt the memo by hand. | Built the memo from case data, with a versioned template and an approval gate for AI text. |
| [API middleware](#note-4-api-middleware) | Every outside check had its own format and failure mode. | Put one entry point and a registry in front of all of them. |
| [Query management](#note-5-query-management) | Queries had muddled states, and assignees could close their own. | Gave queries one lifecycle with one owner. |

## 6. Solutioning notes

Each note follows the same shape: the problem, the constraints, the options and the choice, how it works, who built it, and the result. Select a box in a diagram to see what it connects to. Use the step buttons to walk through a flow.

### Note 1: Keycloak users

*The problem.* The early LOS had no login gate. Anyone could switch to any role, so we could not test the access rules.

*The constraints.* Staff already had corporate accounts. The browser must hold no credentials. Six fixed roles gate the actions at each stage, and access is denied by default.

*Options and choice.* The first step was a mock named-user login, which I specified. We looked at two other identity products. One needs three services, and the other has a smaller ecosystem of custom flows. We chose Keycloak, an open-source identity broker, because it needs one deployment and links directly to the corporate directory.

*How it works.* The six roles are admin, approver, credit manager, ops, analyst and RM. The token carries the role. The access engine maps role, product, stage and action to allow or deny, and with no policy it denies.

```mermaid
flowchart TB
  %% title: Sign-in and the access check
  %% caption: Figure 4. Sign-in through the identity broker, then the access check. Press Next step to follow one login.
  %% mode: steps
  %% info K: An open-source identity broker, linked to the corporate directory. It sends staff to corporate sign-in and takes them back with a code.
  %% info D: Corporate sign-in with MFA happens here. The browser holds no credentials.
  %% info M: The six roles are admin, approver, credit manager, ops, analyst and RM.
  %% info A: Maps role, product, stage and action to allow or deny. With no policy, it denies.
  U["Staff user"] --> L["Login page"] --> K["Identity broker"]
  K --> D["Corporate sign-in and MFA"]
  D -->|"code, PKCE"| C["Callback"] --> T["Access token"]
  T --> M["Highest role in the token"] --> S["Session: user and role"]
  S --> A["Access engine<br/>role · product · stage · action"]
  A -->|"policy permits"| OK["Allowed"]
  A -->|"no policy"| NO["Denied"]
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef purple fill:#e1d5e7,stroke:#9673a6
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef red fill:#f8cecc,stroke:#b85450
  class U,L,C,M,S blue
  class K,D,T purple
  class A orange
  class OK green
  class NO red
```

*Who built it.* Both of us. I wrote the access-rule decision records and the login specs. A teammate built the broker integration.

*The result.* Keycloak sign-in is live. Staff sign in with corporate credentials, and MFA is part of the design.

<!-- TODO(Aakash): add groups and provisioning if you want them. The sources did not cover them. -->

### Note 2: Application assignment

*The problem.* New cases piled onto the first active user in each role. Later we counted load across all work, and secondary users had no way to pick up a case.

*The constraints.* Each role has one owner per application. Admin and ops never own cases. Assignment never blocks the case, the engine stays a pure module, and owner history is kept.

*Options and choice.* We rejected random, alphabetical and manual assignment. We chose round-robin within a zone, because the design says assignment must never block. A zone with no enabled users falls back to the full role pool.

*How it works.* A city maps to a zone. For each role, the engine picks the next enabled user in that zone. Reassignment appends a row and never edits one.

```mermaid
flowchart TB
  %% title: How an application gets an owner
  %% caption: Figure 5. From a new application to an owner, then to a reassignment. Press Next step to follow one case.
  %% mode: steps
  %% info B: Each city maps to a zone.
  %% info D: The fallback when a zone has no enabled users.
  %% info E: Picks the next enabled user in the zone, for each role.
  %% info F: One owner per role per application. The history is kept.
  %% info I: Reassignment appends a row and never edits one.
  A["Application created"] --> B["City to zone"]
  B --> C["For each role:<br/>enabled users in the zone"]
  C -->|"zone is empty"| D["Full role pool"]
  C --> E["Next user,<br/>round-robin"]
  D --> E
  E --> F["Owner row written"]
  F --> G["Secondary user<br/>self-assigns"]
  F --> H["Admin<br/>reassigns"]
  G --> I["New row appended"]
  H --> I
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef yellow fill:#fff2cc,stroke:#d6b656
  class A,B,C blue
  class D yellow
  class E orange
  class F,I green
  class G,H blue
```

*Who built it.* Both of us. I wrote the decision records and the specs, and an agent-team run built the owners feature.

*The result.* Assignment is automatic when a case is created, and it stays fair over time. Self-assignment follows a stage-eligibility rule in the channel finance product.

### Note 3: CAM

The CAM is the credit appraisal memorandum, the document a credit manager prepares for approval.

*The problem.* A credit manager rebuilt the memo by hand from a static template. Some sections had no data source.

*The constraints.* One engine serves many products. Admins change the template without a deploy, and live applications keep the template version they started with. Values from earlier stages show read-only. AI text needs an approval gate.

*Options and choice.* We chose one template with conditional sections over one template per proposal type. AI runs per section, with approval, rollback and an append-only audit. The memo reads upstream data when it renders and never copies it. The template only declares a slot for rules logic, so the CAM stays a presentation and narrative artifact.

*How it works.* The memo draws on sales data, bank statement analysis, tax and bureau data, financial statements and uploaded documents. The credit manager owns the draft stage, which has five tabs: Credit workbench, Annexures, Documents, CAM preview and Executive summary.

```mermaid
flowchart LR
  %% title: How the CAM draft is assembled
  %% caption: Figure 6. Earlier stages, a versioned template and approved AI sections feed one pre-filled draft. Press Next step to follow the build.
  %% mode: steps
  %% info A: Sales data, bank statement analysis, tax and bureau data, financial statements and uploaded documents.
  %% info B: Maps data from earlier stages into memo fields. The memo reads it at render time and never copies it.
  %% info T: Admins change the template without a deploy. Live applications keep their version.
  %% info L: AI runs per section, with approval, rollback and an append-only audit.
  %% info C: The credit manager fills only the gaps.
  A["Earlier stages"] --> B["Field mapping<br/>registry"]
  T["Versioned<br/>template"] --> B
  B --> C["Pre-filled<br/>draft"]
  L["Approved<br/>AI sections"] --> C
  M["Credit manager<br/>inputs"] --> C
  C --> P["Preview and<br/>summary"]
  C --> S["Submit for<br/>approval"]
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef purple fill:#e1d5e7,stroke:#9673a6
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef yellow fill:#fff2cc,stroke:#d6b656
  class A,M blue
  class T yellow
  class B purple
  class L purple
  class C orange
  class P,S green
```

*Who built it.* Both of us. I wrote the decision records and the specs, and an agent-team cycle built the CAM draft.

*The result.* The draft pre-fills from earlier stages, and the credit manager fills only the gaps. Admins can version the template.

### Note 4: API middleware

*The problem.* A loan file needs many outside checks. Each source has its own format and its own way of failing.

*The constraints.* There are many sources. Dev and demo must run without live calls. Parsers must never throw, live calls use HTTPS only, and parallel workers must not collide in shared files.

*Options and choice.* We rejected screen-by-screen calls, because they drift apart. We chose one entry point and a registry that holds a parser and a mock for each API type. The registry also holds each API's timeout, retry count and mock flag.

*How it works.* The design retries with backoff on server errors and timeouts, and fails at once on client errors. A parse error keeps the raw response and shows an error. To add an API, you register it in four places, and a contract test checks all four.

```mermaid
flowchart TB
  %% title: One call through the middleware
  %% caption: Figure 7. Every call enters through one point, runs mock or live, and passes through a parser. Press Next step to follow a live call.
  %% mode: steps
  %% info B: Every form trigger enters here. A registry holds each API's parser, mock, timeout and retry count.
  %% info C: Dev and demo run on mocks. Live calls use HTTPS only.
  %% info M: When a live call fails, the user enters the data by hand and the case is flagged.
  %% info P: A parse error keeps the raw response and shows an error. The parser never throws.
  A["Form trigger"] --> B["Single entry point"]
  B --> C("Mock or live")
  C -->|"mock"| D["Mock payload"]
  C -->|"live"| E["HTTPS call<br/>timeout · retry"]
  E -->|"call fails"| M["Manual entry,<br/>flagged"]
  D --> P["Parser<br/>never throws"]
  E --> P
  P --> R["Fill form fields"]
  P --> L["Audit log"]
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef yellow fill:#fff2cc,stroke:#d6b656
  classDef red fill:#f8cecc,stroke:#b85450
  class A blue
  class B orange
  class C yellow
  class D,E blue
  class M red
  class P orange
  class R,L green
```

*Who built it.* Both of us.

*The result.* New sources plug in without any change to the screens.

<!-- TODO(Aakash): call order, sync vs. async, and idempotency were not found. Add them if you want them. Build status was left out on purpose. -->

### Note 5: Query management

*The problem.* Queries had four muddled states and one-shot answers. Assignees could close their own queries.

*The constraints.* An open query blocks the case. Identity is a user, never a role. Every change is audited, and admin is read-only.

*Options and choice.* We rejected the old open, closed and changes-made model, because it was ambiguous. We chose open, resolved and reopened, because the person who asked judges the answer. The engine copy is written first, then mirrored to the synchronous store.

*How it works.* The stage owner raises a query to a named assignee. The raiser or the owner resolves it. An open query blocks the whole case, and the status reads "Query submitted" while any query is open. The assignee gets edit access to the queried stage only.

```mermaid
stateDiagram-v2
  %% title: The life of a query
  %% caption: Figure 8. A query is raised, answered and resolved, and it can be reopened. Select a state to see its transitions.
  %% mode: select
  %% info open: An open query blocks the whole case.
  %% info resolved: The person who asked judges the answer.
  %% info reopened: The asker can reopen a resolved query.
  [*] --> open: raise
  open --> open: reply
  open --> resolved: resolve with note
  resolved --> reopened: reopen
  reopened --> resolved: resolve
```

*Who built it.* Both of us. The specs and the decision record set the design, and agent-team work built it.

*The result.* Queries follow one lifecycle with one owner, and the file stays blocked until the query is closed.

## 7. The LOS vision

The goal is to move from a loan origination system to a configurable lending platform, where one product journey is a configuration. Four principles guide it. Grow the system we have. Keep people accountable for what AI produces. Reuse one platform for every product. Put controls in before growth.

Three ideas hold the vision together. The configurator is the base, and each product journey is assembled from configuration. Query management is the collaboration layer: a query goes to one user, who responds or escalates, and an open query blocks stage progression. The system builds the CAM from case data, which auto-fills from upstream stages while a person decides.

The configurator has seven moving parts: form schema, data masters, access matrix, query routing, application assignment, business rules, and API and LLM orchestration.

<!-- TODO(Aakash): the vision comes from the leadership deck and the north-star note. The sources flagged medium confidence on whether it is safe to publish. Approve this section before it goes live. The "embedded ecosystem finance" pillar is left out on purpose. -->

```mermaid
flowchart TB
  %% title: The LOS vision, in layers
  %% caption: Figure 9. One application's journey runs across four architecture layers. Select a layer to see what it holds.
  %% mode: select
  %% info A: The web app, the admin configurator, the queries workspace, dynamic forms and the audit log.
  %% info W: The seven configurable parts: form schema, data masters, access matrix, query routing, application assignment, business rules, and API and LLM orchestration.
  %% info M: Customer data and verification services, a consent gate, and the loan management handoff.
  %% info F: The workflow engine, the identity broker, a relational database and the cloud runtime.
  subgraph J["One application's journey"]
    direction LR
    I["Intake"] --> D["Data and<br/>analysis"] --> DE["Decision"] --> C["Credit memo<br/>and approval"] --> S["Sanction"] --> P["Post-sanction"]
  end
  A["<b>Application layer</b><br/>web app · admin configurator · queries workspace ·<br/>dynamic forms · audit log"]
  W["<b>Workflow configuration</b><br/>form schema · data masters · access matrix · query routing ·<br/>application assignment · business rules · API and LLM orchestration"]
  M["<b>Customer data and API middleware</b><br/>verification services · consent gate · loan management handoff"]
  F["<b>Platform foundation</b><br/>workflow engine · identity broker · relational database · cloud runtime"]
  J --- A --> W --> M --> F
  classDef blue fill:#dae8fc,stroke:#6c8ebf
  classDef orange fill:#ffe6cc,stroke:#d79b00
  classDef green fill:#d5e8d4,stroke:#82b366
  classDef purple fill:#e1d5e7,stroke:#9673a6
  class J blue
  class I,D,DE,C,S,P blue
  class A green
  class W orange
  class M purple
  class F blue
```

| Pillar | Where we are | Where it goes |
|---|---|---|
| Configurable lending factory | The configuration building blocks exist, and migration to them is partial. | Configuration is the only way to launch a product. |
| Straight-through processing | The core data integrations are being wired. | Cases that pass the configured checks move through without manual handling. |
| AI-native credit, human-accountable | Memo drafting is data-driven, and approval governance for AI text comes first. | AI drafts and assists, always behind human gates. |
| Accountable by design | Consent, access and audit records exist. | All of it is persisted and queryable, so an audit becomes a report. |
