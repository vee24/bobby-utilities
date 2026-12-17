// Builds the static site into _site/: copies the home page and every tool,
// and writes tools.json from each tool's <title> and <meta> tags.
// Plain Node (18+), no packages. Run: node build-index.mjs
import { readdir, readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = import.meta.dirname ?? '.';
const OUT = join(ROOT, '_site');
const TOOLS = join(ROOT, 'tools');

const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const meta = (html, name) => {
  const tag = html.match(new RegExp(`<meta[^>]+name=["']${name}["'][^>]*>`, 'i'))?.[0];
  const v = tag?.match(/content=["']([^"']*)["']/i)?.[1];
  return v === undefined ? '' : decode(v.trim());
};

const tools = [];
const problems = [];
for (const dir of (await readdir(TOOLS, { withFileTypes: true })).filter(d => d.isDirectory())) {
  if (dir.name.startsWith('_') || dir.name.startsWith('.')) continue;   // _template and drafts are skipped
  const file = join(TOOLS, dir.name, 'index.html');
  let html;
  try { html = await readFile(file, 'utf8'); } catch { problems.push(`tools/${dir.name}: no index.html`); continue; }
  const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? '');
  const description = meta(html, 'description');
  if (!title) problems.push(`tools/${dir.name}: missing <title>`);
  if (!description) problems.push(`tools/${dir.name}: missing <meta name="description">`);
  if (!title || !description) continue;
  tools.push({
    slug: dir.name,
    path: `tools/${dir.name}/`,
    title,
    description,
    category: meta(html, 'tool:category') || 'Other',
    order: Number(meta(html, 'tool:order')) || 100,
  });
}
tools.sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order || a.title.localeCompare(b.title));

if (problems.length) {
  console.error('Fix these tools before publishing:\n  ' + problems.join('\n  '));
  process.exit(1);
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(join(ROOT, 'index.html'), join(OUT, 'index.html'));
await cp(TOOLS, join(OUT, 'tools'), { recursive: true, filter: src => !/[\\/]_[^\\/]*$/.test(src) });
await writeFile(join(OUT, 'tools.json'), JSON.stringify({ built: new Date().toISOString(), tools }, null, 2));
await writeFile(join(OUT, '.nojekyll'), '');
console.log(`Built _site with ${tools.length} tool${tools.length === 1 ? '' : 's'}: ${tools.map(t => t.slug).join(', ')}`);
