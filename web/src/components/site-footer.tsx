import Link from 'next/link';
import { REPO_URL, SITE_NAME, asset } from '@/lib/site';

export function SiteFooter({ toolCount, builtDate, year }: { toolCount: number; builtDate: string; year: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="fcol">
            <h2>{SITE_NAME}</h2>
            <p>An independent, open directory of digital tools for curious minds, developers and modern creators.</p>
            <p className="text-[0.8125rem] leading-relaxed">
              Listings CC0-1.0 · code MIT · built {builtDate} from {toolCount} JSON listings.
            </p>
          </div>
          <div className="fcol">
            <h2>Browse</h2>
            <ul>
              <li>
                <Link href="/tools">All tools</Link>
              </li>
              <li>
                <Link href="/categories">Categories</Link>
              </li>
              <li>
                <Link href="/collections">Collections</Link>
              </li>
              <li>
                <Link href="/comparisons">Comparisons</Link>
              </li>
              <li>
                <Link href="/recent">Recently added</Link>
              </li>
              <li>
                <Link href="/about">About the directory</Link>
              </li>
            </ul>
          </div>
          <div className="fcol">
            <h2>For machines</h2>
            <ul>
              <li>
                <a href={asset('/catalog.json')}>catalog.json</a>
              </li>
              <li>
                <a href={asset('/catalog.jsonl')}>catalog.jsonl</a>
              </li>
              <li>
                <a href={asset('/catalog.csv')}>catalog.csv</a>
              </li>
              <li>
                <a href={asset('/schema.json')}>schema.json</a>
              </li>
              <li>
                <a href={asset('/llms.txt')}>llms.txt</a>
              </li>
            </ul>
          </div>
          <div className="fcol">
            <h2>Contribute</h2>
            <ul>
              <li>
                <Link href="/contribute">Submit a tool</Link>
              </li>
              <li>
                <Link href="/docs/contributing">Contributing guide</Link>
              </li>
              <li>
                <Link href="/contributors">Contributors</Link>
              </li>
              <li>
                <Link href="/docs/methodology">Methodology</Link>
              </li>
              <li>
                <Link href="/docs/verification">Verification</Link>
              </li>
              <li>
                <Link href="/embed">Embed the catalog</Link>
              </li>
            </ul>
          </div>
        </div>
        <Link className="footer-mega" href="/tools">
          Browse all {toolCount} tools <span aria-hidden="true">&rarr;</span>
        </Link>
        <div className="footer-base">
          <span>
            &copy; {year} {SITE_NAME} · independent and unsponsored
          </span>
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href="/legal">Legal</Link> · <Link href="/legal/privacy">Privacy</Link> ·{' '}
            <Link href="/legal/terms">Terms</Link> · <Link href="/legal/licensing">Licensing</Link> ·{' '}
            <Link href="/legal/accessibility">Accessibility</Link> · <a href={REPO_URL}>Source</a> ·{' '}
            <a href={asset('/sitemap.xml')}>Sitemap</a> · <a href={asset('/feed.xml')}>Feed</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
