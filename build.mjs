// Builds the skills gallery into ./dist. No dependencies.
//   node build.mjs           build once
//   node build.mjs --serve   build, then preview at http://localhost:4000
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');
const site = JSON.parse(readFileSync(join(root, 'site.json'), 'utf8'));

// Added to the stylesheet and script links so browsers fetch the new files after each deploy.
const stamp = Date.now().toString(36);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const titleCase = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

// Reads the `key: value` lines at the top of a SKILL.md (between the --- lines).
function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = {};
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return data;
}

function loadSkills() {
  const dir = join(root, 'skills');
  const skills = [];
  for (const slug of readdirSync(dir)) {
    const folder = join(dir, slug);
    if (slug.startsWith('_') || !statSync(folder).isDirectory()) continue;
    const file = join(folder, 'SKILL.md');
    if (!existsSync(file)) { console.warn(`skipped ${slug}: no SKILL.md`); continue; }
    const source = readFileSync(file, 'utf8');
    const fm = frontmatter(source);
    const metaFile = join(folder, 'metadata.json');
    const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {};
    skills.push({
      slug,
      title: meta.title || titleCase(slug),
      description: meta.description || fm.description || '',
      category: meta.category || 'Uncategorised',
      tags: meta.tags || [],
      level: meta.level || '',
      version: meta.version || '',
      platforms: meta.platforms || [],
      hue: meta.hue,
      cover: ['svg', 'png', 'jpg', 'jpeg', 'webp'].map((e) => `cover.${e}`).find((f) => existsSync(join(folder, f))),
      source,
    });
  }
  return skills.sort((a, b) => a.title.localeCompare(b.title));
}

function page({ title, base, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(site.tagline)}">
<link rel="stylesheet" href="${base}styles.css?v=${stamp}">
<script>document.documentElement.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');</script>
</head>
<body>
<header class="top">
  <a class="brand" href="${base}">${esc(site.title)}</a>
  <nav>
    <a href="${base}">Catalog</a>
    ${site.repo ? `<a href="${esc(site.repo)}">GitHub</a>` : ''}
    <button id="theme" class="theme" type="button"></button>
  </nav>
</header>
<main>
${body}
</main>
<footer>
  <span>&copy; ${new Date().getFullYear()} ${esc(site.author)}</span>
  ${site.repo ? `<a href="${esc(site.repo)}/issues/new">Report an issue</a>` : ''}
</footer>
<script src="${base}app.js?v=${stamp}"></script>
</body>
</html>
`;
}

// Each category gets an accent colour from this list of hues; a skill can override it with "hue" in metadata.json.
const HUES = [190, 228, 158, 38, 355, 275, 20, 320];
const hash = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const hueOf = (s) => (Number.isFinite(s.hue) ? s.hue : HUES[hash(s.category) % HUES.length]);

// A skill's own cover image if it has one. Otherwise Azure skills (an "azure" tag or an
// "Azure ..." category) get the shared Azure cover, and everything else the shared default.
const isAzure = (s) => /^azure/i.test(s.category) || s.tags.some((t) => /^azure$/i.test(t));
const coverSrc = (s, base) => (s.cover ? `${base}skills/${s.slug}/${s.cover}` : `${base}${isAzure(s) ? 'azure-cover.svg' : 'default-cover.svg'}`);
const details = (s) => `<p class="meta"><span class="pill">${esc(s.category)}</span>${
  [s.level && titleCase(s.level), s.version && `v${s.version}`].filter(Boolean).map((d) => `<span>${esc(d)}</span>`).join('')}</p>`;
const tagPills = (s) => s.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('');

function card(s, base) {
  const search = [s.title, s.description, s.category, ...s.tags].join(' ').toLowerCase();
  return `<a class="card" href="${base}skills/${s.slug}/" data-category="${esc(s.category)}" data-search="${esc(search)}" style="--h:${hueOf(s)}">
  <img class="cover" src="${coverSrc(s, base)}" alt="" loading="lazy" width="640" height="360">
  <div class="body">
    ${details(s)}
    <h3>${esc(s.title)}</h3>
    <p>${esc(s.description)}</p>
    <div class="tags">${tagPills(s)}</div>
  </div>
</a>`;
}

function indexPage(skills) {
  const categories = [...new Set(skills.map((s) => s.category))].sort();
  const chips = ['All', ...categories]
    .map((c, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-filter="${esc(c)}">${esc(c)}</button>`).join('');
  return page({
    title: site.title,
    base: './',
    body: `<section class="hero">
  <p class="eyebrow">${skills.length} skill${skills.length === 1 ? '' : 's'}</p>
  <h1>${esc(site.heading)}</h1>
  <p class="lede">${esc(site.tagline)}</p>
</section>
<section class="filters">
  <input id="search" type="search" placeholder="Search skills" aria-label="Search skills">
  <div class="chips">${chips}</div>
</section>
<section class="grid" id="grid">
${skills.map((s) => card(s, './')).join('\n')}
</section>
<p class="empty" id="empty" hidden>No skills match. Try clearing the search.</p>`,
  });
}

function skillPage(s) {
  return page({
    title: `${s.title} | ${site.title}`,
    base: '../../',
    body: `<p class="crumbs"><a href="../../">Catalog</a> / ${esc(s.category)} / ${esc(s.title)}</p>
<div class="skill-head" style="--h:${hueOf(s)}">
  <div>
    ${details(s)}
    <h1>${esc(s.title)}</h1>
    <p class="lede">${esc(s.description)}</p>
    <div class="tags">${tagPills(s)}</div>
  </div>
  <img class="cover" src="${coverSrc(s, '../../')}" alt="" width="640" height="360">
</div>

<h2>Install</h2>
<p>Save the file below as <code>SKILL.md</code> in a folder named <code>${esc(s.slug)}</code> inside your skills directory, for example <code>.claude/skills/${esc(s.slug)}/</code> for Claude Code or <code>.github/skills/${esc(s.slug)}/</code> for GitHub Copilot.</p>
<p><a class="button" href="SKILL.md" download>Download SKILL.md</a></p>

<h2>SKILL.md</h2>
<div class="code">
  <button class="copy" data-copy="skill-source">Copy</button>
  <pre id="skill-source">${esc(s.source)}</pre>
</div>
${s.platforms.length ? `<h2>Works with</h2><p>${s.platforms.map(esc).join(', ')}</p>` : ''}`,
  });
}

function build() {
  const skills = loadSkills();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(root, 'assets'), out, { recursive: true });
  writeFileSync(join(out, '.nojekyll'), '');
  writeFileSync(join(out, 'index.html'), indexPage(skills));
  for (const s of skills) {
    const dir = join(out, 'skills', s.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), skillPage(s));
    writeFileSync(join(dir, 'SKILL.md'), s.source);
    if (s.cover) cpSync(join(root, 'skills', s.slug, s.cover), join(dir, s.cover));
  }
  console.log(`Built ${skills.length} skill(s) into dist/`);
}

function serve(port = 4000) {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.md': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
  createServer((req, res) => {
    let path = join(out, decodeURIComponent(req.url.split('?')[0]));
    if (!path.startsWith(out)) { res.writeHead(403).end(); return; }
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    res.end(readFileSync(path));
  }).listen(port, () => console.log(`Preview at http://localhost:${port}`));
}

build();
if (process.argv.includes('--serve')) serve();
