import dagre from '@dagrejs/dagre';

// Interactive diagrams from Mermaid text.
//
// A ```mermaid fence in a page's markdown becomes a real HTML diagram: boxes
// are <button>s, connectors are one inline <svg>, and positions come from an
// external stylesheet, because the site's policy forbids inline styles and
// scripts. theme.js adds the behaviour (select a box, step through a flow).
// Layout is computed here at build time, so the page needs no layout script
// and still reads correctly with scripts off.
//
// Supported Mermaid: `flowchart|graph TB|TD|LR|RL` with [rect], (round) and
// {decision} nodes, -->, --- and -.-> links with |labels|, chains, classDef /
// class, and `subgraph` blocks that carry their own `direction`; and
// `stateDiagram-v2` with `a --> b: label` and [*]. Comments starting `%%` are
// ignored by Mermaid itself, so these directives keep the source valid:
//   %% title: text            names the figure (for assistive tech)
//   %% caption: text          the caption under it
//   %% mode: steps | select   how the reader explores it
//   %% info <id>: text        what to say when a box is selected

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- parsing

export function parseDiagram(src) {
  const meta = { title: '', caption: '', mode: '', info: {} };
  const lines = [];
  for (const raw of src.split('\n')) {
    const line = raw.replace(/\r$/, '');
    const d = line.match(/^\s*%%\s*(title|caption|mode)\s*:\s*(.*)$/);
    if (d) {
      meta[d[1]] = d[2].trim();
      continue;
    }
    const inf = line.match(/^\s*%%\s*info\s+([A-Za-z_]\w*)\s*:\s*(.*)$/);
    if (inf) {
      meta.info[inf[1]] = inf[2].trim();
      continue;
    }
    if (/^\s*%%/.test(line) || !line.trim()) continue;
    lines.push(line.trim());
  }
  const head = lines.shift() || '';
  if (/^stateDiagram(-v2)?\b/.test(head)) return parseState(lines, meta);
  const m = head.match(/^(?:flowchart|graph)\s+(TB|TD|BT|LR|RL)\b/);
  if (!m) throw new Error(`Diagram: unsupported header "${head}"`);
  return parseFlow(lines, meta, m[1] === 'TD' ? 'TB' : m[1]);
}

function splitLabel(raw) {
  let t = raw.replace(/<br\s*\/?>/gi, '\n');
  let title = '';
  const b = t.match(/^<b>([\s\S]*?)<\/b>\s*\n?/i);
  if (b) {
    title = b[1].replace(/<[^>]+>/g, '').trim();
    t = t.slice(b[0].length);
  }
  t = t.replace(/<[^>]+>/g, '');
  return { title, lines: t.split('\n').map((s) => s.trim()).filter(Boolean) };
}

function scanNode(s, i) {
  const m = /^\s*([A-Za-z_]\w*)/.exec(s.slice(i));
  if (!m) return null;
  let j = i + m[0].length;
  const id = m[1];
  let label = null;
  let shape = 'rect';
  const pairs = { '[': ']', '(': ')', '{': '}' };
  const open = s[j];
  if (open && pairs[open]) {
    const close = pairs[open];
    let k = j + 1;
    let text;
    if (s[k] === '"') {
      const e = s.indexOf('"', k + 1);
      if (e < 0) throw new Error(`Diagram: unterminated label in "${s}"`);
      text = s.slice(k + 1, e);
      k = e + 1;
    } else {
      const e = s.indexOf(close, k);
      if (e < 0) throw new Error(`Diagram: missing "${close}" in "${s}"`);
      text = s.slice(k, e);
      k = e;
    }
    if (s[k] !== close) throw new Error(`Diagram: expected "${close}" in "${s}"`);
    j = k + 1;
    label = text;
    shape = open === '[' ? 'rect' : open === '(' ? 'round' : 'decision';
  }
  return { id, label, shape, end: j };
}

function parseFlow(lines, meta, dir) {
  const g = { kind: 'flow', dir, nodes: new Map(), edges: [], groups: [], meta };
  const classDefs = new Map();
  const classOf = [];
  let group = null;

  const addNode = (n) => {
    let node = g.nodes.get(n.id);
    if (!node) {
      node = { id: n.id, label: n.id, shape: 'rect', dark: false, group: group ? group.id : null };
      g.nodes.set(n.id, node);
      if (group) group.nodes.push(n.id);
    }
    if (n.label !== null) {
      node.label = n.label;
      node.shape = n.shape;
    }
    return node;
  };

  for (const line of lines) {
    let m;
    if ((m = line.match(/^subgraph\s+([A-Za-z_]\w*)\s*(?:\[\s*"?(.*?)"?\s*\])?\s*$/))) {
      group = { id: m[1], label: m[2] || m[1], dir: 'TB', nodes: [] };
      g.groups.push(group);
      continue;
    }
    if (line === 'end') {
      group = null;
      continue;
    }
    if ((m = line.match(/^direction\s+(TB|TD|LR|RL|BT)$/)) && group) {
      group.dir = m[1] === 'TD' ? 'TB' : m[1];
      continue;
    }
    if ((m = line.match(/^classDef\s+(\w+)\s+(.+)$/))) {
      classDefs.set(m[1], m[2]);
      continue;
    }
    if ((m = line.match(/^class\s+([\w,\s]+?)\s+(\w+)$/))) {
      for (const id of m[1].split(',')) classOf.push([id.trim(), m[2]]);
      continue;
    }
    // A statement: node (arrow node)*
    let i = 0;
    let prev = null;
    let arrow = null;
    for (;;) {
      const n = scanNode(line, i);
      if (!n) throw new Error(`Diagram: cannot read "${line}"`);
      const isGroup = g.groups.some((x) => x.id === n.id) && n.label === null;
      const ref = isGroup ? { id: n.id, group: true } : addNode(n);
      if (prev) g.edges.push({ from: prev.id, to: ref.id, label: arrow.label, line: arrow.style });
      prev = ref;
      i = n.end;
      const a = /^\s*(-->|---|-\.->)\s*(?:\|\s*(?:"([^"]*)"|([^|]*?))\s*\|)?/.exec(line.slice(i));
      if (!a) break;
      arrow = { style: a[1], label: (a[2] ?? a[3] ?? '').trim() };
      i += a[0].length;
    }
    if (line.slice(i).trim()) throw new Error(`Diagram: trailing text in "${line}"`);
  }
  for (const [id, cls] of classOf) {
    const node = g.nodes.get(id);
    const def = classDefs.get(cls) || '';
    if (node && /fill:\s*#0{3}(?:0{3})?\b/i.test(def)) node.dark = true;
  }
  g.nodes = [...g.nodes.values()];
  return g;
}

function parseState(lines, meta) {
  const g = { kind: 'state', dir: 'TB', nodes: new Map(), edges: [], groups: [], meta };
  const add = (id) => {
    if (!g.nodes.has(id)) {
      g.nodes.set(id, { id: id === '[*]' ? 'start' : id, label: id, shape: id === '[*]' ? 'start' : 'rect', dark: false, group: null });
    }
    return g.nodes.get(id).id;
  };
  for (const line of lines) {
    const m = line.match(/^(\[\*\]|\w+)\s*-->\s*(\[\*\]|\w+)\s*(?::\s*(.*))?$/);
    if (!m) throw new Error(`Diagram: cannot read state line "${line}"`);
    g.edges.push({ from: add(m[1]), to: add(m[2]), label: (m[3] || '').trim(), line: '-->' });
  }
  g.nodes = [...g.nodes.values()];
  return g;
}

// ----------------------------------------------------------------- layout

const CH = 7.4; // px per character at 13px
const LH = 18;
const PADX = 28;
const PADY = 18;
const WRAP = 30;

function wrap(text) {
  // A separator dot stays with the word before it, so no line starts with one.
  const words = [];
  for (const w of text.split(/\s+/)) {
    if (w === '·' && words.length) words[words.length - 1] += ' ·';
    else words.push(w);
  }
  const out = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > WRAP) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

function measure(n) {
  if (n.shape === 'start') {
    n.w = n.h = 18;
    return;
  }
  const { title, lines } = splitLabel(n.label);
  n.title = title ? wrap(title) : [];
  n.body = lines.flatMap(wrap);
  const chars = Math.max(0, ...n.title.map((l) => l.length * 1.08), ...n.body.map((l) => l.length));
  n.w = Math.round(Math.min(330, Math.max(110, chars * CH + PADX)));
  n.h = (n.title.length + n.body.length) * LH + PADY;
}

export function layoutDiagram(g) {
  const horizontal = g.dir === 'LR' || g.dir === 'RL';
  for (const n of g.nodes) measure(n);

  // Groups with their own direction are laid out by hand as a row or column
  // of their nodes, then placed in the outer graph as one box.
  const groupBox = new Map();
  for (const grp of g.groups) {
    const members = g.nodes.filter((n) => n.group === grp.id);
    const row = grp.dir === 'LR' || grp.dir === 'RL';
    const gap = 38;
    const padX = 18;
    const top = 34;
    let cursor = padX;
    let crossMax = Math.max(...members.map((n) => (row ? n.h : n.w)));
    for (const n of members) {
      if (row) {
        n.rx = cursor;
        n.ry = top + (crossMax - n.h) / 2;
        cursor += n.w + gap;
      } else {
        n.ry = cursor + top - padX;
        n.rx = padX + (crossMax - n.w) / 2;
        cursor += n.h + gap;
      }
    }
    const main = cursor - gap + padX;
    grp.w = row ? main : crossMax + padX * 2;
    grp.h = row ? top + crossMax + 16 : main + top - padX + 16;
    groupBox.set(grp.id, grp);
  }

  const gr = new dagre.graphlib.Graph({ multigraph: true });
  gr.setGraph({ rankdir: g.dir, nodesep: 36, ranksep: 54, marginx: 12, marginy: 12 });
  gr.setDefaultEdgeLabel(() => ({}));
  const outerId = (id) => (groupBox.has(id) ? 'g:' + id : (g.nodes.find((n) => n.id === id)?.group ? 'g:' + g.nodes.find((n) => n.id === id).group : id));
  for (const n of g.nodes) if (!n.group) gr.setNode(n.id, { width: n.w, height: n.h });
  for (const grp of g.groups) gr.setNode('g:' + grp.id, { width: grp.w, height: grp.h });

  const loops = [];
  const inner = [];
  const routed = [];
  g.edges.forEach((e, i) => {
    if (e.from === e.to) return loops.push(e);
    const a = outerId(e.from);
    const b = outerId(e.to);
    if (a === b) return inner.push(e);
    const lw = e.label ? Math.round(e.label.length * 6.6 + 14) : 0;
    gr.setEdge(a, b, e.label ? { width: lw, height: 18, labelpos: 'c' } : {}, String(i));
    routed.push({ e, a, b, name: String(i) });
  });
  dagre.layout(gr);

  for (const n of g.nodes) {
    if (n.group) continue;
    const p = gr.node(n.id);
    n.x = p.x - n.w / 2;
    n.y = p.y - n.h / 2;
  }
  for (const grp of g.groups) {
    const p = gr.node('g:' + grp.id);
    grp.x = p.x - grp.w / 2;
    grp.y = p.y - grp.h / 2;
  }
  for (const n of g.nodes) {
    if (!n.group) continue;
    const grp = groupBox.get(n.group);
    n.x = grp.x + n.rx;
    n.y = grp.y + n.ry;
  }

  const edges = [];
  for (const { e, a, b, name } of routed) {
    const d = gr.edge(a, b, name);
    edges.push({ ...e, points: d.points.map((p) => ({ x: p.x, y: p.y })), lx: d.x, ly: d.y });
  }
  for (const e of inner) {
    const from = g.nodes.find((n) => n.id === e.from);
    const to = g.nodes.find((n) => n.id === e.to);
    const row = groupBox.get(from.group).dir.match(/LR|RL/);
    const p1 = row ? { x: from.x + from.w, y: from.y + from.h / 2 } : { x: from.x + from.w / 2, y: from.y + from.h };
    const p2 = row ? { x: to.x, y: to.y + to.h / 2 } : { x: to.x + to.w / 2, y: to.y };
    edges.push({ ...e, points: [p1, p2], lx: (p1.x + p2.x) / 2, ly: (p1.y + p2.y) / 2 - 12 });
  }
  const loopEdges = loops.map((e) => ({ ...e, node: g.nodes.find((n) => n.id === e.from) }));

  // Bounds, then shift everything so the content starts at the margin.
  let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
  const grow = (x, y, w = 0, h = 0) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + w);
    maxY = Math.max(maxY, y + h);
  };
  for (const n of g.nodes) grow(n.x, n.y, n.w, n.h);
  for (const grp of g.groups) grow(grp.x, grp.y, grp.w, grp.h);
  for (const e of edges) for (const p of e.points) grow(p.x, p.y);
  for (const l of loopEdges) grow(l.node.x + l.node.w + 92, l.node.y);
  const M = 10;
  const dx = M - minX;
  const dy = M - minY;
  for (const n of g.nodes) {
    n.x += dx;
    n.y += dy;
  }
  for (const grp of g.groups) {
    grp.x += dx;
    grp.y += dy;
  }
  for (const e of edges) {
    e.points = e.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
    e.lx += dx;
    e.ly += dy;
  }
  return { g, edges, loops: loopEdges, width: Math.ceil(maxX + dx + M), height: Math.ceil(maxY + dy + M), horizontal };
}

// -------------------------------------------------------------- rendering

const r1 = (n) => Math.round(n * 10) / 10;

function pathOf(points) {
  const R = 8;
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const r = Math.min(R, l1 / 2, l2 / 2);
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * r, y: p1.y - ((p1.y - p0.y) / l1) * r };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * r, y: p1.y + ((p2.y - p1.y) / l2) * r };
    d += ` L${r1(a.x)} ${r1(a.y)} Q${r1(p1.x)} ${r1(p1.y)} ${r1(b.x)} ${r1(b.y)}`;
  }
  const last = points[points.length - 1];
  return d + ` L${r1(last.x)} ${r1(last.y)}`;
}

function plain(n) {
  return [n.title?.join(' '), n.body?.join(' ')].filter(Boolean).join(' ');
}

// Returns { html, css } for diagram number `n` on a page.
export function renderDiagram(src, n) {
  const graph = parseDiagram(src);
  const L = layoutDiagram(graph);
  const { g } = L;
  const meta = g.meta;
  const mode = meta.mode || (g.kind === 'state' ? 'select' : 'steps');

  // Reading order: by rank along the flow, then across it.
  const order = [...g.nodes].filter((x) => x.shape !== 'start').sort((a, b) => {
    const pa = L.horizontal ? a.x : a.y;
    const pb = L.horizontal ? b.x : b.y;
    if (Math.abs(pa - pb) > 8) return pa - pb;
    return L.horizontal ? a.y - b.y : a.x - b.x;
  });
  const orderOf = new Map(order.map((x, i) => [x.id, i]));
  const idx = new Map(g.nodes.map((x, i) => [x.id, 'n' + i]));
  const gidx = new Map(g.groups.map((x, i) => [x.id, 'g' + i]));
  const refId = (id) => idx.get(id) || gidx.get(id);

  const css = [];
  css.push(`.dg${n} .fd-dg-stage{width:${L.width}px;height:${L.height}px}`);
  for (const x of g.nodes) css.push(`.dg${n} .${idx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);
  for (const x of g.groups) css.push(`.dg${n} .${gidx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);

  let svg = `<svg class="fd-dg-edges" width="${L.width}" height="${L.height}" viewBox="0 0 ${L.width} ${L.height}" aria-hidden="true" focusable="false"><defs><marker id="dg${n}-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
  for (const e of L.edges) {
    const dashed = e.line === '-.->' ? ' dashed' : '';
    const head = e.line === '---' ? '' : ` marker-end="url(#dg${n}-a)"`;
    svg += `<g class="e${dashed}" data-from="${refId(e.from)}" data-to="${refId(e.to)}"><path d="${pathOf(e.points)}"${head}/>`;
    if (e.label) {
      const w = Math.round(e.label.length * 6.6 + 10);
      svg += `<rect x="${r1(e.lx - w / 2)}" y="${r1(e.ly - 9)}" width="${w}" height="18"/><text x="${r1(e.lx)}" y="${r1(e.ly)}" dy="4" text-anchor="middle">${esc(e.label)}</text>`;
    }
    svg += '</g>';
  }
  for (const l of L.loops) {
    const x = l.node.x + l.node.w;
    const y = l.node.y;
    const h = l.node.h;
    svg += `<g class="e" data-from="${refId(l.from)}" data-to="${refId(l.to)}"><path d="M${r1(x)} ${r1(y + h * 0.3)} C${r1(x + 44)} ${r1(y + h * 0.3 - 6)} ${r1(x + 44)} ${r1(y + h * 0.7 + 6)} ${r1(x + 1)} ${r1(y + h * 0.7)}" marker-end="url(#dg${n}-a)"/>`;
    if (l.label) svg += `<text x="${r1(x + 52)}" y="${r1(y + h / 2)}" dy="4">${esc(l.label)}</text>`;
    svg += '</g>';
  }
  svg += '</svg>';

  let boxes = '';
  for (const x of g.groups) boxes += `<div class="g ${gidx.get(x.id)}"><span>${esc(x.label)}</span></div>`;
  for (const x of g.nodes) {
    const cls = idx.get(x.id);
    if (x.shape === 'start') {
      boxes += `<span class="n start ${cls}" data-id="${cls}" data-label="Start" aria-hidden="true"></span>`;
      continue;
    }
    const label = plain(x);
    const info = g.meta.info[x.id] || '';
    const inner =
      (x.title.length ? `<span class="t">${esc(x.title.join(' '))}</span>` : '') + x.body.map((b) => `<span class="b">${esc(b)}</span>`).join('');
    boxes += `<button type="button" class="n ${cls}${x.dark ? ' dark' : ''}${x.shape === 'round' ? ' round' : ''}" data-id="${cls}" data-order="${orderOf.get(x.id)}" data-label="${esc(label)}"${info ? ` data-info="${esc(info)}"` : ''}>${inner}</button>`;
  }

  const stepper =
    mode === 'steps'
      ? `<div class="fd-dg-bar"><button type="button" class="fd-dg-btn" data-act="prev" disabled>Previous</button><button type="button" class="fd-dg-btn" data-act="next">Next step</button><button type="button" class="fd-dg-btn" data-act="reset">Reset</button><span class="fd-dg-count" aria-hidden="true"></span></div>`
      : '';
  const hint = mode === 'steps' ? 'Press Next step to walk through the flow, or select any box.' : 'Select a box to see what it connects to.';
  const nameOf = (id) => plain(g.nodes.find((x) => x.id === id) || { title: [], body: [g.groups.find((y) => y.id === id)?.label || id] });
  const sr = L.edges
    .concat(L.loops)
    .map((e) => `<li>${esc(nameOf(e.from))} to ${esc(nameOf(e.to))}${e.label ? ` (${esc(e.label)})` : ''}</li>`)
    .join('');
  const title = meta.title || 'Diagram';
  const html = `<figure class="fd-dg dg${n}" data-mode="${mode}" data-w="${L.width}" data-h="${L.height}" role="group" aria-label="${esc(title)}"><div class="fd-dg-scroll"><div class="fd-dg-stage">${svg}${boxes}</div></div>${stepper}<p class="fd-dg-panel" role="status" aria-live="polite" data-hint="${esc(hint)}">${esc(hint)}</p>${meta.caption ? `<figcaption>${esc(meta.caption)}</figcaption>` : ''}<ul class="fd-dg-sr" aria-label="Connections in this diagram">${sr}</ul></figure>`;
  return { html, css: css.join('\n') };
}
