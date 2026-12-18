// Per-page social images (1200x630) from the built site's own metadata.
// Usage: node scripts/make_social_images.mjs [dist] [outDir]
// Needs playwright-core and a Chromium binary (set CHROMIUM=/path/to/chrome).
// Run `npm run build` first, then commit the images it writes.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const DIST = process.argv[2] || 'dist';
const OUT = process.argv[3] || 'theme/static/og';
fs.mkdirSync(OUT, { recursive: true });

const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const strip = (s) => dec(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.html')) out.push(f);
  }
  return out;
}

const ICONS = {
  lending: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
  marketplace: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 2.7 3S9.3 10.7 9.3 9c0 1.7 1.3 3 2.7 3s2.7-1.3 2.7-3c0 1.7 1.3 3 2.7 3S20 10.7 20 9M10 20v-5h4v5"/>',
  insurance: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4"/>',
  claims: '<path d="M9 4h6v3H9zM7 5.5H5V21h14V5.5h-2M9 14l2 2 4-4"/>',
  essay: '<path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5"/>',
  agents: '<path d="M5 6h4v4H5zM15 6h4v4h-4zM10 15h4v4h-4zM9 8h6M7 10v3l3 2M17 10v3l-3 2"/>',
  graph: '<circle cx="6" cy="7" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="13" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M8 7.5l8-1M7 8.5l4 3.2M17 7.8l-4 4M11 14.8l-5 2.2M13 14.8l5 2.2"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5"/>',
  book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>',
  path: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  work: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
};

function classify(rel, h1, title) {
  const p = rel.replace(/index\.html$/, '');
  if (rel === 'index.html') return { kicker: '', icon: null, home: true, sub: 'AI-native product leader and 0\u21921 fintech builder' };
  if (p === 'about/') return { kicker: 'About', icon: 'person' };
  if (p === 'portfolio/') return { kicker: 'Portfolio', icon: 'work' };
  if (p === 'portfolio/experience.html') return { kicker: 'Portfolio', icon: 'work' };
  if (p.startsWith('portfolio/products/')) {
    const icon = /finance-los/.test(p) ? 'lending' : /msme/.test(p) ? 'marketplace' : /marsh/.test(p) ? 'insurance' : 'claims';
    return { kicker: 'Work experience', icon };
  }
  if (p === 'books/') return { kicker: 'Books', icon: 'book' };
  if (p === 'books/forward-deployed/') return { kicker: 'Book', icon: 'book' };
  const ch = p.match(/^books\/forward-deployed\/chapters\/(\d+)-/);
  if (ch) return { kicker: `Forward-deployed · chapter ${Number(ch[1])} of 16`, number: String(Number(ch[1])).padStart(2, '0') };
  if (p === 'musings/') return { kicker: 'Essays and built systems', icon: 'essay' };
  if (/market-research/.test(p)) return { kicker: 'Built system', icon: 'agents' };
  if (p.startsWith('musings/')) return { kicker: 'Essay', icon: 'essay' };
  if (p === 'learning-zone/') return { kicker: 'AI knowledge graph', icon: 'graph' };
  if (p.startsWith('learning-zone/learning-paths/')) return { kicker: 'AI knowledge graph · learning path', icon: 'path' };
  if (p.startsWith('learning-zone/')) return { kicker: 'AI knowledge graph · module', icon: 'graph' };
  return { kicker: 'Forward-deployed', icon: null };
}

function firstSentence(d, max = 120) {
  d = d.replace(/\s+/g, ' ').trim();
  if (d.length <= max) return d;
  const cut = d.slice(0, max);
  const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  if (i > 60) return cut.slice(0, i + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\u2014-]+$/, '') + '\u2026';
}

const pages = [];
for (const f of walk(DIST)) {
  const rel = path.relative(DIST, f).split(path.sep).join('/');
  if (/README\.html$/.test(rel) || rel === '404.html') continue;
  if (/\/outputs\//.test(rel) || /^books\/prompt-engineering-guide/.test(rel)) continue;
  const parts = rel.split('/');
  // Learning Zone: one image per module, learning path and landing page.
  if (parts[0] === 'learning-zone') {
    const ok = rel === 'learning-zone/index.html' || (parts.length === 3 && parts[2] === 'index.html' && !['graph', 'explainers', 'learning-paths'].includes(parts[1]) ) || (parts[1] === 'learning-paths' && parts.length === 3) || (parts.length === 3 && ['graph', 'explainers'].includes(parts[1]));
    if (!ok) continue;
  }
  const h = fs.readFileSync(f, 'utf8');
  if (/<title>Redirecting/.test(h)) continue;
  const t = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  let d0 = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const d = d0;
  const h1 = (h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
  if (!t || !d) continue;
  let title = strip(h1 || t).replace(/^\d+\.\s+/, '');
  if (rel === 'index.html') title = 'Aakash Aggarwal';
  const meta = classify(rel, title, strip(t));
  const slug = rel.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/index$/, 'home').replace(/\//g, '--') || 'home';
  if (rel === 'index.html') d0 = 'I design the operating model first: agents build, people approve, and every failure becomes a rule in the harness.';
  pages.push({ rel, slug, title, desc: firstSentence(strip(dec(d0)).replace(/^Case study:\s*/i, '').replace(/^./, (c) => c.toUpperCase())), ...meta, home: rel === 'index.html' });
}

const mark = 'data:image/png;base64,' + fs.readFileSync(path.join(DIST, 'mark-64.png')).toString('base64');
const wash = fs.existsSync(path.join(DIST, 'wash.jpg')) ? 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIST, 'wash.jpg')).toString('base64') : '';

function html(p) {
  const long = p.title.length;
  const size = long <= 24 ? 84 : long <= 36 ? 72 : long <= 52 ? 62 : long <= 72 ? 54 : 46;
  const motif = p.number
    ? `<div class="num">${p.number}</div>`
    : p.icon
      ? `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[p.icon]}</svg>`
      : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;background:#08080a;font-family:Inter,system-ui,sans-serif;color:#fff;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(760px 420px at 100% 100%,rgba(38,132,165,.32),transparent 62%),radial-gradient(520px 320px at 100% 0%,rgba(20,70,130,.22),transparent 65%)}
.rule{position:absolute;left:80px;right:80px;bottom:96px;height:1px;background:rgba(255,255,255,.18)}
.top{position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:14px;font-size:22px;font-weight:600;color:#d4d4d8}
.top img{width:44px;height:44px;display:block}
.main{position:absolute;left:80px;top:140px;height:372px;width:${p.number ? 720 : p.icon ? 740 : 940}px;display:flex;flex-direction:column;justify-content:center}
.kicker{font-size:24px;font-weight:600;color:#9a9aa2;margin-bottom:22px}
h1{font-size:${size}px;line-height:1.06;font-weight:700;letter-spacing:-.025em;color:#fff;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;flex:none;padding-bottom:.14em}
.sub{margin-top:6px;font-size:36px;line-height:1.25;font-weight:600;color:#e4e4e7;letter-spacing:-.01em}
.desc{margin-top:24px;font-size:26px;line-height:1.38;color:#a1a1aa;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.foot{position:absolute;left:80px;bottom:44px;right:80px;display:flex;justify-content:space-between;font-size:22px;color:#9a9aa2}
.foot b{color:#e4e4e7;font-weight:600}
.ico{position:absolute;right:80px;top:150px;width:300px;height:300px;opacity:.9}
.num{position:absolute;right:70px;top:120px;font-size:300px;line-height:1;font-weight:800;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:2px rgba(255,255,255,.28)}
</style></head><body><div class="bg"></div>
<div class="top"><img src="${mark}" alt=""><span>Forward-deployed</span></div>
${motif}
<div class="main">${p.kicker ? `<div class="kicker">${esc(p.kicker)}</div>` : ''}<h1>${esc(p.title)}</h1>${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}<div class="desc">${esc(p.desc)}</div></div>
<div class="rule"></div>
<div class="foot"><span>${p.home ? '' : '<b>Aakash Aggarwal</b> · AI-native product leader'}</span><span>forward-deployed.in</span></div>
</body></html>`;
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })).newPage();
for (const p of pages) {
  await page.setContent(html(p), { waitUntil: 'load' });
  await page.screenshot({ path: path.join(OUT, p.slug + '.jpg'), type: 'jpeg', quality: 88 });
}
// The home card is also the site's fallback image.
if (fs.existsSync(path.join(OUT, 'home.jpg'))) fs.copyFileSync(path.join(OUT, 'home.jpg'), path.join(path.dirname(OUT), 'social.jpg'));
console.log(pages.length, 'images');
await browser.close();
