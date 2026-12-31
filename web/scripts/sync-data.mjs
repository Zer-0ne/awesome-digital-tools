// Sync generated data from the repository into the Next.js app.
// Run automatically before `dev` and `build` (predev / prebuild).
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webDir = join(here, '..');
const repo = join(webDir, '..');
const website = join(repo, 'website');
const dataOut = join(webDir, 'src', 'data');
const fontsOut = join(webDir, 'src', 'fonts');
const publicOut = join(webDir, 'public');

mkdirSync(join(dataOut, 'docs'), { recursive: true });
mkdirSync(fontsOut, { recursive: true });
mkdirSync(publicOut, { recursive: true });

function copy(src, dest) {
  if (!existsSync(src)) {
    console.warn(`[sync] missing: ${src}`);
    return;
  }
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest);
}

// Server-side data
copy(join(website, 'catalog.json'), join(dataOut, 'catalog.json'));
copy(join(website, 'categories.json'), join(dataOut, 'categories.json'));
copy(join(website, 'search-index.json'), join(dataOut, 'search-index.json'));
copy(join(website, 'contributors.json'), join(dataOut, 'contributors.json'));
copy(join(repo, 'data', 'taxonomy.json'), join(dataOut, 'taxonomy.json'));

// Collections + comparisons (JSON facts, one file per entry)
for (const [kind, dir] of [['collections', 'collections'], ['comparisons', 'comparisons']]) {
  const srcDir = join(repo, kind);
  const items = [];
  if (existsSync(srcDir)) {
    for (const name of readdirSync(srcDir).filter((n) => n.endsWith('.json')).sort()) {
      items.push(JSON.parse(readFileSync(join(srcDir, name), 'utf8')));
    }
  }
  writeFileSync(join(dataOut, `${dir}.json`), JSON.stringify(items, null, 2));
}

// Docs markdown
for (const file of ['CONTRIBUTING.md', 'AGENTS.md']) {
  copy(join(repo, file), join(dataOut, 'docs', file));
}
for (const file of ['SUBMIT.md', 'METHODOLOGY.md', 'VERIFICATION.md', 'LISTING_POLICY.md', 'BADGE.md']) {
  copy(join(repo, 'docs', file), join(dataOut, 'docs', file));
}

// Fonts (next/font/local reads them from src)
const fontDir = join(website, 'assets', 'fonts');
if (existsSync(fontDir)) {
  for (const name of readdirSync(fontDir).filter((n) => n.endsWith('.woff2'))) {
    cpSync(join(fontDir, name), join(fontsOut, name));
  }
}

// Public downloads / assets
for (const file of ['catalog.jsonl', 'catalog.csv', 'schema.json', 'llms.txt', 'llms-full.txt', 'feed.xml', 'robots.txt']) {
  copy(join(website, file), join(publicOut, file));
}
copy(join(website, 'assets', 'og.png'), join(publicOut, 'og.png'));
copy(join(website, 'assets', 'widget.js'), join(publicOut, 'assets', 'widget.js'));
copy(join(website, 'assets', 'favicon.svg'), join(publicOut, 'favicon.svg'));
copy(join(website, 'catalog.json'), join(publicOut, 'catalog.json'));

const catalog = JSON.parse(readFileSync(join(website, 'catalog.json'), 'utf8'));
console.log(`[sync] ${catalog.count} tools, generated ${catalog.generated_at}`);

// ---------------------------------------------------------------- READMEs
// One README per open-source tool with a GitHub repository, fetched from
// raw.githubusercontent.com (HEAD = default branch) and cached for a week.
const README_TTL_DAYS = Number(process.env.ADT_README_TTL_DAYS || 7);
const README_LIMIT = 40000;
const readmesPath = join(dataOut, 'readmes.json');

async function syncReadmes(catalog) {
  let cache = {};
  if (existsSync(readmesPath)) {
    try {
      cache = JSON.parse(readFileSync(readmesPath, 'utf8'));
    } catch {
      cache = {};
    }
  }
  if (process.env.ADT_SKIP_README === '1') {
    console.log(`[sync] README fetch skipped, cache has ${Object.keys(cache).length}`);
    return;
  }

  const targets = catalog.tools.filter(
    (t) => t.open_source === true && /^https:\/\/github\.com\/[^/]+\/[^/#?]+/.test(t.repository || ''),
  );
  const now = Date.now();
  const stale = targets.filter((t) => {
    const repo = t.repository.replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '').replace(/\.git$/, '');
    const hit = cache[t.id];
    return !hit || hit.repo !== repo || now - Date.parse(hit.fetchedAt) > README_TTL_DAYS * 86400000;
  });

  if (stale.length === 0) {
    console.log(`[sync] READMEs fresh (${targets.length})`);
    return;
  }

  const names = ['README.md', 'readme.md', 'Readme.md', 'README.markdown'];
  let cursor = 0;
  let fetched = 0;
  let missing = 0;

  async function worker() {
    while (cursor < stale.length) {
      const t = stale[cursor++];
      const repo = t.repository.replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '').replace(/\.git$/, '');
      let markdown = null;
      for (const name of names) {
        try {
          const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/${name}`, {
            signal: AbortSignal.timeout(10000),
            headers: { 'User-Agent': 'awesome-digital-tools-build' },
          });
          if (res.ok) {
            markdown = await res.text();
            break;
          }
        } catch {
          /* try next candidate */
        }
      }
      if (markdown) {
        if (markdown.length > README_LIMIT) markdown = `${markdown.slice(0, README_LIMIT)}\n\n…`;
        fetched += 1;
      } else {
        missing += 1;
      }
      cache[t.id] = {
        repo,
        fetchedAt: new Date().toISOString(),
        url: `https://github.com/${repo}#readme`,
        markdown,
      };
    }
  }

  await Promise.all(Array.from({ length: 8 }, worker));
  writeFileSync(readmesPath, JSON.stringify(cache));
  console.log(`[sync] READMEs: ${fetched} fetched, ${missing} without README, ${targets.length} source repos`);
}

await syncReadmes(catalog);
