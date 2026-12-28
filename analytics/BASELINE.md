# Measurement baseline

**Date:** 2026-12-28 · **State:** repository private, site built but not deployed, nothing submitted anywhere.

This file separates three things that are easy to confuse:

1. **Measured** — a number we actually read from an interface we are allowed to use.
2. **Not measurable yet** — a metric that cannot exist until the project is public. Recorded as `null` with a reason, never as 0.
3. **Targets** — what the maintainer would like to see (in `research/GROWTH_OPPORTUNITIES.md` §5). Not results.

## 1. What is measured today

| Metric | Value | Source |
|---|---|---|
| Listings reviewed | 204 | `data/tools/*.json` |
| Listings `verified` | 113 (pass 3; structural inference excluded) | `verification.status` |
| Listings `maintainer_submitted` | 91 | same |
| Unverified candidates held back | 1 (`screaming-frog`, site returns 403 to bots) | `data/candidates/` |
| Archived upstream projects, labelled | 5 | `status: unmaintained` |
| Categories defined / with a page | 94 / 63 | `data/categories.json`, `categories/` |
| Site pages built | 294 (+404) | `scripts/build_site.py` |
| Unconfirmed claims listed | 138 across 91 listings | `verification_pass_3.unconfirmed` |
| Tests | 128, all passing (1 skipped outside .venv) | `python3 -m unittest discover -s tests` |
| Research repos measured | 23, plus 20 low-star active, plus 10 search queries | `research/*.md` (raw captures were local-only, not published) |

## 1b. First real GitHub measurement (2026-12-28)

`scripts/measure_visibility.py` output: `analytics/visibility_2026-12-28.json`.

| Metric | Value |
|---|---|
| Stars / forks / watchers | 0 / 0 / 0 |
| 14-day views / clones | 0 / 0 |
| `awesome digital tools` (GitHub search) | position **75** of 108, authenticated view |
| `awesome digital tools in:name` | position **4** of 8 |
| `digital tools directory` | position 43 of 101 |
| Six other tracked queries | not in the top 100 |

**Read this carefully:** GitHub's search API returns private repositories to the authenticated owner with
access. These positions are therefore what *the owner's own token* sees, not what a public searcher sees —
the repository is still private and invisible to everyone else. Stars, views and clones are genuinely 0.
The number to watch after launch is the same query re-run with an anonymous/public token.

## 2. Not measurable yet

| Metric | Why | How it will be measured |
|---|---|---|
| Stars, forks, unique visitors, clones | measured as 0 on 2026-12-28 (private, no traffic yet); the series starts now | `scripts/measure_visibility.py` |
| Public GitHub search position | the authenticated owner can see the private repo in search results (recorded in §1b); a public searcher cannot | same script after launch, with a public token |
| Indexed pages, impressions, clicks, queries | no site indexed yet | Google Search Console / Bing Webmaster after deployment |
| Referring domains | nothing links to a private repo | periodic manual check + Search Console |
| AI citations across 120 prompts | an AI system cannot cite a source that is not public; and consumer interfaces are non-deterministic | manual sampling, `analytics/AI_BENCHMARK_PROMPTS.json` |
| Time from submission to first response | no submissions yet | timestamps on issues once public |

## 3. What the visibility script records

`scripts/measure_visibility.py` writes `analytics/visibility_<date>.json` with:

- repository stats (stars, forks, watchers, open issues, last push);
- the repository's position (1-based) in GitHub search for 10 tracked queries, or `null` when absent;
- 14-day views and clones when the token has push access.

Run it after launch, ideally monthly, and keep the dated files — the series is the measurement, not one
snapshot.

## 4. Honest notes

- GitHub `total_count` values are approximate and change with indexing; use them for relative comparison.
- Any AI-visibility number recorded later should carry the date, the engine, the region, the exact prompt
  and the raw answer text. A percentage without that context is not evidence.
- No claim of "first page" or "number one" is made anywhere in this repository, because nothing has been
  measured after launch.
