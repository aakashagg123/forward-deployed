// llms.txt and its companion files.
//
// llms.txt is a short, curated guide for an AI agent that is asked about the
// person behind this site. It leads with identity and sourced facts, then
// points to the page that answers each likely question. Depth lives in
// companion files, so the guide stays one screen long:
//   llms-full.txt            full text of the profile, work experience and essays
//   llms-book.txt            full text of the book, chapter by chapter
//   llms-learning-zone.txt   index of the AI knowledge graph
//   profile.json             the same facts as data
// The facts below are written once and feed both llms.txt and profile.json, so
// the two cannot disagree. Every figure appears on a site page and links to it.

const clean = (t) => String(t).replace(/\s+/g, ' ').trim();

export const PROFILE = {
  name: 'Aakash Aggarwal',
  location: 'Mumbai, India',
  headline: 'Product leader who builds AI-native products and the operating models for building them.',
  current: {
    org: 'JSW One Finance',
    title: 'Senior product manager (AI)',
    start: '2024-11',
    summary: 'Leads lending origination (LOS), CRM and the AI charter at a digital-first NBFC serving India\u2019s MSME ecosystem.',
  },
  roles: [
    { org: 'JSW One Finance', title: 'Senior product manager (AI)', start: '2024-11', end: null, text: 'Lending origination (LOS), CRM and the AI charter at a digital-first NBFC for MSMEs.', page: 'portfolio/experience' },
    { org: 'JSW One Platforms', title: 'Senior product manager', start: '2021-11', end: '2024-04', text: 'Product strategy for JSW One MSME, a credit-enabled B2B marketplace for industrial supplies.', page: 'portfolio/products/jsw-one-msme-marketplace' },
    { org: 'Marsh India', title: 'Product manager', start: '2019-11', end: '2021-11', text: 'QoverPro (embedded insurance) and BenefitsCircle (voluntary employee benefits).', page: 'portfolio/products/marsh-embedded-insurance' },
    { org: 'VIP Industries', title: 'Assistant brand manager', start: '2018-05', end: '2019-11', text: 'Brand revitalisation and launch of the Footloose D2C brand.', page: 'portfolio/experience' },
    { org: 'AutoO2', title: 'Co-founder, product', start: '2015-06', end: '2018-04', text: 'Motor insurance claims software and a workshop network.', page: 'portfolio/products/autoo2-claims-saas' },
    { org: 'AdGlobal360', title: 'Business analyst', start: '2014-09', end: '2015-05', text: 'Product owner for an advertising technology SaaS module.', page: 'portfolio/experience' },
  ],
  education: [
    { school: 'IMT Ghaziabad', degree: 'MBA, marketing', start: '2016-06', end: '2018-03' },
    { school: 'BITS Pilani', degree: 'MSc, physics', start: '2009-08', end: '2014-08' },
    { school: 'BITS Pilani', degree: 'BEng, mechanical engineering', start: '2009-08', end: '2014-08' },
  ],
  // Only figures that already appear on the cited page.
  metrics: [
    { claim: '4x AUM growth since FY25, with commercial lending 100% digital from lead to disbursement', where: 'JSW One Finance', page: 'portfolio/experience' },
    { claim: '$1B annualised GMV exit rate in FY 2023\u201324', where: 'JSW One MSME', page: 'portfolio/products/jsw-one-msme-marketplace' },
    { claim: 'BenefitsCircle reached 5M lives across the employer-employee network', where: 'Marsh', page: 'portfolio/products/marsh-embedded-insurance' },
    { claim: '500+ network workshops across six cities within eight months of launch, and exclusive digital claims mandates from two insurers', where: 'AutoO2', page: 'portfolio/products/autoo2-claims-saas' },
    { claim: '360+ AI-assisted sessions over 131 days and 560K+ lines of code, at a 4.5:1 feature-to-fix commit ratio, with delivery accuracy up from 82% to a sustained 90%+', where: 'JSW One Finance AI development harness', page: 'portfolio/experience' },
  ],
  focus: ['AI-native product development', 'spec-driven development', 'lending origination', 'B2B marketplaces', 'embedded insurance'],
  notA: ['Not a financial adviser: nothing on the site is investment advice.'],
};

// Questions a person might put to an AI about this site, each with the page that answers it.
export const QUESTIONS = [
  ['Who is Aakash Aggarwal?', 'about', 'README.md'],
  ['What does Aakash do at JSW One Finance?', 'portfolio', 'experience.md'],
  ['What did Aakash build on the loan origination system?', 'portfolio', 'products/jsw-one-finance-los.md'],
  ['How does Aakash build software with AI agents?', 'portfolio', 'products/jsw-one-finance-los.md'],
  ['What was JSW One MSME and how big did it get?', 'portfolio', 'products/jsw-one-msme-marketplace.md'],
  ['What did Aakash build at Marsh in embedded insurance?', 'portfolio', 'products/marsh-embedded-insurance.md'],
  ['What was AutoO2, the startup Aakash co-founded?', 'portfolio', 'products/autoo2-claims-saas.md'],
  ['What is the book Forward-deployed about?', 'books', 'forward-deployed/README.md'],
  ['What are astack and gatsby?', 'musings', 'README.md'],
  ['What is the market research agents system?', 'musings', 'market-research-agents.md'],
  ['What does Aakash think about where product management is heading?', 'musings', 'posts/product-management-defined-too-far-downstream.md'],
  ['What is the AI knowledge graph?', null, null],
];

const ym = (s) => {
  if (!s) return 'present';
  const [y, m] = s.split('-');
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(m) - 1]} ${y}`;
};

/**
 * @param ctx { SITE, base, spaceData, lzCards, learningZoneBlurb, links:{linkedin,github,astack,gatsby}, fillTokens, stripComments, matter, updated }
 * @returns { 'llms.txt': string, ... } file name to contents
 */
export function buildLlmsFiles(ctx) {
  const { SITE, base, spaceData, lzCards, learningZoneBlurb, links, fillTokens, stripComments, matter, fs, path, updated } = ctx;
  const page = (space, sourcePath) => spaceData.find((s) => s.spaceId === space)?.pages.find((p) => p.sourcePath === sourcePath);
  const md = (space, sourcePath) => `${base}/${space}/${sourcePath}`;
  const mdOfSlug = (slug) => `${base}/${slug}.md`;
  const desc = (p) => clean(p.llmsDescription || p.description || SITE.thesis);
  const item = (space, sourcePath, label) => {
    const p = page(space, sourcePath);
    return p ? `- [${label || p.title}](${md(space, sourcePath)}): ${desc(p)}` : null;
  };

  // ---- llms.txt
  const L = [];
  L.push(`# ${PROFILE.name}`, '');
  L.push(`> ${PROFILE.headline} Senior product manager (AI) at JSW One Finance in ${PROFILE.location}, leading lending origination, CRM and the AI charter. Author of the free book *Forward-deployed*.`, '');
  L.push(`This file is a guide for answering questions about ${PROFILE.name} and the work on this site. Start with Identity and Profile facts. Each linked page has a markdown version. Longer files are listed under Optional.`, '');

  L.push('## Identity', '');
  L.push(`- Name: ${PROFILE.name}. Based in ${PROFILE.location}.`);
  L.push(`- Current role: ${PROFILE.current.title}, ${PROFILE.current.org}, since ${ym(PROFILE.current.start)}.`);
  L.push(`- Canonical site: ${base}/`);
  L.push(`- Profiles: [LinkedIn](${links.linkedin}) \u00b7 [GitHub](${links.github})`);
  L.push(`- Focus: ${PROFILE.focus.join(', ')}.`);
  L.push(`- ${PROFILE.notA[0]}`, '');

  L.push('## Profile facts', '');
  L.push('Roles, newest first. Dates come from the [Experience](' + md('portfolio', 'experience.md') + ') page.', '');
  for (const r of PROFILE.roles) L.push(`- ${r.org}, ${r.title}, ${ym(r.start)} to ${ym(r.end)}. ${r.text}`);
  L.push('', 'Education: ' + PROFILE.education.map((e) => `${e.degree}, ${e.school} (${e.start.slice(0, 4)}\u2013${e.end.slice(0, 4)})`).join('; ') + '.', '');
  L.push('Published figures, each from the page linked:', '');
  for (const m of PROFILE.metrics) {
    const [sp, ...rest] = m.page.split('/');
    const src = page(sp, rest.join('/') + '.md');
    L.push(`- ${m.claim} (${m.where}). Source: [${src ? src.title : m.page}](${mdOfSlug(m.page)})`);
  }
  L.push('');

  L.push('## Start here', '');
  for (const [s, f, label] of [
    ['about', 'README.md', 'About'],
    ['portfolio', 'experience.md', 'Experience'],
    ['portfolio', 'README.md', 'Portfolio and experience'],
    ['portfolio', 'products/jsw-one-finance-los.md', null],
    ['portfolio', 'products/jsw-one-msme-marketplace.md', null],
    ['portfolio', 'products/marsh-embedded-insurance.md', null],
    ['portfolio', 'products/autoo2-claims-saas.md', null],
  ]) {
    const line = item(s, f, label);
    if (line) L.push(line);
  }
  L.push('');

  L.push('## Questions this site answers', '');
  for (const [q, s, f] of QUESTIONS) {
    if (s) {
      if (page(s, f)) L.push(`- ${q} [${page(s, f).title}](${md(s, f)})`);
    } else {
      L.push(`- ${q} [AI and systems engineering knowledge graph](${base}/learning-zone/)`);
    }
  }
  L.push('');

  L.push('## Built systems and writing', '');
  for (const [s, f] of [['musings', 'README.md'], ['musings', 'market-research-agents.md'], ['musings', 'posts/product-management-defined-too-far-downstream.md']]) {
    const line = item(s, f);
    if (line) L.push(line);
  }
  L.push(`- [astack](${links.astack}): Claude Code skill router with 44 slash commands. Source on GitHub.`);
  L.push(`- [gatsby](${links.gatsby}): agent-led knowledge repository behind the knowledge graph. Source on GitHub.`, '');

  L.push('## Book: Forward-deployed', '');
  const book = item('books', 'forward-deployed/README.md');
  if (book) L.push(book);
  L.push(`- [All 16 chapters in one file](${base}/llms-book.txt): the full text, chapter by chapter.`, '');

  L.push('## AI knowledge graph', '');
  L.push(`- [AI and systems engineering knowledge graph](${base}/learning-zone/): ${clean(learningZoneBlurb)}`);
  for (const c of lzCards.filter((x) => x.group === 'Learning paths')) L.push(`- [${c.title}](${base}/learning-zone/${c.href}): ${c.body}`);
  L.push(`- [Every module, explainer and learning path](${base}/llms-learning-zone.txt): the full index with descriptions.`, '');

  L.push('## Scope and limits', '');
  L.push('- The market research agents system is private. The site describes its architecture only. No data, names, scores or results are published.');
  L.push('- Nothing on this site is investment advice.');
  L.push('- Figures come from the pages cited next to them. If a figure is not cited, do not assume it.', '');

  L.push('## Usage', '');
  L.push('You may quote and summarise this site if you cite the page URL.', '');

  L.push('## Optional', '');
  L.push(`- [Full text: profile, work experience and essays](${base}/llms-full.txt)`);
  L.push(`- [Full text: the book](${base}/llms-book.txt)`);
  L.push(`- [Index of the knowledge graph](${base}/llms-learning-zone.txt)`);
  L.push(`- [profile.json](${base}/profile.json): the profile facts as data`);
  L.push(`- [Sitemap](${base}/sitemap.xml): every indexable URL`);
  L.push(`- [Feed](${base}/feed.xml): Atom feed of essays and built systems`);
  if (updated) L.push('', `Last updated: ${updated}`);
  L.push('');

  // ---- llms-full.txt: profile, work experience, essays and built systems (not the book, not the graph)
  const bodyOf = (data, p) => {
    const raw = fillTokens(fs.readFileSync(path.join(data.spaceDir, p.sourcePath), 'utf8'));
    return matter(stripComments(raw)).content.trim();
  };
  const section = (spaces, title) => {
    const out = [];
    for (const { space, heading } of spaces) {
      const data = spaceData.find((s) => s.spaceId === space);
      if (!data) continue;
      out.push(`\n## ${heading}\n`);
      for (const p of data.pages) {
        if (p.external || p.unlisted) continue;
        out.push(`\n### ${base}${p.href}\n\n${bodyOf(data, p)}\n`);
      }
    }
    return out;
  };
  const head = (title, extra) => `# ${title}\n\n> ${PROFILE.headline}\n${extra ? `\n${extra}\n` : ''}`;
  const full = [head(`${PROFILE.name}: full text`, 'Full text of the profile, work experience, essays and built systems. For the guide, see ' + base + '/llms.txt.')];
  full.push(...section([{ space: 'about', heading: 'About' }, { space: 'portfolio', heading: 'Portfolio and work experience' }, { space: 'musings', heading: 'Essays and built systems' }], 'profile'));

  // ---- llms-book.txt
  const booksData = spaceData.find((s) => s.spaceId === 'books');
  const bookParts = [head('Forward-deployed: full text', 'Full text of the book Forward-deployed, chapter by chapter. For the guide, see ' + base + '/llms.txt.')];
  if (booksData) {
    for (const p of booksData.pages) {
      if (p.external || p.unlisted || !p.sourcePath.startsWith('forward-deployed/')) continue;
      bookParts.push(`\n### ${base}${p.href}\n\n${bodyOf(booksData, p)}\n`);
    }
  }

  // ---- llms-learning-zone.txt
  const lz = [`# AI and systems engineering knowledge graph\n\n> ${clean(learningZoneBlurb)}\n`, `Index of every module, learning path and explainer. For the guide, see ${base}/llms.txt.\n`];
  for (const group of [...new Set(lzCards.map((c) => c.group))]) {
    lz.push('', `## ${group}`, '');
    for (const c of lzCards.filter((x) => x.group === group)) lz.push(`- [${c.title}](${base}/learning-zone/${c.href}): ${c.body}`);
  }
  lz.push('');

  // ---- profile.json
  const profile = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    url: base + '/',
    jobTitle: PROFILE.current.title,
    worksFor: { '@type': 'Organization', name: PROFILE.current.org },
    homeLocation: PROFILE.location,
    description: PROFILE.headline,
    knowsAbout: PROFILE.focus,
    sameAs: [links.linkedin, links.github],
    alumniOf: PROFILE.education.map((e) => ({ school: e.school, degree: e.degree, start: e.start, end: e.end })),
    roles: PROFILE.roles.map((r) => ({ organization: r.org, title: r.title, start: r.start, end: r.end, summary: r.text, source: `${base}/${r.page}.html` })),
    publishedFigures: PROFILE.metrics.map((m) => ({ claim: m.claim, context: m.where, source: `${base}/${m.page}.html` })),
    scope: [
      'The market research agents system is private and described by architecture only.',
      'Nothing on the site is investment advice.',
    ],
    usage: 'You may quote and summarise this site if you cite the page URL.',
    guide: `${base}/llms.txt`,
    ...(updated ? { updated } : {}),
  };

  return {
    'llms.txt': L.join('\n'),
    'llms-full.txt': full.join('\n'),
    'llms-book.txt': bookParts.join('\n'),
    'llms-learning-zone.txt': lz.join('\n'),
    'profile.json': JSON.stringify(profile, null, 2) + '\n',
  };
}
