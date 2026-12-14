# Interactive diagrams

A ```mermaid fence in a page's markdown becomes an interactive diagram. The build lays it out and writes real HTML, so no browser tool is needed. The boxes are buttons, and a short script in `theme/static/theme.js` adds the behaviour. The code is in `generator/lib/diagram.js`.

## What a reader can do

- **Steps mode.** Press Next step to walk through the flow one box at a time. Select any box to jump to it.
- **Select mode.** Select a box to see what it connects to. The rest of the diagram dims.
- Press Escape, or select the box again, to reset.

## How to write one

````
```mermaid
flowchart TB
  %% title: Sign-in and the access check
  %% caption: Figure 3. Sign-in through the identity broker, then the access check.
  %% mode: steps
  %% info A: What to say when this box is selected.
  U["Staff user"] --> A["Access engine"]
  A -->|"policy permits"| OK["Allowed"]
  classDef key fill:#000,stroke:#000,color:#fff
  class A key
```
````

`%%` lines are Mermaid comments, so the source stays valid in any Mermaid tool.

| Line | Meaning |
|---|---|
| `%% title:` | Names the figure for assistive technology. |
| `%% caption:` | The caption under the figure. |
| `%% mode:` | `steps` (default for flowcharts) or `select` (default for state diagrams). |
| `%% info <id>:` | The note shown when that box is selected. Use the box's Mermaid id. |

## What is supported

- `flowchart` or `graph` with `TB`, `TD`, `LR` or `RL`.
- Nodes as `[rectangle]`, `(rounded)` and `{decision}`. A `<b>title</b>` starts a bold first line, and `<br/>` breaks a line.
- Links `-->`, `---` and `-.->`, with `|labels|`, and chains such as `A --> B --> C`.
- `classDef` and `class`. A black fill (`fill:#000`) draws a dark box.
- `subgraph` blocks that set their own `direction`.
- `stateDiagram-v2` with `a --> b: label` and `[*]`.

Anything else stops the build with a message that names the line.

## Why it is built this way

The site's security policy blocks inline scripts and inline styles. So positions live in a hashed stylesheet next to the page (`dg.<hash>.css`), and the script uses only DOM calls. The diagram reads correctly with scripts off, and a hidden list of connections serves screen readers and search engines. The Mermaid text also appears in the markdown mirror and in `llms-full.txt`, so an AI reader gets the diagram too.

## Limits

- Layout is automatic. You cannot place a box by hand.
- Sequence diagrams, notes and nested subgraphs are not supported yet.


## Look and layout rules

- Diagrams always flow left to right and wrap into rows. They never scroll sideways. The direction in the source is ignored.
- The build lays out two versions, one for wide screens and one for phones. The page picks one by width.
- Emphasis comes from four roles, set with `classDef` and `class`. `key` inverts the box. `soft` adds a grey fill. `gate` gives a heavy border, for human approvals. `fail` gives a dashed border. Any other class name is ignored.
- Diagrams use the site's design tokens only: black, white and greys, 1 px rules, Inter. There is no colour.
- Steps-mode diagrams show a small square number tag on each box. The numbers follow the reading order and match the step counter.
- Wrap one word in `==` to mark it as an accent, for example `==token==`. Use single words only.
- A self-loop draws as an arc above its box.
- Two labels never overlap. The build moves the later one to the right.

## Forms and descriptions

- **Flowchart:** the default. Use it for branching logic.
- **Swimlanes:** add `%% layout: lanes` to a flowchart and write each lane as a `subgraph`. Steps run in time order across lanes. On a phone the lanes become a small tag on each box.
- **Sequence diagram:** start with `sequenceDiagram`. Write `participant A as Label`, then `A->>B: text` for a message and `A-->>B: text` for a reply. Keep to five participants. Message ids are `m1`, `m2` and so on, for `%% info` lines.
- **Panels:** group boxes in `subgraph` blocks and link boxes across them. Each pair of panels gets one arrow.
- **Process description:** every figure prints a visible "Process description" under its caption. It holds the `%% summary:` paragraph, then one line per step with its `%% info` text. Write a summary of one to three sentences for every figure.
- **Mirrors:** the page's `.md` file and `llms-full.txt` replace each Mermaid fence with the caption, summary and steps, so search engines and language models read the same words.
- **Placeholders:** use placeholder values in worked examples, such as City A and Zone 1. Never real names or numbers.
