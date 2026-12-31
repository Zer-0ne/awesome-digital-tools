import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ToolList } from '@/components/tool-list';
import { Breadcrumbs, PageHeader } from '@/components/ui';
import { getCategoryCounts, getCategoryDescendants, getCategoryDoc, getCategoryNameMap, getSearchIndex } from '@/lib/data';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `All tools — ${SITE_NAME}`,
  description:
    'Browse all listed digital tools: open-source software, developer utilities, AI agents, MCP servers, APIs and self-hosted apps. Filter by pricing, licence and integration.',
  alternates: { canonical: '/tools/' },
};

export default function ToolsPage() {
  const index = getSearchIndex();
  const categoryNames = getCategoryNameMap();
  const counts = getCategoryCounts();
  const cats = getCategoryDoc().categories;
  // Every category with tools in its subtree is selectable — parents included (their filter
  // matches the whole subtree), top-level groups first.
  const categoryOptions = cats
    .filter((c) => (counts[c.id] || 0) > 0)
    .sort(
      (a, b) =>
        Number(Boolean(a.parent)) - Number(Boolean(b.parent)) || a.name.localeCompare(b.name),
    )
    .map((c) => ({ id: c.id, label: c.parent ? `— ${c.name}` : c.name }));
  const categoryMatch: Record<string, string[]> = {};
  for (const c of cats) categoryMatch[c.id] = getCategoryDescendants(c.id);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'All tools' }]} />
      <PageHeader
        title="All tools"
        lede={
          <>
            {index.count} reviewed listings. Search and filters apply as you type across the whole catalogue — the
            page you are on is shareable, filters live in the URL.
          </>
        }
      />
      <div className="pb-12">
        <Suspense fallback={<p className="text-sm text-muted">Loading the catalogue…</p>}>
          <ToolList
            tools={index.tools}
            categoryNames={categoryNames}
            categoryOptions={categoryOptions}
            categoryMatch={categoryMatch}
            total={index.count}
          />
        </Suspense>
      </div>
    </>
  );
}
