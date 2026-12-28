# Measurement baseline — post-launch

**Date:** 2026-12-28 · **State:** repository public, website live at
<https://zer-0ne.github.io/awesome-digital-tools/>, 1 merged PR (#1), 1 GitHub Actions run
(Pages build, success), 0 external submissions, 0 stars/forks/views.

This file separates three things that are easy to confuse:

1. **Measured** — read from an interface we are allowed to use (GitHub API, the live site, the repo).
2. **Not measurable yet** — recorded `null` with a reason, never 0.
3. **Targets** — goals in `analytics/GROWTH_90_DAY.md`; not results.

Reproduce every measured row: `python3 scripts/measure_visibility.py` then
`python3 scripts/growth_report.py` → `analytics/report_<date>.{md,json}`.

## 1. Measured on 2026-12-28 (post-launch)

| Metric | Value | Source |
|---|---|---|
| Stars / forks / watchers | 0 / 0 / 0 | GitHub API (`report_2026-12-28.md`) |
| Contributors | 1 | GitHub API |
| Merged pull requests | 1 (#1) | GitHub API |
| 14-day views (unique) / clones | 0 (0) / 0 | repo traffic API (push token) |
| Submissions received / open / closed | 0 / 0 / 0 | issues labelled `submission` |
| Median time to first response | `null` — no submissions yet | same |
| GitHub search: `awesome digital tools` | position 50 of 108 | GitHub search API |
| GitHub search: `awesome digital tools in:name` | position 4 of 8 | GitHub search API |
| GitHub search: `digital tools directory` | position 17 of 102 | GitHub search API |
| Other 5 tracked GitHub queries | not in top 100 | GitHub search API |
| Listings published | 204 | `data/tools/*.json` |
| Listings `verified` / `maintainer_submitted` | 113 / 91 | `verification.status` |
| Verification coverage | 55.4% | 113 / 204 |
| Unconfirmed claims | 138 across 91 listings | `verification_pass_3.unconfirmed` |
| Archived upstream projects labelled `unmaintained` | 5 | `status` field |
| Candidates held back | 1 (`screaming-frog`, site 403s bots) | `data/candidates/` |
| Categories defined / with listings | 94 / 61 | `data/categories.json` |
| HTML pages built (incl. 404) | 295 (294 sitemap URLs) | `website/`, live sitemap |
| Live sitemap URLs returning HTTP 200 | 294 / 294 | live check `evidence/live_discoverability.json` |
| Live assets in sync with repo | catalog.json/jsonl/csv, search-index, css, js, llms, sitemap, robots all match | live hash check |
| Tests | 128 pass (1 skipped outside `.venv`) | `python3 -m unittest discover -s tests` |
| Coverage | 81% (scripts + mcp-server) | `.coveragerc` + coverage report |
| Actions runs | 1 (Pages "build and deployment", success) | run 52285287172 |
| Workflows installed | 0 of 6 (token has no `workflow` scope — B-12) | `.github/workflows` absent |
| Primary maintainer-approval flows | PR required, `enforce_admins=true`, 0 required approvals | branch protection API |

## 2. Not measurable yet

| Metric | Why | How it will be measured |
|---|---|---|
| Search impressions / clicks / queries | Google Search Console not verified — needs owner account | `docs/SEARCH_ENGINE_VERIFICATION.md` step GSC → then read Performance (and fill via `growth_report.py` when console export is available) |
| Indexed pages | same | GSC Pages report |
| Organic backlinks / referring domains beyond GitHub traffic | no backlink dataset; GSC Links needs verification | GSC Links + `referrers` in `report_*.md` |
| AI discovery visibility | consumer AI answers are non-deterministic and are not scraped | manual sampling of the 120 prompts in `AI_BENCHMARK_PROMPTS.json`; store date+engine+raw answer |
| Acceptance rate & review time | 0 submissions so far | issue timestamps once submissions arrive (`growth_report.py` computes median first-response) |
| MCP usage | stdio server, no telemetry by design | optional community listing metrics only |
| Interest in external directories | not submitted yet (owner approval pending) | referral traffic per channel |

## 3. Honest notes

- GitHub `total_count` values are approximate and change as the index updates; positions measured
  hours after the repo went public are a snapshot, not a trend.
- Traffic endpoints count only the last 14 days and only for users with push access.
- No claim of ranking, indexing or citation is made anywhere in this repository until Search Console
  / manual sampling confirms it.
