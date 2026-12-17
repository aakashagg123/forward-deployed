---
collapse: mobile
keywords: ["loan origination system", "spec-driven development", "AI agents", "workflow orchestration", "API middleware", "credit appraisal memo", "Keycloak"]
description: "Case study: how I prototyped a configurable loan origination platform at JSW One Finance with AI agents, and how engineering built production from it."
---

# JSW One Finance — lending origination platform

*A configurable loan origination platform. I built the prototype with AI agents, and engineering built the production system from it.*

**Role:** SPM (AI), product lead and full-stack builder (FSB) · **Company:** JSW One Finance (JOFL) · **Timeline:** November 2024 – present · **Status:** shipped

JOFL's loan origination system (LOS) takes an MSME loan case from lead to sanction. I built the working prototype as product lead and full-stack builder: a repo, specs and a running app. Engineering then used it to build a separate, production-ready system: a Principal Engineer, two backend engineers, a frontend engineer and a QA engineer.

<!-- TODO(Aakash): confirm the five-person engineering team, and say whether it changed over time. -->

## 1. The platform

Product teams configure journeys, forms, access rules and credit memo formats, so a new product needs no new code. It runs two product lines: term loan against property, and channel finance. Six groups work in it, from relationship managers to approvers and the admins who configure products.

```mermaid
flowchart LR
  %% title: The LOS and what it connects to
  %% caption: Figure 1. The platform sits between its users and four kinds of system. Select a box to see what it connects to.
  %% summary: The loan origination platform sits between two kinds of user and four connected systems. People work in the web app and the configurator. The platform calls a workflow engine, an identity broker, customer data and verification services, and the loan management system.
  %% mode: select
  %% info U: Move a case from lead to sanction in the web app.
  %% info A: Configure products without code.
  %% info LOS: Product teams configure journeys, forms, access rules and credit memo formats here.
  %% info WF: Carries each case through its workflow stages.
  %% info ID: Staff sign in with corporate credentials through Keycloak. It is live.
  %% info DV: The external data and checks a case needs while it is assessed.
  %% info LMS: Takes over the loan after sanction.
  subgraph PPL["People"]
    U["Relationship managers,<br/>analysts, credit managers,<br/>approvers, operations"]
    A["Admins and<br/>product configurators"]
  end
  subgraph PLT["Platform"]
    LOS["<b>Loan origination platform</b><br/>web app · configurator ·<br/>queries · credit memo"]
  end
  subgraph SYS["Connected systems"]
    WF["Workflow engine"]
    ID["Identity and<br/>sign-in broker"]
    DV["Customer data and<br/>verification services"]
    LMS["Loan management system<br/>(after sanction)"]
  end
  U --> LOS
  A --> LOS
  LOS --> WF
  LOS --> ID
  LOS --> DV
  LOS --> LMS
  classDef key fill:#000
  classDef soft fill:#ddd
  class LOS key
  class U,A soft
```


## 2. OKRs I drive

I wrote the product requirements document (PRD) for the term loan workflow. Its goals table sets five objectives that guided the build.

| Goal | Objective | What success looks like |
|---|---|---|
| Operational efficiency | Cut credit turnaround time from lead to sanction | A shorter average time from lead to sanction after launch |
| Data quality | Remove manual spreading errors | The system computes all financial spreading, and no analyst edits a formula in production |
| Audit readiness | Make every loan file audit-ready | Each sanctioned application has a complete, system-generated audit trail before disbursement |
| Scale | Support portfolio growth | The platform handles a growing number of live applications without slowing down |
| Borrower experience | Answer borrower queries faster | Borrowers get a stage-wise notification soon after each status change |

<!-- TODO(Aakash): the PRD sets numeric targets (time, percentages). They are removed here. Decide whether to publish them. The sources do not say this was a formal OKR cycle, so the heading says "I drive", not "I owned". -->

## 3. The full-stack builder work I did

FSB is a product role that runs from strategy to working detail. On the LOS I created the repo and the prototype, and worked at every layer of the stack. The prototype settled what to build. Engineering built the production system separately.

| Layer | What I built in the prototype |
|---|---|
| Product and spec | PRDs, specs, user stories and test cases. I am the named author. |
| Workflow | Stage models for the workflow engine, and a spec for a workflow designer. |
| API and middleware | The design of the API registry, and the routes behind it. |
| Data model and graphs | Data model migrations, and a generated knowledge graph. |
| Identity and access | The access-rule design and the credential-management PRD. Engineering built the production sign-in integration. |
| Screens | The design system, the visual contracts and the mockups. |
| Tests and release | Unit, end-to-end and backend tests, the merge gate and the git hooks. |

AI agents did most of the file-level work, in parallel. A no-code tool built the first scaffold. I wrote the 15 core invariants, designed the architecture and the process, and approved every merge. Testing in a real browser caught four flows that passed green tests.

## 4. How we build: spec-driven development

This is how I built the prototype with AI agents, and engineering used its specs and working app as the reference.

Agents build fast, and they build whatever a prompt implies. Our early prompts were loose, so column counts, field wiring and UX drifted from what we meant, and nobody could say where the drift began. We changed the unit of work. A task now starts as an approved spec, becomes an approved plan, and only then becomes a build. A person approves each step.

> **Patch the harness, not the prompt.**

When an agent gets something wrong, we change the harness around it: the spec template, a lint rule, a hook or a gate.

### The thinking behind it

Four facts shaped the design. A single change has a large blast radius. Parallel agents collide on shared files. Rules written as prose get skipped under load. Green tests showed that a screen rendered, and they did not show that it worked. Each fact became a rule: a blast-radius table in every plan, one writer per shared file, rules as lint rules and hooks, and a real-backend check before merge.

We tried two simpler routes first. A prompt the orchestrator wrote for itself failed. A spec without a plan hid the change surface. What held: an approved spec, an approved plan with a blast-radius table, then dispatch.

### How it differs from a typical build

A typical enterprise build passes work from a PRD to tickets, from tickets to engineers, and from engineers to a release board. Each hand-off adds waiting and loses detail. Our rhythm keeps the steps. AI agents produce each artifact, and a person approves it before the next step starts.

| Step | Typical build | Our way |
|---|---|---|
| Specify | PRD, tickets and meetings | AI drafts the spec and a person approves it. A prompt the orchestrator wrote for itself does not count. |
| Plan | Estimate and assign | AI writes the plan: a high-level design, a per-file design and a blast-radius table. A person approves it, after a budget is declared. |
| Build | Engineers work in parallel | AI workers build in waves, and each shared file has one writer. A person starts each wave with a new message. |
| Review | Peer code review | Two independent AI judges review, one for correctness and one for taste. The rules are lint rules and hooks. |
| Release | Test, QA and a release board | AI runs the tests, the screenshots and the real-backend checks. A person alone approves the merge to main. |

### One cycle, with the gates

```mermaid
flowchart LR
  %% layout: lanes
  %% title: One cycle of the build rhythm
  %% caption: Figure 2. One cycle, from discovery to merge, by who does the work. A person approves; AI agents and the repo's gates do the rest. Press Next step to walk through it.
  %% summary: One cycle of the build runs from discovery to merge. AI agents discover, draft, plan and build. A person approves the spec, the plan and the merge. Repo gates run the checks in between.
  %% mode: steps
  %% info B: The spec has twenty sections, from acceptance criteria to test cases.
  %% info C: Nothing is planned until a person approves the spec.
  %% info D: A high-level design, a per-file design and a blast-radius table that lists every file a change can touch.
  %% info F: AI workers build in waves. Each shared file has one writer, so parallel workers cannot collide.
  %% info G: Types, tests, screenshots and the real-backend check. A screenshot shows that a screen rendered. The real-backend check shows that it works.
  %% info H: Compares each changed file with the spec.
  %% info I: A person alone approves the merge to main.
  subgraph PER["Person"]
    C("Approve the spec")
    E("Approve the plan")
    I("Approve the merge")
  end
  subgraph AIA["AI agents"]
    A["Discovery"]
    B["Draft the spec"]
    D["Plan and<br/>blast radius"]
    F["Build in<br/>waves"]
  end
  subgraph GAT["Repo gates"]
    G["Run the<br/>gates"]
    H["Adherence<br/>check"]
  end
  A --> B --> C --> D --> E --> F --> G --> H --> I
  classDef gate fill:#fff
  class C,E,I gate
```


Eleven gates run along the way: spec approval, plan approval, preflight, a declared budget, a hard stop between waves, the two-judge review, the spec-adherence check, screenshots, the real-backend action check, the test baseline comparison and human merge approval. No screenshots, no merge.

### Keeping the build honest

A spec has twenty sections, from a changelog and reviewer matrix through acceptance criteria and error handling to risks, test cases and an appendix. Each test cites an acceptance criterion, and the spec-adherence matrix compares each changed file with the spec. That is how we catch drift.

```mermaid
flowchart LR
  %% title: How we catch drift from the spec
  %% caption: Figure 3. Tests and the adherence matrix both trace back to the approved spec, and both feed the merge gate. Press Next step to follow it.
  %% summary: The approved spec feeds two checks. Tests each cite an acceptance criterion, and a matrix compares every changed file with the spec. Both feed the merge gate, and a person approves the merge.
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
  classDef key fill:#000
  classDef soft fill:#ddd
  classDef gate fill:#fff
  class G key
  class S soft
  class H gate
```

### What it produced

Take application assignment, which I prototyped in August 2026. The plan had four waves with at most three workers each. Wave 1 built the data table. Wave 2 built the routes and the client. Wave 3 built the store and the dashboard screens, and its live check compared the screens with the mockups. One row deviated, because seed data was missing.

Each number comes from the repo.

| Build evidence | Value |
|---|---|
| AI-assisted sessions | 360+ over 131 days |
| Code written in the prototype repo | 560K+ lines |
| Delivery accuracy | From an unguided 82% to a sustained 90%+ |
| Feature-to-fix commit ratio | 4.5:1 |
| Project instruction file | 499 lines down to 126 |
| Agent-team skill file | 3,309 lines down to 252 |
| Contract tests | 8 tests, 29 assertions, all passing |
| Custom lint rules | 20 |
| End-to-end specs | 83 |

Four core flows were once broken behind clean type checks, green tests and screenshots. A screenshot shows only that a screen rendered. That failure produced the real-backend check, which now runs before every merge.

### Who built it

Me and the agents. I designed the process and added a rule after each failure. Agents wrote much of the code. A multi-task sprint cannot start without both approved artifacts.

## 5. Key technical challenges

| Challenge | The problem | The solution |
|---|---|---|
| [Keycloak users](#note-1-keycloak-users) | The early LOS had no login gate, so access rules could not be tested. | Added an open-source identity broker linked to corporate sign-in, with a deny-by-default access engine. |
| [Application assignment](#note-2-application-assignment) | New cases piled onto the first active user in each role. | Assigned owners round-robin within a zone, and kept every owner change as a new row. |
| [CAM](#note-3-cam) | Credit managers rebuilt the memo by hand. | Built the memo from case data, with a versioned template and an approval gate for AI text. |
| [API middleware](#note-4-api-middleware) | Every outside check had its own format and failure mode. | Put one entry point and a registry in front of all of them. |
| [Query management](#note-5-query-management) | Queries had muddled states, and assignees could close their own. | Gave queries one lifecycle with one owner. |

## 6. Solutioning notes

Each note covers the problem, the constraints, the options and choice, how it works, who built it and the result.

### Note 1: Keycloak users

*The problem.* The early LOS had no login gate. Anyone could switch to any role, so we could not test the access rules.

*The constraints.* Staff already had corporate accounts. The browser must hold no credentials. Six fixed roles gate the actions at each stage, and access is denied by default.

*Options and choice.* The first step was a mock named-user login, which I specified. We looked at two other identity products. One needs three services, and the other has a smaller ecosystem of custom flows. We chose Keycloak, an open-source identity broker, because it needs one deployment and links directly to the corporate directory.

*How it works.* The six roles are admin, approver, credit manager, ops, analyst and RM. The token carries the role. The access engine maps role, product, stage and action to allow or deny, and with no policy it denies.

```mermaid
sequenceDiagram
  %% title: Sign-in and the access check
  %% caption: Figure 4. One login, then the access check on every action. Press Next step to follow it.
  %% summary: A staff member signs in through the identity broker, which hands off to corporate sign-in with MFA. The app receives a token that carries the user's role. For every action, the access engine checks role, product, stage and action, and denies when no policy matches.
  %% mode: steps
  %% info m1: The browser holds no credentials. The login page only starts the exchange.
  %% info m2: Keycloak is an open-source identity broker, linked to the corporate directory.
  %% info m3: Corporate sign-in with MFA happens here.
  %% info m5: The callback carries a one-time code, protected with PKCE.
  %% info m6: The app trades the one-time code for a token. PKCE shows it is the same client that started the login.
  %% info m7: The token carries the user's role, and the session keeps the highest role in it. The six roles are admin, approver, credit manager, ops, analyst and RM.
  %% info m8: The access engine maps role, product, stage and action to allow or deny.
  %% info m9: With no matching policy, it denies.
  participant U as Staff user
  participant W as LOS app
  participant K as Identity broker
  participant C as Corporate sign-in
  participant X as Access engine
  U->>W: Open the login page
  W->>K: Send the user to the broker
  K->>C: Sign in with MFA
  C-->>K: Identity confirmed
  K-->>W: Callback with a code (PKCE)
  W->>K: Exchange the code for a token
  K-->>W: Access token with the role
  W->>X: Check role, product, stage, action
  X-->>W: Allow, or deny when no policy exists
```


*Who built it.* I wrote the access-rule decision records and the login specs, and prototyped the mock login. Engineering built the broker integration in production.

*The result.* Keycloak sign-in is live. Staff sign in with corporate credentials, and MFA is part of the design.

<!-- TODO(Aakash): add groups and provisioning if you want them. The sources did not cover them. -->

### Note 2: Application assignment

*The problem.* New cases piled onto the first active user in each role. Later we counted load across all work, and secondary users had no way to pick up a case.

*The constraints.* Each role has one owner per application. Admin and ops never own cases. Assignment never blocks the case, the engine stays a pure module, and owner history is kept.

*Options and choice.* We rejected random, alphabetical and manual assignment. We chose round-robin within a zone, because the design says assignment must never block. A zone with no enabled users falls back to the full role pool.

*How it works.* A city maps to a zone. For each role, the engine picks the next enabled user in that zone. Reassignment appends a row and never edits one.

```mermaid
flowchart LR
  %% title: How an application gets an owner
  %% caption: Figure 5. One new application, with placeholder values, from creation to an owner and then a reassignment. Press Next step to follow it.
  %% summary: A new application maps to a zone through its city. The engine picks the next enabled user for each role in that zone, round-robin, and falls back to the full role pool when the zone has no enabled users. It writes an owner row. A secondary user can self-assign and an admin can reassign. Each change appends a row.
  %% mode: steps
  %% info B: Each city maps to a zone.
  %% info D: The fallback when a zone has no enabled users.
  %% info E: Picks the next enabled user in the zone, for each role.
  %% info F: One owner per role per application. The history is kept.
  %% info I: Reassignment appends a row and never edits one.
  A["<b>Application created</b><br/>in City A"] --> B["<b>City to zone</b><br/>City A is in Zone 1"]
  B --> C["<b>Role pool</b><br/>enabled RM users<br/>in Zone 1: U1, U2"]
  C -->|"zone is empty"| D["<b>Full role pool</b><br/>all enabled RM users"]
  C --> E["<b>Next user</b><br/>last was U1,<br/>so U2"]
  D --> E
  E --> F["<b>Owner row written</b><br/>app, role RM,<br/>U2, time"]
  F --> G["<b>Secondary user</b><br/>U1 self-assigns"]
  F --> H["<b>Admin reassigns</b><br/>to U3"]
  G --> I["<b>New row appended</b><br/>history kept"]
  H --> I
  classDef key fill:#000
  classDef soft fill:#ddd
  class E key
  class D soft
```


*Who built it.* I wrote the decision records and the specs, and an agent-team run built the prototype. Engineering built the production version.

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
  %% summary: The credit appraisal memo is assembled from earlier-stage data through a field mapping registry, a versioned template and approved AI sections. The credit manager fills only the gaps, then previews the memo and submits it for approval.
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
  classDef key fill:#000
  classDef soft fill:#ddd
  class C key
  class M soft
```

*Who built it.* I wrote the decision records and the specs, and an agent-team cycle built the prototype CAM draft. Engineering built the production version.

*The result.* The draft pre-fills from earlier stages, and the credit manager fills only the gaps. Admins can version the template.

### Note 4: API middleware

*The problem.* A loan file needs many outside checks. Each source has its own format and its own way of failing.

*The constraints.* There are many sources. Dev and demo must run without live calls. Parsers must never throw, live calls use HTTPS only, and parallel workers must not collide in shared files.

*Options and choice.* We rejected screen-by-screen calls, because they drift apart. We chose one entry point and a registry that holds a parser and a mock for each API type. The registry also holds each API's timeout, retry count and mock flag.

*How it works.* The design retries with backoff on server errors and timeouts, and fails at once on client errors. A parse error keeps the raw response and shows an error. To add an API, you register it in four places, and a contract test checks all four.

```mermaid
sequenceDiagram
  %% title: One call through the middleware
  %% caption: Figure 7. Every call enters through one point, runs mock or live, and passes through a parser. Press Next step to follow a live call.
  %% summary: Every outside call enters the middleware through one point. A registry supplies the parser, mock flag, timeout and retries. The call runs live over HTTPS or returns a mock. A parser that never throws turns the response into form fields, and the call is logged.
  %% mode: steps
  %% info m1: Every form trigger enters through the same point.
  %% info m2: A registry holds each API type's parser, mock, timeout and retry count.
  %% info m4: Dev and demo run on mocks. Live calls use HTTPS only.
  %% info m5: On a failed live call, the user enters the data by hand and the case is flagged.
  %% info m7: A parse error keeps the raw response and shows an error. The parser never throws.
  %% info m8: Each call is also written to the audit log.
  participant F as Form
  participant M as Middleware
  participant R as Registry
  participant A as API or mock
  participant P as Parser
  F->>M: Trigger a call by API type
  M->>R: Look up parser, mock flag, timeout, retries
  R-->>M: The settings
  M->>A: Call over HTTPS, or return the mock
  A-->>M: Response, or a failure
  M->>P: Pass the raw response
  P-->>M: Parsed data, never an exception
  M-->>F: Fill the fields, log the call
```


*Who built it.* I specified and prototyped it. Engineering built the production version.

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
  %% summary: A query is raised against a named assignee and stays open until it is resolved with a note. The person who raised it can reopen a resolved query. An open query blocks the whole case.
  %% mode: select
  %% info open: An open query blocks the whole case.
  %% info resolved: The person who asked judges the answer.
  %% info reopened: The asker can reopen a resolved query.
  [*] --> open: raise
  open --> open: reply
  open --> resolved: resolve with note
  resolved --> reopened: reopen
  reopened --> resolved: resolve
  classDef key fill:#000
  classDef soft fill:#ddd
  class open key
  class reopened soft
```

*Who built it.* The specs and the decision record set the design, and agent-team work built the prototype. Engineering built the production version.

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
  %% summary: One application's journey runs through intake, data and analysis, decision, credit memo and approval, sanction and post-sanction. Four architecture layers support it: the application layer, workflow configuration, customer data and API middleware, and the platform foundation.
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
  classDef key fill:#000
  class W key
```

| Pillar | Where we are | Where it goes |
|---|---|---|
| Configurable lending factory | The configuration building blocks exist, and migration to them is partial. | Configuration is the only way to launch a product. |
| Straight-through processing | The core data integrations are being wired. | Cases that pass the configured checks move through without manual handling. |
| AI-native credit, human-accountable | Memo drafting is data-driven, and approval governance for AI text comes first. | AI drafts and assists, always behind human gates. |
| Accountable by design | Consent, access and audit records exist. | All of it is persisted and queryable, so an audit becomes a report. |
