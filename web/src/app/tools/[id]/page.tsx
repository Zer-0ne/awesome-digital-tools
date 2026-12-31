import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Readme } from '@/components/readme';
import { Reveal } from '@/components/reveal';
import { ToolRows } from '@/components/tool-row';
import { Breadcrumbs, Callout, StatusPill, Tag } from '@/components/ui';
import {
  getCategoryIndex,
  getCategoryNameMap,
  getCategoryPages,
  getTaxonomyNames,
  getTool,
  getTools,
  getReadme,
} from '@/lib/data';
import { human, humanList, pricingFact, stripProtocol, tidyNotes, yn } from '@/lib/format';
import { rowFromTool } from '@/lib/rows';
import { REPO_URL, SITE_NAME, SITE_URL } from '@/lib/site';

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getTools().map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const t = getTool(id);
  if (!t) return {};
  const cats = getCategoryNameMap();
  const primary = cats[t.categories[0]] ?? '';
  return {
    title: `${t.name} — ${primary} | ${SITE_NAME}`,
    description: t.description,
    alternates: { canonical: `/tools/${t.id}/` },
  };
}

function FactValue({ value }: { value: boolean | null | undefined }) {
  if (value === true) return <>yes</>;
  if (value === false) return <>no</>;
  return <span className="unknown">unknown</span>;
}

export default async function ToolPage({ params }: Params) {
  const { id } = await params;
  const t = getTool(id);
  if (!t) notFound();

  const cats = getCategoryNameMap();
  const catPages = getCategoryPages();
  const capNames = getTaxonomyNames();
  const categoryIndex = getCategoryIndex();
  const primary = t.categories[0] ? { id: t.categories[0], name: cats[t.categories[0]] ?? t.categories[0] } : null;
  const related = primary
    ? (categoryIndex[primary.id] || []).filter((x) => x.id !== t.id).slice(0, 3)
    : [];
  const v = t.verification;
  const isVerified = v.status === 'verified';

  const facts: { label: string; value: React.ReactNode }[] = [
    {
      label: 'Website',
      value: (
        <a href={t.website} rel="noopener noreferrer">
          {stripProtocol(t.website)}
        </a>
      ),
    },
  ];
  if (t.repository) {
    facts.push({
      label: 'Repository',
      value: (
        <a href={t.repository} rel="noopener noreferrer">
          {t.repository.replace('https://github.com/', 'github.com/')}
        </a>
      ),
    });
  }
  if (t.documentation) {
    facts.push({
      label: 'Documentation',
      value: (
        <a href={t.documentation} rel="noopener noreferrer">
          {stripProtocol(t.documentation)}
        </a>
      ),
    });
  }
  facts.push(
    {
      label: 'Categories',
      value: (
        <span className="inline-flex flex-wrap gap-1.5">
          {t.categories.map((cid) =>
            catPages.has(cid) ? (
              <Tag key={cid} href={`/categories/${cid}`}>
                {cats[cid] ?? cid}
              </Tag>
            ) : (
              <Tag key={cid}>{cats[cid] ?? cid}</Tag>
            ),
          )}
        </span>
      ),
    },
    { label: 'Pricing', value: pricingFact(t) },
    { label: 'Licence', value: t.license || 'unknown' },
    { label: 'Open source', value: <FactValue value={t.open_source} /> },
    { label: 'Self-hostable', value: <FactValue value={t.self_hosted} /> },
    { label: 'No signup', value: <FactValue value={t.no_signup} /> },
    { label: 'Works offline', value: <FactValue value={t.offline_support} /> },
    { label: 'Processes locally', value: <FactValue value={t.privacy?.local_processing} /> },
    { label: 'Data collection', value: human(t.privacy?.data_collection || 'unknown') },
    { label: 'API', value: <FactValue value={t.integrations?.api} /> },
    { label: 'CLI', value: <FactValue value={t.integrations?.cli} /> },
    { label: 'MCP', value: <FactValue value={t.integrations?.mcp} /> },
    { label: 'Platforms', value: humanList(t.supported_platforms) || 'unknown' },
  );
  if (t.no_signup == null && t.privacy?.account_required != null) {
    facts.push({ label: 'Account required', value: yn(t.privacy.account_required) });
  }

  const relatedRows = related.map((x) => rowFromTool(x, cats, { showCats: false }));
  const readme = getReadme(t.id);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: t.name,
      description: t.description,
      url: t.website,
      applicationCategory: primary?.name || 'DeveloperApplication',
      operatingSystem: (t.supported_platforms || []).join(', ') || 'any',
      ...(t.pricing?.model === 'free' ? { isAccessibleForFree: true } : {}),
      ...(t.license ? { license: t.license } : {}),
      ...(t.repository ? { sameAs: [t.repository] } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ label: 'Home' }, { label: 'All tools' }, { label: primary?.name }, { label: t.name }].map(
        (item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label }),
      ),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'All tools', href: '/tools' },
          ...(primary && catPages.has(primary.id) ? [{ label: primary.name, href: `/categories/${primary.id}` }] : []),
          { label: t.name },
        ]}
      />

      <div className="pb-12 pt-6">
        <Reveal as="h1" y={18} className="tool-title">
          {t.name}
        </Reveal>
        <Reveal as="p" className="lede" delay={0.06}>
          {t.description}
        </Reveal>
        <Reveal as="p" className="flex flex-wrap items-center gap-2" delay={0.1}>
          <StatusPill status={t.verification.status} />
          <span className="text-sm text-muted">Last checked {v.last_checked || 'not yet'}</span>
        </Reveal>

        <Reveal className="mt-5 flex flex-wrap items-center gap-3" delay={0.14}>
          <a className="btn" href={t.website} rel="noopener noreferrer">
            Visit website
          </a>
          {t.repository ? (
            <a className="btn btn-ghost" href={t.repository} rel="noopener noreferrer">
              Source code
            </a>
          ) : null}
          {t.documentation ? (
            <a className="btn btn-ghost" href={t.documentation} rel="noopener noreferrer">
              Documentation
            </a>
          ) : null}
        </Reveal>

        {t.status === 'unmaintained' ? (
          <Reveal>
            <Callout tone="warn">
              <p>
                <strong>Archived project.</strong> The repository is archived, so it no longer receives fixes. Kept here
                for reference.
              </p>
            </Callout>
          </Reveal>
        ) : null}

        {t.maintainer_affiliation ? (
          <Reveal>
            <Callout>
              <p>
                <strong>Disclosure:</strong> submitted by someone affiliated with this tool. Listed under the same rules
                and checked the same way as every other entry.
              </p>
            </Callout>
          </Reveal>
        ) : null}

        <Reveal>
          <h2 className="mb-4 mt-8 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">Facts</h2>
          <dl className="facts">
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal>
          <h2 className="mb-4 mt-10 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">Listing record</h2>
          <dl className="ledger">
            <div>
              <dt>Listing id</dt>
              <dd className="font-mono text-sm">{t.id}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd className="meta-num">{t.added_at || 'unknown'}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd className="meta-num">{t.updated_at || 'unknown'}</dd>
            </div>
            <div>
              <dt>Submitted by</dt>
              <dd>{t.submitted_by || 'unknown'}</dd>
            </div>
            <div>
              <dt>Verification</dt>
              <dd>
                {t.verification.status.replace('_', ' ')} · checked {t.verification.last_checked || 'not yet'}
              </dd>
            </div>
            <div>
              <dt>Record status</dt>
              <dd>{t.status || 'active'}</dd>
            </div>
          </dl>
          <p className="text-sm text-muted">
            Corrections welcome:{' '}
            <a
              className="link-underline"
              href={`${REPO_URL}/blob/main/data/tools/${t.id}.json`}
              rel="noopener noreferrer"
            >
              view the source JSON
            </a>{' '}
            or{' '}
            <a
              className="link-underline"
              href={`${REPO_URL}/issues/new?template=report-incorrect.yml`}
              rel="noopener noreferrer"
            >
              report an incorrect listing
            </a>
            .
          </p>
        </Reveal>

        {t.alternatives_to && t.alternatives_to.length > 0 ? (
          <p className="text-sm text-ink-2">
            Commonly used as an alternative to{' '}
            <strong>{t.alternatives_to.map((a) => a.charAt(0).toUpperCase() + a.slice(1)).join(', ')}</strong>.
          </p>
        ) : null}

        {t.limitations && t.limitations.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">Limitations</h2>
            <ul>
              {t.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {t.capabilities?.length || t.use_cases?.length ? (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">What it does</h2>
            {t.capabilities?.length ? (
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <strong>Capabilities</strong>
                {t.capabilities.map((c) => (
                  <Tag key={c}>{capNames[c] ?? human(c)}</Tag>
                ))}
              </p>
            ) : null}
            {t.use_cases?.length ? (
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <strong>Use cases</strong>
                {t.use_cases.map((c) => (
                  <Tag key={c}>{capNames[c] ?? human(c)}</Tag>
                ))}
              </p>
            ) : null}
          </section>
        ) : null}

        {readme?.markdown ? (
          <section className="block">
            <div className="bento-head">
              <div>
                <span className="bento-overline">From the repository</span>
                <h2 className="bento-title">README</h2>
              </div>
              <a className="more" href={readme.url} target="_blank" rel="noopener noreferrer">
                Open on GitHub <span className="more-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </div>
            <div className="readme-box">
              <Readme markdown={readme.markdown} repo={readme.repo} />
            </div>
            <p className="mt-3 text-sm text-muted">
              Pulled automatically from the project&apos;s GitHub repository
              {readme.fetchedAt ? ` (fetched ${readme.fetchedAt.slice(0, 10)})` : ''}. Images and raw HTML are not
              loaded here — open it on GitHub for the full version.
            </p>
          </section>
        ) : null}

        {related.length > 0 && primary ? (
          <section className="block mt-10">
            <div className="block-head">
              <h2>More in {primary.name}</h2>
              {catPages.has(primary.id) ? (
                <Link className="more" href={`/categories/${primary.id}`}>
                  See all <span className="more-arrow" aria-hidden="true">&rarr;</span>
                </Link>
              ) : null}
            </div>
            <ToolRows rows={relatedRows} />
          </section>
        ) : null}

        <section className="block">
          <div className="panel bg-surface-2">
            <h3 className="mb-2">How this listing was checked</h3>
            <p className="text-sm text-ink-2">{tidyNotes(v.notes)}</p>
            <p className="text-sm text-muted">
              {isVerified
                ? 'Verified: every non-null claim is backed by official text, repository metadata or the first-pass quote check. Structural guesses (e.g. from the distribution model) are not counted.'
                : 'Vendor-submitted: at least one claim could not be backed by official text or repository metadata and is listed in the evidence file as unconfirmed. Unconfirmed values read unknown, never guessed.'}
            </p>
            <ul className="text-sm">
              {(v.sources || []).map((s) => (
                <li key={s} className="break-words">
                  <a href={s} rel="noopener noreferrer" className="underline decoration-accent underline-offset-4">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
