import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Category, Collection, Comparison, SearchIndex, Tool } from './types';

const DATA_DIR = join(process.cwd(), 'src', 'data');
export const CATEGORY_PAGE_MIN = 3;

function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, name), 'utf8')) as T;
}

let cachedCatalog: { tools: Tool[]; generated_at: string; count: number; license: string; description: string } | null = null;

export function getCatalog() {
  if (!cachedCatalog) {
    const raw = readJson<{
      generated_at: string;
      count: number;
      license: string;
      description: string;
      tools: Tool[];
    }>('catalog.json');
    cachedCatalog = raw;
  }
  return cachedCatalog;
}

export function getTools(): Tool[] {
  return [...getCatalog().tools].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

export function getTool(id: string): Tool | undefined {
  return getCatalog().tools.find((t) => t.id === id);
}

export function getCategoryDoc(): { categories: Category[]; updated: string } {
  return readJson('categories.json');
}

export function getCategoryIndex(): Record<string, Tool[]> {
  const index: Record<string, Tool[]> = {};
  for (const t of getTools()) {
    for (const c of t.categories || []) {
      (index[c] ||= []).push(t);
    }
  }
  return index;
}

/** Category id plus all of its descendants (children, grandchildren, …), depth-first. */
export function getCategoryDescendants(catId: string): string[] {
  const cats = getCategoryDoc().categories;
  const out = [catId];
  for (const c of cats) if (c.parent && out.includes(c.parent) && !out.includes(c.id)) out.push(c.id);
  // keep expanding until no new child is found (handles arbitrary nesting depths)
  for (let i = 0; i < cats.length; i += 1) {
    for (const c of cats) if (c.parent && out.includes(c.parent) && !out.includes(c.id)) out.push(c.id);
  }
  return out;
}

/** Category id -> number of UNIQUE tools in that category's subtree (self + descendants). */
export function getCategoryCounts(): Record<string, number> {
  const tools = getTools();
  const cats = getCategoryDoc().categories;
  const counts: Record<string, number> = {};
  for (const c of cats) {
    const ids = new Set(getCategoryDescendants(c.id));
    counts[c.id] = tools.filter((t) => (t.categories || []).some((x) => ids.has(x))).length;
  }
  return counts;
}

export function getCategoryPages(): Set<string> {
  const cats = getCategoryDoc().categories;
  const counts = getCategoryCounts();
  const pages = new Set<string>();
  for (const cat of cats) {
    if ((counts[cat.id] || 0) >= CATEGORY_PAGE_MIN) pages.add(cat.id);
  }
  return pages;
}

export function getGroups(): { cat: Category; kids: Category[] }[] {
  const cats = getCategoryDoc().categories;
  return cats
    .filter((c) => c.parent === null)
    .map((cat) => ({ cat, kids: cats.filter((k) => k.parent === cat.id) }));
}

export function groupCount(catId: string): number {
  return getCategoryCounts()[catId] || 0;
}

export function getCollections(): Collection[] {
  return readJson<Collection[]>('collections.json');
}

export function getComparisons(): Collection[] {
  return readJson<Comparison[]>('comparisons.json');
}

export interface ReadmeRecord {
  repo: string;
  fetchedAt: string;
  url: string;
  markdown: string | null;
}

let cachedReadmes: Record<string, ReadmeRecord> | null = null;

export function getReadme(id: string): ReadmeRecord | null {
  if (!cachedReadmes) {
    const path = join(DATA_DIR, 'readmes.json');
    cachedReadmes = existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as Record<string, ReadmeRecord>) : {};
  }
  return cachedReadmes[id] ?? null;
}

export function getSearchIndex(): SearchIndex {
  return readJson<SearchIndex>('search-index.json');
}

export function getCategoryNameMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const c of getCategoryDoc().categories) map[c.id] = c.name;
  return map;
}

export function getTaxonomyNames(): Record<string, string> {
  const tax = readJson<{ capabilities: { id: string; name?: string }[]; use_cases: { id: string; name?: string }[] }>(
    'taxonomy.json',
  );
  const map: Record<string, string> = {};
  for (const item of [...(tax.capabilities || []), ...(tax.use_cases || [])]) {
    if (item && item.id) map[item.id] = item.name || item.id.replace(/-/g, ' ');
  }
  return map;
}

export const DOCS: Record<string, { title: string; file: string; blurb: string }> = {
  submit: {
    title: 'Submit a tool',
    file: 'SUBMIT.md',
    blurb: 'Every submission route, including a one-file pull request.',
  },
  contributing: {
    title: 'Contributing',
    file: 'CONTRIBUTING.md',
    blurb: 'How to contribute, what review checks and what gets rejected.',
  },
  methodology: {
    title: 'Methodology',
    file: 'METHODOLOGY.md',
    blurb: 'How the catalogue is researched and verified.',
  },
  verification: {
    title: 'What verified means',
    file: 'VERIFICATION.md',
    blurb: 'What verified, maintainer-submitted and stale actually mean.',
  },
  'listing-policy': {
    title: 'Listing policy',
    file: 'LISTING_POLICY.md',
    blurb: 'Rules on accuracy, disclosures, spam and removal.',
  },
  badge: {
    title: 'Badge',
    file: 'BADGE.md',
    blurb: 'Optional badge for listed projects. No backlink required.',
  },
  agents: {
    title: 'For AI agents',
    file: 'AGENTS.md',
    blurb: 'Facts for coding agents, the data contract and agent submissions.',
  },
};

export function getDocMarkdown(slug: string): string | null {
  const doc = DOCS[slug];
  if (!doc) return null;
  const path = join(DATA_DIR, 'docs', doc.file);
  if (!existsSync(path)) return null;
  return readFileSync(path, 'utf8');
}

export function getRecentTools(limit?: number): Tool[] {
  const ordered = [...getTools()].sort((a, b) => {
    const da = a.added_at || '';
    const db = b.added_at || '';
    if (da !== db) return db.localeCompare(da);
    return b.name.localeCompare(a.name);
  });
  return limit ? ordered.slice(0, limit) : ordered;
}

export function listDocSlugs(): string[] {
  return readdirSync(join(DATA_DIR, 'docs'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
}

export function getStats() {
  const tools = getCatalog().tools;
  return {
    total: tools.length,
    verified: tools.filter((t) => t.verification.status === 'verified').length,
    openSource: tools.filter((t) => t.open_source === true).length,
    selfHosted: tools.filter((t) => t.self_hosted === true).length,
    generatedAt: getCatalog().generated_at,
    builtDate: getCatalog().generated_at.slice(0, 10),
  };
}
