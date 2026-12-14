import MarkdownIt from 'markdown-it';
import { renderDiagram } from './diagram.js';

// Renders markdown to HTML with two custom conventions layered on GFM:
//   1. An image immediately followed by an italic-only paragraph becomes a
//      <figure><img><figcaption> instead of a bare <img> + <p><em>.
//   2. ⟦bracketed text⟧ becomes <span class="fd-slot"> — a visibly marked
//      placeholder for content the author still needs to fill in.
// A paragraph that is *entirely* bold text becomes a <p class="fd-claim">
// display statement, matching how the source manuscript uses bold-only
// paragraphs as standalone claims rather than emphasis within prose.
//   3. A relative link to another .md source (as authors naturally write
//      when cross-linking pages, e.g. "[Experience](experience.md)") is
//      rewritten to .html — the same convention SUMMARY.md links already
//      get via normalizeHref, applied to inline content links too. A link to
//      a README.md becomes the clean directory URL instead ("README.md" ->
//      "./", "forward-deployed/README.md#x" -> "forward-deployed/#x").
//   4. A ```mermaid fence becomes an interactive diagram (see diagram.js): boxes
//      are buttons, positions come from a per-page stylesheet collected in
//      env.dgCss, which the build writes out.
//   5. <!-- HTML comments --> pass through untouched (html:false would
//      otherwise print them as visible text), so authors can leave
//      TODO(Aakash) notes in the source without publishing them.
// `readmeIndex: false` keeps README.md links as README.html (the Learning Zone
// serves its READMEs as README.html, with no index.html beside them).
export function createRenderer({ highlighter, readmeIndex = true }) {
  const md = new MarkdownIt({ html: false, linkify: true, typographer: true });

  const defaultFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    if (token.info.trim() !== 'mermaid') return defaultFence(tokens, idx, options, env, self);
    env.dgCss = env.dgCss || [];
    const { html, css } = renderDiagram(token.content, env.dgCss.length + 1);
    env.dgCss.push(css);
    return html + '\n';
  };

  const defaultLinkOpen = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const hrefIdx = token.attrIndex('href');
    if (hrefIdx >= 0) {
      const href = token.attrs[hrefIdx][1];
      if (!/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith('//') && /\.md(?=$|#)/.test(href)) {
        token.attrs[hrefIdx][1] = href
          .replace(/(^|\/)README\.md(?=$|#)/, (_m, lead) => (readmeIndex ? (lead ? lead : './') : `${lead}README.md`))
          .replace(/\.md(?=$|#)/, '.html');
      }
    }
    return defaultLinkOpen(tokens, idx, options, env, self);
  };

  md.renderer.rules.image = (tokens, idx) => {
    const token = tokens[idx];
    const src = token.attrGet('src');
    const alt = token.content;
    return `<img src="${src}" alt="${escapeAttr(alt)}" loading="lazy">`;
  };

  const defaultParagraphOpen = md.renderer.rules.paragraph_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
  md.renderer.rules.paragraph_open = (tokens, idx, options, env, self) => {
    if (isBoldOnlyParagraph(tokens, idx)) return '<p class="fd-claim">';
    return defaultParagraphOpen(tokens, idx, options, env, self);
  };

  md.renderer.rules.text = (tokens, idx) => {
    return escapeHtml(tokens[idx].content).replace(
      /⟦([^⟧]+)⟧/g,
      '<span class="fd-slot">⟦$1⟧</span>',
    );
  };

  if (highlighter) {
    md.options.highlight = (code, lang) => {
      try {
        return highlighter.codeToHtml(code, { lang: lang || 'text', theme: 'github-dark' });
      } catch {
        return `<pre class="fallback"><code>${escapeHtml(code)}</code></pre>`;
      }
    };
  }

  return { render: (src, env = {}) => restoreComments(mergeFigureCaptions(md.render(stashComments(src), env))) };
}

// HTML comments are swapped for private-use markers before markdown-it sees
// them and restored afterwards; a comment that sat alone on its line is
// restored bare, not wrapped in an empty <p>.
const COMMENT_RE = /<!--[\s\S]*?-->/g;
const comments = [];
function stashComments(src) {
  comments.length = 0;
  return src.replace(COMMENT_RE, (c) => `\uE000${comments.push(c) - 1}\uE001`);
}
function restoreComments(html) {
  return html
    .replace(/<p>\uE000(\d+)\uE001<\/p>/g, (_m, i) => comments[i])
    .replace(/\uE000(\d+)\uE001/g, (_m, i) => comments[i]);
}

// String-level post-process: "<p><img ...></p>\n<p><em>Figure ...</em></p>"
// becomes a proper <figure>/<figcaption> pair. Simpler and far more robust
// than mutating markdown-it's token stream mid-render.
const FIGURE_RE =
  /<p><img ([^>]*)><\/p>\s*<p><em>(Figure[\s\S]*?)<\/em><\/p>/g;

function mergeFigureCaptions(html) {
  return html.replace(FIGURE_RE, (_match, imgAttrs, caption) => {
    return `<figure class="fd-plate"><div class="fd-plate-frame"><img ${imgAttrs}></div><figcaption>${caption}</figcaption></figure>`;
  });
}

function isBoldOnlyParagraph(tokens, openIdx) {
  const inline = tokens[openIdx + 1];
  if (!inline || inline.type !== 'inline') return false;
  const c = inline.children;
  if (!c || c.length < 3) return false;
  return (
    c[0].type === 'strong_open' &&
    c[c.length - 1].type === 'strong_close' &&
    !c.some((t) => t.type === 'softbreak' || t.type === 'hardbreak')
  );
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, '&quot;');
}
