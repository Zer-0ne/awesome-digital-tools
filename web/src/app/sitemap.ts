import type { MetadataRoute } from 'next';
import {
  DOCS,
  getCategoryPages,
  getCollections,
  getComparisons,
  getStats,
  getTools,
} from '@/lib/data';
import { LEGAL_DOCS } from '@/lib/legal';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = getStats().generatedAt;
  const entries: MetadataRoute.Sitemap = [];

  const add = (path: string) => {
    entries.push({ url: `${SITE_URL}/${path}`.replace(/\/+$/, '/'), lastModified });
  };

  for (const path of ['', 'tools/', 'categories/', 'collections/', 'comparisons/', 'recent/', 'data/', 'docs/', 'contribute/', 'contributors/', 'embed/', 'about/', 'legal/']) {
    add(path);
  }
  for (const t of getTools()) add(`tools/${t.id}/`);
  for (const slug of getCategoryPages()) add(`categories/${slug}/`);
  for (const c of getCollections()) add(`collections/${c.id}/`);
  for (const c of getComparisons()) add(`comparisons/${c.id}/`);
  for (const slug of Object.keys(DOCS)) add(`docs/${slug}/`);
  for (const doc of LEGAL_DOCS) add(`legal/${doc.slug}/`);

  return entries;
}
