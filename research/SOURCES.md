# Sources

All pages below were accessed on **2026-12-28** unless noted. Raw API responses and captured READMEs were stored locally under `research/raw/` during the build; they are **not published** in the public repository (removed at launch cleanup, path is git-ignored). Raw API responses are cached under `research/raw/` so any number in the research docs can be re-derived offline.

## GitHub REST API (primary quantitative source)

| Endpoint | Used for | Raw file |
|---|---|---|
| `GET /repos/{owner}/{repo}` | stars, forks, watchers, topics, licence, archived, `pushed_at` | `research/raw/github_repos_2026-12-28.json` |
| `GET /repos/{owner}/{repo}/contributors?per_page=1&anon=1` (Link header) | contributor count | same |
| `GET /repos/{owner}/{repo}/commits?since=…&per_page=1` (Link header) | commits in last 90 days | same |
| `GET /search/repositories?q=…` | supply-side keyword baseline | same |
| `GET /search/issues?q=repo:…+type:pr+is:merged…` | PR acceptance / backlog | `research/raw/pr_patterns.json` |
| `GET https://raw.githubusercontent.com/{repo}/HEAD/README.md` | README structure analysis | `research/raw/readmes/*.md` |

Repositories measured (23): sindresorhus/awesome · public-apis/public-apis · awesome-selfhosted/awesome-selfhosted · awesome-foss/awesome-sysadmin · punkpeye/awesome-mcp-servers · agarrharr/awesome-cli-apps · ibraheemdev/modern-unix · steven2358/awesome-generative-ai · e2b-dev/awesome-ai-agents · kyrolabs/awesome-langchain · Hannibal046/Awesome-LLM · modelcontextprotocol/servers · modelcontextprotocol/registry · wong2/awesome-mcp-servers · Lissy93/awesome-privacy · privacyguides/privacyguides.org · ripienaar/free-for-dev · vinta/awesome-python · avelino/awesome-go · jaywcjlove/awesome-mac · goabstract/Awesome-Design-Tools · sindresorhus/awesome-nodejs · awesome-selfhosted/awesome-selfhosted-data

Note: `rust-community/awesome-rust` returned 404 and was dropped rather than replaced with a guess.

## Demand signals

- Google Autocomplete endpoint `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=<seed>` — 56 queries, 246 suggestions, 2026-12-28 → `research/raw/google_autocomplete.json`.
- **Not available at build time:** Ahrefs, Semrush, DataForSEO, Google Keyword Planner. No volume figures are reported anywhere in this repository. If a volume number appears in future docs it must cite the tool that produced it.

## Platform documentation read

- Hacker News Show HN guidelines — https://news.ycombinator.com/showhn.html (read 2026-12-28; also summarised by several 2026 secondary sources).
- Hacker News site guidelines — https://news.ycombinator.com/newsguidelines.html
- The MCP Registry — https://modelcontextprotocol.io/registry/about (preview status, namespace auth, `server.json`, no private servers).
- MCP Registry quickstart — https://modelcontextprotocol.io/registry/quickstart (`mcp-publisher publish`, remote-only entries, 100-char description limit).
- Official registry `server.json` requirements — https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/server-json/official-registry-requirements.md
- MCP Registry FAQ — https://modelcontextprotocol.io/registry/faq (immutable versions, `_meta` 4 KB limit).
- robots.txt standard — RFC 9309 (https://www.rfc-editor.org/rfc/rfc9309).
- llms.txt proposal — https://llmstxt.org (Jeremy Howard; first published 2024-09-03; v2 2026-08-10). Status: **not** a W3C/IETF standard.
- 2026 server-log studies of `llms.txt` requests and AI crawler user-agent behaviour, as summarised by:
  - https://agentexperience.tech/insights/state-of-llms-txt.md
  - https://crawlfolio.com/what-is-llms-txt/
  - https://www.syntharis.group/llms-txt/
  - https://nohacks.co/blog/ai-user-agents
  These are secondary sources; their quantitative claims (e.g. request shares) are reported here as *their* findings, not independently reproduced by us. We have no server logs of our own yet.
- Reddit self-promotion practices for r/selfhosted, r/SaaS, r/indiehackers — secondary summaries dated 2026 (alldirectories.org, launchwhere.com, somebodyasked.com, vikoredditexperts.com). **Read the live subreddit rules on the day of posting.**

## Tool data sources (per-listing)

Each listing in `data/tools/*.json` carries its own `verification.sources` array with the official URL(s) used. Aggregate: `scripts/validate.py` checks that every entry has at least one `https://` source, and `exports/` surfaces `last_checked`.

## Primary official sites consulted for the Phase 4 catalogue

Tool homepages and repositories are cited per entry rather than duplicated here. The verification process and what each `verification.status` value means is documented in `docs/VERIFICATION.md`.


## Redaction note

One captured competitor README (stored under `research/raw/readmes/`) contained a public AWS access key
**ID** inside a long-expired S3 link. The ID was redacted to `AKIA_REDACTED_PUBLIC_KEY_ID` in both the
raw README and the API response JSON. No secret of this project has ever been committed; `tests/test_security.py`
scans the tree for credential-shaped strings on every run.
