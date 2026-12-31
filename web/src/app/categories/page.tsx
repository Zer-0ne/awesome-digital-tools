import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal, RevealItem, Stagger } from '@/components/reveal';
import { Breadcrumbs, PageHeader } from '@/components/ui';
import { CATEGORY_PAGE_MIN, getCategoryCounts, getCategoryIndex, getCategoryPages, getGroups, getStats } from '@/lib/data';
import { SITE_NAME, asset } from '@/lib/site';

export const metadata: Metadata = {
  title: `Categories — ${SITE_NAME}`,
  description:
    'Browse the directory by category: AI tools, developer tools, infrastructure, everyday utilities, business software, privacy and security, and the agent ecosystem.',
  alternates: { canonical: '/categories/' },
};

export default function CategoriesPage() {
  const groups = getGroups();
  const index = getCategoryIndex();
  const catPages = getCategoryPages();
  const stats = getStats();
  const groupCounts = getCategoryCounts();

  const used = new Set<string>();
  for (const list of Object.values(index)) for (const t of list) for (const c of t.categories) used.add(c);

  const groupTotal = (gs: (typeof groups)[number]) => groupCounts[gs.cat.id] || 0;
  const shown = groups.map((g) => ({ ...g, total: groupTotal(g) })).filter((g) => g.total > 0);

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Categories' }]} />
      <PageHeader
        title="Categories"
        lede={
          <>
            {stats.total} tools across {used.size} categories. A category gets a page once it holds at least{' '}
            {CATEGORY_PAGE_MIN} tools, so there are no empty pages here.
          </>
        }
      />
      <Stagger className="grid-2 pb-6" stagger={0.06}>
        {shown.map(({ cat, kids, total }) => {
          const kidList = kids.filter((k) => (index[k.id] || []).length >= CATEGORY_PAGE_MIN && catPages.has(k.id));
          return (
            <RevealItem key={cat.id} as="section" className="panel flex flex-col">
              <h2 className="mb-2 font-display text-[clamp(1.3rem,1.2rem+0.45vw,1.55rem)]">
                <Link href={`/categories/${cat.id}`} className="link-underline">
                  {cat.name}
                </Link>
              </h2>
              <p className="text-[0.9375rem] text-ink-2">{cat.description}</p>
              {kidList.length > 0 ? (
                <ul className="cat-list">
                  {kidList.map((k) => (
                    <li key={k.id}>
                      <Link href={`/categories/${k.id}`}>
                        <span>{k.name}</span>
                        <span className="n">{groupCounts[k.id] || 0}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mb-0 mt-3 text-sm text-muted">{total} tools in this group</p>
            </RevealItem>
          );
        })}
      </Stagger>
      <Reveal>
        <p className="pb-12 text-sm text-muted">
          Smaller categories (under {CATEGORY_PAGE_MIN} tools) don't get a page of their own — their tools are listed on their
          group page (linked above when the group has one), in{' '}
          <Link className="link-underline" href="/tools">
            the full list
          </Link>{' '}
          and in <a className="link-underline" href={asset('/catalog.json')}>catalog.json</a>.
        </p>
      </Reveal>
    </>
  );
}
