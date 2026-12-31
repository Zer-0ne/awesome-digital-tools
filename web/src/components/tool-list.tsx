'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { SearchTool } from '@/lib/types';
import { rowFromSearchTool, type Row } from '@/lib/rows';
import { StatusPill, Tag } from './ui';

type Props = {
  tools: SearchTool[];
  categoryNames: Record<string, string>;
  categoryOptions: { id: string; label: string }[];
  categoryMatch: Record<string, string[]>;
  total: number;
};

const PRICING = [
  { value: '', label: 'Any' },
  { value: 'free', label: 'free' },
  { value: 'freemium', label: 'freemium' },
  { value: 'open_source', label: 'open source licence' },
  { value: 'paid', label: 'paid' },
];

const FLAGS = [
  { value: '', label: 'No filter' },
  { value: 'self_hosted', label: 'self-hostable' },
  { value: 'open_source', label: 'open source' },
  { value: 'no_signup', label: 'no signup' },
  { value: 'api', label: 'has API' },
  { value: 'mcp', label: 'has MCP' },
];

function matches(
  t: SearchTool,
  q: string,
  category: string,
  pricing: string,
  flag: string,
  categoryNames: Record<string, string>,
  categoryMatch: Record<string, string[]>,
): boolean {
  if (category) {
    // A parent category matches every tool in its subtree, not only tools tagged with the parent id.
    const ids = categoryMatch[category] ?? [category];
    if (!t.categories?.some((c) => ids.includes(c))) return false;
  }
  if (pricing && t.pricing.model !== pricing) return false;
  if (flag === 'self_hosted' && t.self_hosted !== true) return false;
  if (flag === 'open_source' && t.open_source !== true) return false;
  if (flag === 'no_signup' && t.no_signup !== true) return false;
  if (flag === 'api' && t.integrations?.api !== true) return false;
  if (flag === 'mcp' && t.integrations?.mcp !== true) return false;
  if (q) {
    const hay = [
      t.name,
      t.description,
      ...(t.tags ?? []),
      ...(t.capabilities ?? []),
      ...(t.use_cases ?? []),
      ...(t.alternatives_to ?? []),
      ...(t.supported_platforms ?? []),
      ...(t.categories ?? []),
      ...(t.categories ?? []).map((c) => categoryNames[c] ?? ''),
    ]
      .join(' ')
      .toLowerCase();
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.every((term) => hay.includes(term))) return false;
  }
  return true;
}

export function ToolList({ tools, categoryNames, categoryOptions, categoryMatch, total }: Props) {
  const router = useRouter();
  const pathname = usePathname() || '/tools';
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [pricing, setPricing] = useState(searchParams.get('pricing') ?? '');
  const [flag, setFlag] = useState(searchParams.get('flag') ?? '');
  const firstSync = useRef(true);
  const deferredQ = useDeferredValue(q);

  // Keep state in step with the URL (back/forward, or a link from the hero search).
  useEffect(() => {
    setQ(searchParams.get('q') ?? '');
    setCategory(searchParams.get('category') ?? '');
    setPricing(searchParams.get('pricing') ?? '');
    setFlag(searchParams.get('flag') ?? '');
  }, [searchParams]);

  // Reflect filters in the URL without a navigation.
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (pricing) params.set('pricing', pricing);
    if (flag) params.set('flag', flag);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [q, category, pricing, flag, pathname, router]);

  const rows: Row[] = useMemo(
    () =>
      tools
        .filter((t) => matches(t, deferredQ.trim(), category, pricing, flag, categoryNames, categoryMatch))
        .map((t) => rowFromSearchTool(t, categoryNames)),
    [tools, deferredQ, category, pricing, flag, categoryNames, categoryMatch],
  );

  const active = Boolean(q || category || pricing || flag);
  const filtering = q !== deferredQ;

  function clear() {
    setQ('');
    setCategory('');
    setPricing('');
    setFlag('');
  }

  return (
    <div>
      <form
        className="mb-4 flex flex-wrap items-end gap-3"
        role="search"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="field field-search">
          <span>Search</span>
          <input
            type="search"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="pdf, mcp, self-hosted, screenshot"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Category</span>
          <select name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Pricing</span>
          <select name="pricing" value={pricing} onChange={(e) => setPricing(e.target.value)}>
            {PRICING.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Only</span>
          <select name="flag" value={flag} onChange={(e) => setFlag(e.target.value)}>
            {FLAGS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        {active ? (
          <button type="button" className="btn btn-ghost" onClick={clear}>
            Clear
          </button>
        ) : null}
      </form>

      <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted" aria-live="polite">
        <span>
          {rows.length === total ? `${total} tools` : `${rows.length} of ${total} tool${total === 1 ? '' : 's'}`}
        </span>
        {filtering ? <span className="text-gold">Searching…</span> : null}
      </p>

      <ul className="rows">
        {rows.map((row, i) => (
            <li
              key={row.id}
              className={i < 12 ? 'row row-enter' : 'row'}
              style={i < 12 ? ({ ['--row-delay' as string]: `${i * 18}ms` } as React.CSSProperties) : undefined}
            >
              <Link className="row-link" href={`/tools/${row.id}`}>
                <span className="row-name">{row.name}</span>
                <span className="row-desc">{row.description}</span>
                <span className="row-meta">
                  <span className="row-tags">
                    {row.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </span>
                  <span className="row-status">
                    <span>{row.flags.join(' · ')}</span>
                    <StatusPill status={row.status} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
      </ul>

      {rows.length === 0 ? (
          <p className="callout enter">
            No tool matches those filters. Try a broader term or{' '}
            <button type="button" className="underline underline-offset-4" onClick={clear}>
              clear the filters
            </button>
            .
          </p>
        ) : null}
    </div>
  );
}
