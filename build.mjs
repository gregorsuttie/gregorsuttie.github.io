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
      icon: meta.icon,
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
<link rel="stylesheet" href="${base}styles.css">
</head>
<body>
<header class="top">
  <a class="brand" href="${base}">${esc(site.title)}</a>
  <nav>
    <a href="${base}">Catalog</a>
    ${site.repo ? `<a href="${esc(site.repo)}">GitHub</a>` : ''}
  </nav>
</header>
<main>
${body}
</main>
<footer>
  <span>&copy; ${new Date().getFullYear()} ${esc(site.author)}</span>
  ${site.repo ? `<a href="${esc(site.repo)}/issues/new">Report an issue</a>` : ''}
</footer>
<script src="${base}app.js"></script>
</body>
</html>
`;
}

// Each category gets a banner colour from this list of hues; a skill can override it with "hue" in metadata.json.
const HUES = [190, 228, 158, 38, 355, 275, 20, 320];
const hash = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const hueOf = (s) => (Number.isFinite(s.hue) ? s.hue : HUES[hash(s.category) % HUES.length]);

// Banner icons; pick one with "icon" in metadata.json, otherwise the category decides.
const ICONS = {
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  hexagon: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>',
  chart: '<path d="M3 17l5-6 4 4 4-7 5 5"/><path d="M3 21h18"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  cloud: '<path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 18z"/>',
  code: '<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M13.5 5l-3 14"/>',
  box: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16"/><path d="M10 10v9"/>',
};
const iconOf = (s) => {
  const names = Object.keys(ICONS);
  return ICONS[s.icon] || ICONS[names[hash(s.category) % names.length]];
};
const banner = (s, tag) => `<div class="banner">
    <span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${iconOf(s)}</svg></span>
    <${tag}>${esc(s.title)}</${tag}>
  </div>`;
const details = (s) => `<p class="meta"><span class="pill">${esc(s.category)}</span>${
  [s.level && titleCase(s.level), s.version && `v${s.version}`].filter(Boolean).map((d) => `<span>${esc(d)}</span>`).join('')}</p>`;
const tagPills = (s) => s.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('');

function card(s, base) {
  const search = [s.title, s.description, s.category, ...s.tags].join(' ').toLowerCase();
  return `<a class="card" href="${base}skills/${s.slug}/" data-category="${esc(s.category)}" data-search="${esc(search)}" style="--h:${hueOf(s)}">
  ${banner(s, 'h3')}
  <div class="body">
    ${details(s)}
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
  ${banner(s, 'h1')}
  ${details(s)}
</div>
<p class="lede">${esc(s.description)}</p>
<div class="tags">${tagPills(s)}</div>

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
  }
  console.log(`Built ${skills.length} skill(s) into dist/`);
}

function serve(port = 4000) {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.md': 'text/plain' };
  createServer((req, res) => {
    let path = join(out, decodeURIComponent(req.url.split('?')[0]));
    if (!path.startsWith(out)) { res.writeHead(403).end(); return; }
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': `${types[extname(path)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(readFileSync(path));
  }).listen(port, () => console.log(`Preview at http://localhost:${port}`));
}

build();
if (process.argv.includes('--serve')) serve();
