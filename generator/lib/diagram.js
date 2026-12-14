import dagre from '@dagrejs/dagre';

// Interactive diagrams from Mermaid text.
//
// Every diagram flows left to right and wraps into rows when a row would be
// wider than the column, like lines of text. The page never scrolls sideways.
// Two layouts are built, one for wide columns and one for phones, and theme.js
// picks the one that fits. The direction written in the Mermaid source is
// ignored.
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
  const styleOf = (def) => {
    const pick = (k) => {
      const m = new RegExp('(?:^|[,\\s])' + k + ':\\s*(#[0-9a-fA-F]{3,8})\\b').exec(def);
      return m ? m[1].toLowerCase() : '';
    };
    return { fill: pick('fill'), stroke: pick('stroke'), color: pick('color') };
  };
  for (const [id, cls] of classOf) {
    const node = g.nodes.get(id) || g.groups.find((x) => x.id === id);
    const def = classDefs.get(cls) || '';
    if (!node) continue;
    node.style = styleOf(def);
    if (g.nodes.get(id) && /^#0{3}(?:0{3})?$/.test(node.style.fill)) node.dark = true;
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

const CH = 8; // px per character at 14px
const LH = 20;
const PADX = 32;
const PADY = 22;
const LANE = 22; // margin for connectors that wrap round the edge
const COLGAP = 46;
const STACKGAP = 20;
const BANDGAP = 66; // vertical channel between rows
const TOPLANE = 22;
const BOTLANE = 14;
const WIDE = 700;
const NARROW = 330;

function wrap(text, max) {
  // A separator dot stays with the word before it, so no line starts with one.
  const words = [];
  for (const w of text.split(/\s+/)) {
    if (w === '·' && words.length) words[words.length - 1] += ' ·';
    else words.push(w);
  }
  const out = [];
  let cur = '';
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

function measure(n, maxW, wrapMax = 30) {
  if (n.shape === 'start') {
    n.w = n.h = 18;
    return;
  }
  const max = Math.max(12, Math.min(wrapMax, Math.floor((maxW - PADX) / CH)));
  const { title, lines } = splitLabel(n.label);
  n.title = title ? wrap(title, max) : [];
  n.raw = lines;
  n.body = lines.flatMap((l) => wrap(l, max));
  const chars = Math.max(0, ...n.title.map((l) => bare(l).length * 1.08), ...n.body.map((l) => bare(l).length));
  n.w = Math.round(Math.min(maxW, Math.max(120, chars * CH + PADX)));
  n.h = (n.title.length + n.body.length) * LH + PADY;
}

const bare = (s) => s.replace(/==(\S+?)==/g, '$1');
const labelW = (e) => Math.round(bare(e.label).length * 7.3 + 14);
const r1 = (n) => Math.round(n * 10) / 10;

// Lays items (boxes with a width and height) out as columns left to right,
// then folds the columns into rows no wider than `budget`. Returns positions
// and an orthogonal route for every edge.
function bandLayout(items, edges, budget) {
  const innerW = budget - 2 * LANE;
  const loops = edges.filter((e) => e.from === e.to);
  const real = edges.filter((e) => e.from !== e.to);

  const gr = new dagre.graphlib.Graph({ multigraph: true });
  gr.setGraph({ rankdir: 'LR', nodesep: 16, ranksep: 36, marginx: 0, marginy: 0 });
  gr.setDefaultEdgeLabel(() => ({}));
  for (const it of items) gr.setNode(it.id, { width: it.w, height: it.h });
  real.forEach((e, k) => gr.setEdge(e.from, e.to, {}, String(k)));
  dagre.layout(gr);

  const rank = (it) => Math.round(gr.node(it.id).x);
  const xs = [...new Set(items.map(rank))].sort((a, b) => a - b);
  const cols = xs.map(() => []);
  for (const it of items) cols[xs.indexOf(rank(it))].push(it);
  for (const c of cols) c.sort((a, b) => gr.node(a.id).y - gr.node(b.id).y);
  const at = new Map();
  cols.forEach((c, ci) => c.forEach((it, j) => at.set(it.id, { c: ci, j })));

  // A self-loop arcs over the top of its box, so it needs no side room.
  const loopExtra = cols.map(() => 0);
  const gapAfter = cols.map((_, c) => loopExtra[c] + COLGAP);
  for (const e of real) {
    const a = at.get(e.from);
    const b = at.get(e.to);
    if (e.label && b.c === a.c + 1) gapAfter[a.c] = Math.max(gapAfter[a.c], loopExtra[a.c] + labelW(e) + 22);
  }
  const colW = cols.map((c) => Math.max(...c.map((i) => i.w)));
  const colH = cols.map((c) => c.reduce((s, i) => s + i.h, 0) + STACKGAP * (c.length - 1));

  // Fold columns into rows.
  const bands = [];
  let cur = [];
  let w = 0;
  cols.forEach((_, i) => {
    const gap = cur.length ? gapAfter[cur[cur.length - 1]] : 0;
    if (cur.length && w + gap + colW[i] > innerW) {
      bands.push(cur);
      cur = [];
      w = 0;
    }
    w += (cur.length ? gapAfter[cur[cur.length - 1]] : 0) + colW[i];
    cur.push(i);
  });
  bands.push(cur);

  const bandOf = [];
  const colX = [];
  const bandTop = [];
  const bandH = [];
  let maxRight = 0;
  let y = loops.length ? TOPLANE + 36 : TOPLANE;
  bands.forEach((b, bi) => {
    let x = LANE;
    for (const ci of b) {
      bandOf[ci] = bi;
      colX[ci] = x;
      x += colW[ci] + gapAfter[ci];
    }
    maxRight = Math.max(maxRight, x - gapAfter[b[b.length - 1]]);
    bandH[bi] = Math.max(...b.map((ci) => colH[ci]));
    bandTop[bi] = y;
    y += bandH[bi] + BANDGAP;
  });
  // An edge that runs back up to an earlier row uses a corridor to the right of
  // the boxes, so the stage keeps room for it and its label.
  let extra = 0;
  for (const e of real) {
    if (bandOf[at.get(e.to).c] < bandOf[at.get(e.from).c]) extra = Math.max(extra, 20 + (e.label ? labelW(e) + 8 : 0));
  }
  const width = Math.ceil(maxRight + LANE + extra);
  const height = Math.ceil(y - BANDGAP + BOTLANE);

  const pos = new Map();
  cols.forEach((c, ci) => {
    const bi = bandOf[ci];
    let yy = bandTop[bi] + (bandH[bi] - colH[ci]) / 2;
    for (const it of c) {
      pos.set(it.id, { x: colX[ci] + (colW[ci] - it.w) / 2, y: yy, w: it.w, h: it.h });
      yy += it.h + STACKGAP;
    }
  });

  const used = new Map();
  const slot = (key) => {
    const k = used.get(key) || 0;
    used.set(key, k + 1);
    return k;
  };
  const routes = real.map((e) => {
    const s = pos.get(e.from);
    const t = pos.get(e.to);
    const a = at.get(e.from);
    const b = at.get(e.to);
    const sb = bandOf[a.c];
    const tb = bandOf[b.c];
    const sR = { x: s.x + s.w, y: s.y + s.h / 2 };
    const tL = { x: t.x, y: t.y + t.h / 2 };
    let pts;
    let label = null;
    if (sb === tb && b.c === a.c + 1) {
      const gx = colX[a.c] + colW[a.c] + loopExtra[a.c] + (gapAfter[a.c] - loopExtra[a.c]) / 2;
      pts = sR.y === tL.y ? [sR, tL] : [sR, { x: gx, y: sR.y }, { x: gx, y: tL.y }, tL];
      if (e.label) label = { x: gx, y: sR.y === tL.y ? sR.y - 11 : (sR.y + tL.y) / 2 };
    } else if (sb === tb && b.c > a.c) {
      const ly = bandTop[sb] - 12 - slot('lane' + sb) * 8;
      const sgx = colX[a.c] + colW[a.c] + gapAfter[a.c] / 2;
      const tgx = colX[b.c] - gapAfter[b.c - 1] / 2;
      pts = [sR, { x: sgx, y: sR.y }, { x: sgx, y: ly }, { x: tgx, y: ly }, { x: tgx, y: tL.y }, tL];
      if (e.label) label = { x: (sgx + tgx) / 2, y: ly - 11 };
    } else if (tb > sb) {
      // Wraps to a later row. Leave by the bottom when nothing sits below the
      // box in its column, else by the corridor on its right; enter by the
      // top when nothing sits above, else by the corridor on the left.
      const k = slot('ch' + sb);
      const chY = bandTop[sb] + bandH[sb] + BANDGAP / 2 + ((k % 5) - 2) * 7;
      const sBottom = cols[a.c][cols[a.c].length - 1].id === e.from;
      const tTop = cols[b.c][0].id === e.to;
      const lastInBand = bands[sb][bands[sb].length - 1] === a.c;
      const exitX = lastInBand ? width - LANE / 2 - (k % 3) * 5 : colX[a.c] + colW[a.c] + gapAfter[a.c] / 2;
      const firstInBand = bands[tb][0] === b.c;
      const tgx = firstInBand ? colX[b.c] - LANE / 2 : colX[b.c] - gapAfter[b.c - 1] / 2;
      pts = [];
      let x0;
      if (sBottom) {
        x0 = s.x + s.w / 2;
        pts.push({ x: x0, y: s.y + s.h }, { x: x0, y: chY });
      } else {
        x0 = exitX;
        pts.push(sR, { x: exitX, y: sR.y }, { x: exitX, y: chY });
      }
      let x1;
      if (tb === sb + 1) {
        if (tTop) {
          x1 = t.x + t.w / 2;
          pts.push({ x: x1, y: chY }, { x: x1, y: t.y });
        } else {
          x1 = tgx;
          pts.push({ x: tgx, y: chY }, { x: tgx, y: tL.y }, tL);
        }
      } else {
        const chY2 = bandTop[tb] - BANDGAP / 2 + ((k % 5) - 2) * 7;
        x1 = tgx;
        pts.push({ x: LANE / 2, y: chY }, { x: LANE / 2, y: chY2 }, { x: tgx, y: chY2 }, { x: tgx, y: tL.y }, tL);
      }
      pts = pts.filter((p, i) => i === 0 || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
      if (e.label) label = { x: x0 === x1 ? x0 + labelW(e) / 2 + 10 : x1 + labelW(e) / 2 + 12, y: x0 === x1 ? (chY + (tTop ? t.y : tL.y)) / 2 : chY - 11 };
    } else if (tb < sb) {
      const cx = Math.max(s.x + s.w, t.x + t.w) + 16 + slot('up' + sb) * 6;
      const tR = { x: t.x + t.w, y: t.y + t.h / 2 };
      pts = [sR, { x: cx, y: sR.y }, { x: cx, y: tR.y }, tR];
      if (e.label) label = { x: cx + labelW(e) / 2 + 6, y: (sR.y + tR.y) / 2 };
    } else {
      const ly = bandTop[sb] + bandH[sb] + 14 + slot('back' + sb) * 8;
      const sB = { x: s.x + s.w / 2, y: s.y + s.h };
      const tB = { x: t.x + t.w / 2, y: t.y + t.h };
      pts = [sB, { x: sB.x, y: ly }, { x: tB.x, y: ly }, tB];
      if (e.label) label = { x: (sB.x + tB.x) / 2, y: ly };
    }
    return { edge: e, pts, label: label && { ...label, text: e.label } };
  });

  // Two labels never sit on top of each other: nudge a late one to the right.
  const placed = [];
  for (const r of routes) {
    if (!r.label) continue;
    const w = labelW({ label: r.label.text });
    for (let tries = 0; tries < 8; tries++) {
      const hit = placed.find((p) => Math.abs(p.y - r.label.y) < 22 && Math.abs(p.x - r.label.x) < (p.w + w) / 2 + 4);
      if (!hit) break;
      r.label.x = hit.x + (hit.w + w) / 2 + 8;
    }
    placed.push({ x: r.label.x, y: r.label.y, w });
  }

  const order = new Map();
  let n = 0;
  bands.forEach((b) => b.forEach((ci) => cols[ci].forEach((it) => order.set(it.id, n++))));
  return { pos, routes, loops: loops.map((l) => ({ edge: l, p: pos.get(l.from) })), width, height, order };
}

const GPAD = 4;
const GTITLE = 38;

function layoutDiagram(g, budget, wrapMax = 30) {
  const nodes = g.nodes.map((n) => ({ ...n }));
  const maxW = budget - 2 * LANE;
  for (const n of nodes) measure(n, n.group ? maxW - 2 * GPAD - 2 * LANE : maxW, wrapMax);

  // A subgraph is laid out on its own and placed as one box.
  const boxes = new Map();
  const items = [];
  const inGroup = new Map();
  for (const grp of g.groups) {
    const members = nodes.filter((n) => n.group === grp.id);
    for (const m of members) inGroup.set(m.id, grp.id);
    const innerEdges = g.edges.filter((e) => inGroup.get(e.from) === grp.id && inGroup.get(e.to) === grp.id);
    const inner = bandLayout(members.map((m) => ({ id: m.id, w: m.w, h: m.h })), innerEdges, budget - 2 * LANE - 2 * GPAD);
    const box = { id: grp.id, label: grp.label, inner, w: inner.width + 2 * GPAD, h: inner.height + GTITLE + GPAD };
    boxes.set(grp.id, box);
    items.push({ id: 'g:' + grp.id, w: box.w, h: box.h });
  }
  for (const n of nodes) if (!n.group) items.push({ id: n.id, w: n.w, h: n.h });
  const outerId = (id) => (boxes.has(id) ? 'g:' + id : inGroup.has(id) ? 'g:' + inGroup.get(id) : id);
  const outerEdges = [];
  const seen = new Set();
  g.edges.forEach((e, i) => {
    const a = outerId(e.from);
    const b = outerId(e.to);
    if (a === b && a.startsWith('g:')) return;
    const k = a + '>' + b + '|' + e.label;
    if (seen.has(k)) return;
    seen.add(k);
    outerEdges.push({ ...e, from: a, to: b, src: i });
  });
  const outer = bandLayout(items, outerEdges, budget);

  const placed = new Map();
  for (const n of nodes) {
    if (!n.group) {
      const p = outer.pos.get(n.id);
      placed.set(n.id, { ...n, x: p.x, y: p.y });
    }
  }
  const groupRects = [];
  const routes = outer.routes.map((r) => ({ ...r }));
  for (const [gid, box] of boxes) {
    const gp = outer.pos.get('g:' + gid);
    groupRects.push({ id: gid, label: box.label, x: gp.x, y: gp.y, w: box.w, h: box.h });
    const ox = gp.x + GPAD;
    const oy = gp.y + GTITLE;
    for (const n of nodes.filter((m) => m.group === gid)) {
      const p = box.inner.pos.get(n.id);
      placed.set(n.id, { ...n, x: ox + p.x, y: oy + p.y });
    }
    for (const r of box.inner.routes) routes.push({ edge: r.edge, pts: r.pts.map((p) => ({ x: p.x + ox, y: p.y + oy })), label: r.label && { ...r.label, x: r.label.x + ox, y: r.label.y + oy } });
  }
  const order = new Map(outer.order);
  const flat = [...placed.values()];
  return {
    g,
    nodes: flat,
    groups: groupRects,
    routes,
    loops: outer.loops.map((l) => ({ edge: l.edge, p: l.p })),
    width: outer.width,
    height: outer.height,
    order,
    outerOf: outerId,
  };
}

// -------------------------------------------------------------- rendering

function pathOf(points) {
  const R = 8;
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (!l1 || !l2) continue;
    const r = Math.min(R, l1 / 2, l2 / 2);
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * r, y: p1.y - ((p1.y - p0.y) / l1) * r };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * r, y: p1.y + ((p2.y - p1.y) / l2) * r };
    d += ` L${r1(a.x)} ${r1(a.y)} Q${r1(p1.x)} ${r1(p1.y)} ${r1(b.x)} ${r1(b.y)}`;
  }
  const last = points[points.length - 1];
  return d + ` L${r1(last.x)} ${r1(last.y)}`;
}

function plain(n) {
  return bare([n.title?.join(' '), n.body?.join(' ')].filter(Boolean).join(' '));
}

// ==word== marks one word as an accent.
const richHtml = (s) => esc(s).replace(/ ·(?=\s|$)/g, '\u00a0·').replace(/==(\S+?)==/g, '<mark class="hl">$1</mark>');
const richSvg = (s) => esc(s).replace(/==(\S+?)==/g, '<tspan class="hl">$1</tspan>');

// Returns { html, css } for diagram number `n` on a page.
export function renderDiagram(src, n) {
  const graph = parseDiagram(src);
  const meta = graph.meta;
  const mode = meta.mode || (graph.kind === 'state' ? 'select' : 'steps');
  // Try narrower text wraps and keep the layout with the fewest rows, then the shortest.
  const best = (budget) => {
    let pick = null;
    for (const wrapMax of [30, 24, 20, 16]) {
      const L = layoutDiagram(graph, budget, wrapMax);
      const rows = new Set(L.nodes.map((x) => Math.round(x.y / 40))).size;
      const score = rows * 2000 + L.height;
      if (!pick || score < pick.score) pick = { L, score };
    }
    return pick.L;
  };
  const wide = best(WIDE);
  const narrow = wide.width <= NARROW + 4 ? null : best(NARROW);
  const layouts = [{ tag: 'w', L: wide }];
  if (narrow) layouts.push({ tag: 'n', L: narrow });

  const g = graph;
  const idx = new Map(g.nodes.map((x, i) => [x.id, 'n' + i]));
  const gidx = new Map(g.groups.map((x, i) => [x.id, 'g' + i]));
  const refId = (id) => idx.get(id) || gidx.get(id);

  // Reading order follows the wide layout.
  const order = [...wide.nodes].filter((x) => x.shape !== 'start').sort((a, b) => wide.order.get(a.id) - wide.order.get(b.id));
  const orderOf = new Map(order.map((x, i) => [x.id, i]));

  const rules = (tag, L) => {
    const pre = tag === 'w' ? `.dg${n}` : `.dg${n}.is-narrow`;
    const out = [`${pre} .fd-dg-stage{width:${L.width}px;height:${L.height}px}`];
    for (const x of L.nodes) out.push(`${pre} .${idx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);
    for (const x of L.groups) out.push(`${pre} .${gidx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);
    return out;
  };
  // Each distinct colour set becomes one rule; the stylesheet is external, so CSP allows it.
  const palette = new Map();
  const stClass = (st) => {
    if (!st || (!st.fill && !st.stroke)) return '';
    const key = [st.fill, st.stroke, st.color].join('|');
    if (!palette.has(key)) palette.set(key, { k: palette.size, st });
    return ' st' + palette.get(key).k + (st.fill ? ' colored' : '');
  };
  const css = [...rules('w', wide)];
  if (narrow) {
    // Phones with no script get the narrow layout from the media query.
    const body = rules('n', narrow).map((r) => r.replace(`.dg${n}.is-narrow`, `.dg${n}:not(.is-wide)`));
    css.push(`@media (max-width:700px){${body.join('')}}`);
    css.push(...rules('n', narrow));
    css.push(`.dg${n}.is-wide .fd-dg-stage{width:${wide.width}px;height:${wide.height}px}`);
    for (const x of wide.nodes) css.push(`.dg${n}.is-wide .${idx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);
    for (const x of wide.groups) css.push(`.dg${n}.is-wide .${gidx.get(x.id)}{left:${r1(x.x)}px;top:${r1(x.y)}px;width:${x.w}px;height:${x.h}px}`);
    css.push(`.dg${n} .eg-n{display:none}`);
    css.push(`@media (max-width:700px){.dg${n}:not(.is-wide) .eg-w{display:none}.dg${n}:not(.is-wide) .eg-n{display:block}}`);
    css.push(`.dg${n}.is-narrow .eg-w{display:none}.dg${n}.is-narrow .eg-n{display:block}`);
    css.push(`.dg${n}.is-wide .eg-w{display:block}.dg${n}.is-wide .eg-n{display:none}`);
  }

  const svgFor = (tag, L) => {
    const mk = `dg${n}-${tag}`;
    let svg = `<svg class="fd-dg-edges eg-${tag}" width="${L.width}" height="${L.height}" viewBox="0 0 ${L.width} ${L.height}" aria-hidden="true" focusable="false"><defs><marker id="${mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
    const ordered = [...L.routes].sort((a, b) => (a.edge.src ?? 1e9) - (b.edge.src ?? 1e9));
    for (const r of ordered) {
      const e = r.edge;
      const dashed = e.line === '-.->' ? ' dashed' : '';
      const head = e.line === '---' ? '' : ` marker-end="url(#${mk})"`;
      svg += `<g class="e${dashed}" data-from="${refId(g.edges[e.src]?.from ?? e.from)}" data-to="${refId(g.edges[e.src]?.to ?? e.to)}"><path d="${pathOf(r.pts)}"${head}/>`;
      if (r.label) {
        const w = Math.round(bare(r.label.text).length * 7.3 + 10);
        svg += `<rect x="${r1(r.label.x - w / 2)}" y="${r1(r.label.y - 11)}" width="${w}" height="22"/><text x="${r1(r.label.x)}" y="${r1(r.label.y)}" dy="5" text-anchor="middle">${richSvg(r.label.text)}</text>`;
      }
      svg += '</g>';
    }
    for (const l of L.loops) {
      const { x, y, w } = l.p;
      svg += `<g class="e" data-from="${refId(l.edge.from)}" data-to="${refId(l.edge.to)}"><path d="M${r1(x + w * 0.3)} ${r1(y)} C${r1(x + w * 0.3)} ${r1(y - 32)} ${r1(x + w * 0.7)} ${r1(y - 32)} ${r1(x + w * 0.7)} ${r1(y - 1)}" marker-end="url(#${mk})"/>`;
      if (l.edge.label) svg += `<text x="${r1(x + w / 2)}" y="${r1(y - 30)}" dy="-2" text-anchor="middle">${richSvg(l.edge.label)}</text>`;
      svg += '</g>';
    }
    return svg + '</svg>';
  };
  const svg = layouts.map(({ tag, L }) => svgFor(tag, L)).join('');

  let boxesHtml = '';
  for (const x of g.groups) boxesHtml += `<div class="g ${gidx.get(x.id)}${stClass(x.style)}"><span>${esc(x.label)}</span></div>`;
  for (const x of wide.nodes) {
    const cls = idx.get(x.id);
    if (x.shape === 'start') {
      boxesHtml += `<span class="n start ${cls}" data-id="${cls}" data-label="Start" aria-hidden="true"></span>`;
      continue;
    }
    const label = plain(x);
    const info = g.meta.info[x.id] || '';
    // Each source line is a block; the browser wraps it to the box in either layout.
    const inner = (x.title.length ? `<span class="t">${richHtml(x.title.join(' '))}</span>` : '') + (x.raw || []).map((b) => `<span class="b">${richHtml(b)}</span>`).join('');
    boxesHtml += `<button type="button" class="n ${cls}${x.dark ? ' dark' : ''}${stClass(x.style)}${x.shape === 'round' ? ' round' : ''}" data-id="${cls}" data-order="${orderOf.get(x.id)}" data-label="${esc(label)}"${info ? ` data-info="${esc(info)}"` : ''}>${mode === 'steps' ? `<span class="num" aria-hidden="true">${orderOf.get(x.id) + 1}</span>` : ''}${inner}</button>`;
  }

  for (const { k, st } of palette.values()) {
    const pre = `.fd-dg.dg${n}`;
    const ink = st.color || '#1a1a1a';
    css.push(`${pre} .n.st${k}{${st.fill ? `background:${st.fill};` : ''}${st.stroke ? `border-color:${st.stroke};` : ''}color:${ink}}`);
    css.push(`${pre} .g.st${k}{${st.stroke ? `border-color:${st.stroke}` : ''}}`);
  }

  const stepper =
    mode === 'steps'
      ? `<div class="fd-dg-bar"><button type="button" class="fd-dg-btn" data-act="prev" disabled>Previous</button><button type="button" class="fd-dg-btn" data-act="next">Next step</button><button type="button" class="fd-dg-btn" data-act="reset">Reset</button><span class="fd-dg-count" aria-hidden="true"></span></div>`
      : '';
  const hint = mode === 'steps' ? 'Press Next step to walk through the flow, or select any box.' : 'Select a box to see what it connects to.';
  const nameOf = (id) => plain(g.nodes.find((x) => x.id === id) ? wide.nodes.find((x) => x.id === id) : { title: [], body: [g.groups.find((y) => y.id === id)?.label || id] });
  const sr = g.edges.map((e) => `<li>${esc(nameOf(e.from))} to ${esc(nameOf(e.to))}${e.label ? ` (${esc(e.label)})` : ''}</li>`).join('');
  const title = meta.title || 'Diagram';
  const html = `<figure class="fd-dg dg${n}" data-mode="${mode}" data-w="${wide.width}" data-h="${wide.height}"${narrow ? ` data-nw="${narrow.width}" data-nh="${narrow.height}"` : ''} role="group" aria-label="${esc(title)}"><div class="fd-dg-scroll"><div class="fd-dg-stage">${svg}${boxesHtml}</div></div>${stepper}<p class="fd-dg-panel" role="status" aria-live="polite" data-hint="${esc(hint)}">${esc(hint)}</p>${meta.caption ? `<figcaption>${esc(meta.caption)}</figcaption>` : ''}<ul class="fd-dg-sr" aria-label="Connections in this diagram">${sr}</ul></figure>`;
  return { html, css: css.join('\n') };
}
