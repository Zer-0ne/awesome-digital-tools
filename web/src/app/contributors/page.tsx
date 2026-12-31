import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { Breadcrumbs, PageHeader } from '@/components/ui';
import { StatBand } from '@/components/stat-band';
import { ContributorTable, ListingContributorTags } from '@/components/contributor-list';
import { getContributors } from '@/lib/data';
import { REPO_URL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `Contributors — ${SITE_NAME}`,
  description:
    'The people who added listings, corrected records and improved Awesome Digital Tools: code contributors from git history and listing submitters credited on each tool.',
  alternates: { canonical: '/contributors/' },
};

export default function ContributorsPage() {
  const doc = getContributors();
  const stats = [
    { label: 'Code contributors', value: doc.counts.code_contributors },
    { label: 'Listing contributors', value: doc.counts.listing_contributors },
    { label: 'Listings credited', value: doc.counts.listed_by_community },
  ];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contributors' }]} />
      <PageHeader
        title="Contributors"
        lede="Everyone who has added or corrected a listing, or improved the catalogue's code, data and docs."
        meta={
          <>
            Built {doc.generated_at} from git history and each listing&rsquo;s <code>submitted_by</code> field ·
            email addresses are never published.
          </>
        }
      />

      <Reveal>
        <StatBand stats={stats} />
      </Reveal>

      <Reveal className="block">
        <div className="block-head">
          <h2>Listing contributors</h2>
          <span className="text-sm text-muted">{doc.listing_contributors.length} people</span>
        </div>
        <p className="text-sm text-ink-2">
          Credited in the <code>submitted_by</code> field of the listings they submitted. Each tool page names its
          submitter as well.
        </p>
        <ListingContributorTags contributors={doc.listing_contributors} />
      </Reveal>

      <Reveal className="block">
        <div className="block-head">
          <h2>Code contributors</h2>
          <span className="text-sm text-muted">{doc.contributors.length} people</span>
        </div>
        <p className="text-sm text-ink-2">
          Counted from non-merge commits that touch working files (data, scripts, docs, tests, schema,
          workflows and the site); regenerated output is ignored.
        </p>
        <ContributorTable contributors={doc.contributors} />
      </Reveal>

      <Reveal>
        <p className="pb-12 text-sm text-muted">
          Want to be credited here?{' '}
          <Link className="link-underline" href="/contribute">
            Submit a tool
          </Link>{' '}
          or fix a record — merged work lands on this page. The source of this table is{' '}
          <a className="link-underline" href={`${REPO_URL}/blob/main/CONTRIBUTORS.md`}>
            CONTRIBUTORS.md
          </a>
          .
        </p>
      </Reveal>
    </>
  );
}
