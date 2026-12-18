# forward-deployed

A personal GitBook-style site, built by a small custom static site generator and deployed to [forward-deployed.in](https://forward-deployed.in) via GitHub Pages.

## Structure

```
content/<space>/SUMMARY.md   # nav tree for that space
content/<space>/**/*.md      # pages
content/<space>/assets/      # images referenced by that space's pages
generator/                   # the build tool (markdown -> static HTML)
theme/                       # page template + CSS/JS
```

Each top-level folder under `content/` is a "space" (its own sidebar and URL prefix). Current spaces: `manuscripts`, `personal-notes`, `project-docs`, `research`.

## Adding a page

1. Add a markdown file under the right space's folder.
2. Link it from that space's `SUMMARY.md` (nest it under a `##` heading to group it, or indent two spaces under another link to nest it in the sidebar).
3. Push to `main` — GitHub Actions rebuilds and redeploys automatically.

A build fails loudly (and does not deploy) if `SUMMARY.md` links to a file that doesn't exist.

## URLs

A `README.md` compiles to `index.html` in its folder, so it is served at the clean directory URL (`/about/`, `/books/forward-deployed/`). The build also writes a `README.html` redirect stub next to each one, so old links keep working.

Pages listed in `UNLISTED` in `generator/build.js` stay live but are removed from indexes, the sidebar, the sitemap and `llms.txt`, and marked `noindex`.

## Audit

```
npm run build
npm run audit   # links, README.html stubs, SEO metadata, sitemap, llms.txt
```

## Local development

```
npm install
npm run build   # writes static site to dist/
npm run serve   # serve dist/ locally
```

## Portfolio work-experience pages

`docs/portfolio-page-structure.md` defines the structure every work-experience page follows, the evidence each section needs, and what never gets published. `docs/context-requests/` holds the question packs used to collect source material for each one: `jsw-one-finance-los.md`, and `portfolio-page.md`, a template for the other three. `docs/interactive-diagrams.md` explains how to write interactive diagrams in Mermaid. `docs/jofl-los-visual-contract.html` is the visual contract for the JSW One Finance page. `docs/portfolio-voice.md` sets the writing voice, taken from the `gatsby` repo, and `npm run check:prose` checks it.

## Social images

Each page has its own 1200×630 social image in `theme/static/og/`, named after the page's path. After titles or descriptions change, run `npm run build`, then `CHROMIUM=/path/to/chrome node scripts/make_social_images.mjs` (it needs `playwright-core`), and commit the images. `npm run audit` fails if a page has no image or uses the default one.
