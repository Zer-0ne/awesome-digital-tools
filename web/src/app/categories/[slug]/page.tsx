import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Reveal } from '@/components/reveal';
import { ToolRows } from '@/components/tool-row';
import { Breadcrumbs, PageHeader, Tag } from '@/components/ui';
import {
  CATEGORY_PAGE_MIN,
  getCategoryCounts,
  getCategoryDoc,
  getCategoryIndex,
  getCategoryNameMap,
  getCategoryPages,
  getStats,
} from '@/lib/data';
import { rowFromTool } from '@/lib/rows';
import type { Tool } from '@/lib/types';
import { SITE_NAME, asset } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [...getCategoryPages()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryDoc().categories.find((c) => c.id === slug);
  if (!cat) return {};
  const n = getCategoryCounts()[cat.id] || 0;
  return {
    title: `${cat.name} tools — ${SITE_NAME}`,
    description: `${cat.description || ''} ${n} reviewed listings with licence, pricing and self-hosting details.`.trim().slice(0, 160),
    alternates: { canonical: `/categories/${cat.id}/` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { slug } = await params;
  const cats = getCategoryDoc().categories;
  const cat = cats.find((c) => c.id === slug);
  const catPages = getCategoryPages();
  if (!cat || !catPages.has(cat.id)) notFound();

  const index = getCategoryIndex();
  const names = getCategoryNameMap();
  const { builtDate } = getStats();
  const items = [...(index[cat.id] || [])].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  const children = cats.filter((k) => k.parent === cat.id);
  const kids = children.filter(
    (k) => (index[k.id] || []).length >= CATEGORY_PAGE_MIN && catPages.has(k.id),
  );
  const smallKids = children.filter((k) => {
    const c = (index[k.id] || []).length;
    return c > 0 && c < CATEGORY_PAGE_MIN;
  });
  const parent = cat.parent ? cats.find((c) => c.id === cat.parent) : null;
  const related = (cat.related || []).filter((r) => catPages.has(r));

  // Unique tools across the whole subtree — header count and stats must not double count tools
  // that sit in several subcategories, and tools in subcategories too small for their own page
  // must still be listed on the parent page (otherwise they are invisible in the category view).
  const seen = new Set<string>();
  const allTools: Tool[] = [];
  for (const t of [
    ...items,
    ...kids.flatMap((k) => index[k.id] || []),
    ...smallKids.flatMap((k) => index[k.id] || []),
  ]) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      allTools.push(t);
    }
  }
  const shown = new Set<string>([...items, ...kids.flatMap((k) => index[k.id] || [])].map((t) => t.id));
  const extraTools = allTools
    .filter((t) => !shown.has(t.id))
    .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  const n = allTools.length;
  const summary = [
    { label: 'Listings', value: n },
    { label: 'Verified', value: allTools.filter((t) => t.verification.status === 'verified').length },
    { label: 'Open source', value: allTools.filter((t) => t.open_source === true).length },
    { label: 'Self-hostable', value: allTools.filter((t) => t.self_hosted === true).length },
  ];

  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Categories', href: '/categories' },
    ...(parent ? [{ label: parent.name, href: `/categories/${parent.id}` }] : []),
    { label: cat.name },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHeader
        title={cat.name}
        lede={cat.description}
        meta={
          <>
            {n} listing{n === 1 ? '' : 's'} · updated {builtDate} ·{' '}
            <a className="link-underline" href={asset('/catalog.json')}>
              JSON
            </a>{' '}
            ·{' '}
            <Link className="link-underline" href="/contribute">
              submit a tool
            </Link>
          </>
        }
      />

      <Reveal>
        <dl className="mb-8 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-border py-4 md:grid-cols-4 md:gap-0 md:py-5">
          {summary.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-0 flex-col gap-0.5 md:border-l md:border-border md:px-5 md:first:border-l-0 md:first:pl-0"
            >
              <dt className="order-2 text-[0.6875rem] font-semibold uppercase tracking-[0.13em] text-muted">
                {stat.label}
              </dt>
              <dd className="meta-num order-1 font-display text-[clamp(1.6rem,1.4rem+0.6vw,2rem)] font-normal leading-none text-ink">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {kids.length > 0 ? (
        <Reveal className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.13em] text-muted">Subcategories</span>
          {kids.map((k) => (
            <Tag key={k.id} href={`/categories/${k.id}`}>
              {k.name}
            </Tag>
          ))}
        </Reveal>
      ) : null}

      {items.length > 0 ? (
        <Reveal>
          <ToolRows rows={items.map((t) => rowFromTool(t, names))} />
        </Reveal>
      ) : null}

      {kids.map((k) => (
        <section className="block" key={k.id}>
          <div className="block-head">
            <h2>{k.name}</h2>
            <span className="text-sm text-muted">{(index[k.id] || []).length} tools</span>
          </div>
          <ToolRows
            rows={[...(index[k.id] || [])]
              .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
              .map((t) => rowFromTool(t, names, { showCats: false }))}
          />
        </section>
      ))}

      {extraTools.length > 0 ? (
        <section className="block">
          <div className="block-head">
            <h2>Also in {cat.name}</h2>
            <span className="text-sm text-muted">{extraTools.length} tools</span>
          </div>
          <ToolRows rows={extraTools.map((t) => rowFromTool(t, names, { showCats: false }))} />
        </section>
      ) : null}

      {related.length > 0 ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          Related:{' '}
          {related.map((r) => (
            <Tag key={r} href={`/categories/${r}`}>
              {names[r] ?? r}
            </Tag>
          ))}
        </p>
      ) : null}
    </>
  );
}
