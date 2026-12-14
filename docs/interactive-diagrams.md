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
- Colour comes from `classDef` and `class`. Use `fill` and `stroke` hex values. Group borders take the `stroke` colour.
- The look is restrained: muted slate tints, thin grey lines and one dark box for the main component. Slate is people and steps, lilac is identity, sage is data and results, sand is human gates, rose is failure. Avoid bright fills.
- Steps-mode diagrams show a small square number tag on each box. The numbers follow the reading order and match the step counter.
- Wrap one word in `==` to mark it as an accent, for example `==token==`. Use single words only.
- A self-loop draws as an arc above its box.
- Two labels never overlap. The build moves the later one to the right.
