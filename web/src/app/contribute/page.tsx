import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { Breadcrumbs, PageHeader } from '@/components/ui';
import { REPO_URL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `How to submit a tool — ${SITE_NAME}`,
  description:
    'Submit a tool to the directory in about two minutes: five fields, automated pre-checks in a comment, the ready entry file, and a 72-hour response target.',
  alternates: { canonical: '/contribute/' },
};

export default function ContributePage() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Submit a tool' }]} />
      <PageHeader
        title="Submit a tool"
        lede={
          <>
            Five fields, about two minutes. A bot checks the form, comments the ready-to-paste listing file
            and tells you what is missing — then you open the pull request yourself.
          </>
        }
      />

      <div className="pb-12">
        <div className="grid-2 mt-6">
          <Reveal className="panel">
            <h2 className="mb-3 font-display text-[clamp(1.3rem,1.2rem+0.45vw,1.55rem)]">What you need</h2>
            <ol>
              <li>Tool name</li>
              <li>Official https URL</li>
              <li>One factual sentence about what it does</li>
              <li>
                Primary category id (<Link className="link-underline" href="/categories">browse categories</Link>)
              </li>
              <li>Whether you are the maintainer</li>
            </ol>
            <p className="mb-0">
              <a className="btn" href={`${REPO_URL}/issues/new?template=submit-tool.yml`}>
                Open the submission form
              </a>
            </p>
          </Reveal>
          <Reveal delay={0.08} className="panel">
            <h2 className="mb-3 font-display text-[clamp(1.3rem,1.2rem+0.45vw,1.55rem)]">What we ask for</h2>
            <p className="text-[0.9375rem] text-ink-2">
              Write the description yourself — not the homepage tagline. Mark anything you cannot confirm as unknown
              rather than leaving it blank or setting it to “no”.
            </p>
            <p className="mb-0 text-[0.9375rem] text-ink-2">
              No backlink, star, payment or reciprocal listing is ever required.
            </p>
          </Reveal>
        </div>

        <Reveal>
          <h2 className="mb-3 mt-10 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">What happens next</h2>
          <ol>
            <li>
              A workflow parses the form and comments the entry as <code>data/tools/&lt;id&gt;.json</code>.
            </li>
            <li>
              The validator checks schema, duplicates, URLs, categories and content safety, then comments on your
              issue.
            </li>
            <li>
              You open the pull request yourself — paste the commented entry as <code>data/tools/&lt;id&gt;.json</code>{' '}
              (the GitHub web editor works, no local Git needed). We do not open listing pull requests on someone
              else&rsquo;s behalf.
            </li>
            <li>A maintainer reviews on the pull request. Target: first response within 72 hours, decision within 7 days.</li>
          </ol>
        </Reveal>

        <Reveal>
          <h2 className="mb-3 mt-10 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">Other ways in</h2>
          <ul>
            <li>
              <Link className="link-underline" href="/docs/submit">
                All submission routes
              </Link>
              , including a one-file pull request.
            </li>
            <li>
              <Link className="link-underline" href="/contributors">
                Contributors
              </Link>{' '}
              — the people credited for listings and code.
            </li>
            <li>
              <a className="link-underline" href={`${REPO_URL}/issues/new?template=update-tool.yml`}>
                Update an existing listing
              </a>
            </li>
            <li>
              <a className="link-underline" href={`${REPO_URL}/issues/new?template=broken-link.yml`}>
                Report a broken link
              </a>
            </li>
            <li>
              <a className="link-underline" href={`${REPO_URL}/issues/new?template=report-incorrect.yml`}>
                Report an incorrect listing
              </a>
            </li>
            <li>
              <a className="link-underline" href={`${REPO_URL}/issues/new?template=security-concern.yml`}>
                Report a security or privacy concern
              </a>
            </li>
          </ul>
        </Reveal>

        <Reveal>
          <h2 className="mb-3 mt-10 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">If you are the vendor</h2>
          <p className="max-w-[68ch] text-ink-2">
            Set the maintainer flag. A maintainer who is affiliated does not merge their own listing, and no listing is
            ranked above another: the list is alphabetical and the curated pages state their criterion.
          </p>
          <h2 className="mb-3 mt-10 font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)]">Badge</h2>
          <p className="text-ink-2">
            Optional, and never a condition of being listed:{' '}
            <Link className="link-underline" href="/docs/badge">
              the badge page
            </Link>
            .
          </p>
        </Reveal>
      </div>
    </>
  );
}
