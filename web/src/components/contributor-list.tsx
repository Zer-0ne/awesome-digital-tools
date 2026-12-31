import type { Contributor, ListingContributor } from '@/lib/types';

/** Reusable table of commit contributors (name, commits, first/last commit date). */
export function ContributorTable({ contributors }: { contributors: Contributor[] }) {
  if (contributors.length === 0) {
    return <p className="text-sm text-muted">No commit contributors recorded yet.</p>;
  }
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Contributor</th>
            <th>Commits</th>
            <th>First commit</th>
            <th>Last commit</th>
          </tr>
        </thead>
        <tbody>
          {contributors.map((c) => (
            <tr key={c.name}>
              <td>{c.name}</td>
              <td>{c.commits}</td>
              <td>{c.first_commit}</td>
              <td>{c.last_commit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Reusable list of people credited for submitted listings, linked to their GitHub profile. */
export function ListingContributorTags({ contributors }: { contributors: ListingContributor[] }) {
  if (contributors.length === 0) {
    return <p className="text-sm text-muted">No listing contributors recorded yet.</p>;
  }
  return (
    <ul className="flex list-none flex-wrap gap-2 p-0">
      {contributors.map((c) => (
        <li key={c.login}>
          <a
            className="tag"
            href={`https://github.com/${encodeURIComponent(c.login)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.login}
            <span className="ml-1 text-muted">· {c.listings}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
