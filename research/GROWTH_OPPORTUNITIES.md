# Growth opportunities and distribution (research + prepared drafts)

> **Structured register (platform, submission URL, eligibility, cost, status, draft):** `research/DISTRIBUTION_REGISTER.md`. 90-day plan: `analytics/GROWTH_90_DAY.md`.

**Research date:** 2026-12-28. Channel rules were read from the communities' own pages / recent secondary summaries; **every rule must be re-read on the day of posting** — moderators change them, and the limits often live in sidebars and wikis rather than the rules page. Nothing has been posted anywhere. Drafts live in `docs/community/` and require owner approval before use.

## 1. Channel-by-channel findings

| Channel | Rules that matter to us | Fit for a *directory* | Verdict |
|---|---|---|---|
| **Hacker News — Show HN** | Show HN guidelines: "for something you've made that other people can play with"; explicitly **excludes landing pages, sign-up pages, blog posts, newsletters and lists**; title must start "Show HN"; don't ask friends to upvote; don't post generated/AI-edited text. HN site guidelines: don't use HN primarily for promotion. | **Not eligible as a Show HN** — a curated list is not something you can "run". | Only a *regular* submission if there is a genuinely interesting engineering story ("we built a 10k-entry catalogue as one-file-per-tool JSON with an MCP server"). Otherwise skip. |
| **r/selfhosted** (~877k members) | Self-promotion is limited: projects **under 3 months old** go only in the weekly **New Project Megathread**; older/production-ready projects may have their own post if documented; **Wednesdays** allow tools/dashboards for self-hosters (flaired), even if the tool itself is not self-hosted; no VPS/hosting ads; flair mandatory; disclose affiliation. | The Wednesday rule is the only plausible fit, and only after we have real self-hosted content. | Post in the New Project Megathread while <3 months old; consider a Wednesday post later. Never post without the flair. |
| **r/SideProject, r/coolgithubprojects, r/opensource, r/selfpromotion** | Varies wildly; many require disclosure, some ban links, some are moderated to death. r/selfpromotion was closed by Reddit per one 2026 summary. | Medium | Only after reading each subreddit's current rules and wiki on the day. Pick 1–2, not 6. |
| **Product Hunt** | Launch feed; upvote-based daily ranking; product pages; needs a "maker" comment. | Weak for a directory (nothing to "try" instantly) | Low priority; would need a public site first. |
| **Indie Hackers / r/SaaS** | r/SaaS has a 60-day cap between promotional posts (reported Nov 2026). | Medium for the "how I built it" story | Narrative post, not a link drop. |
| **Dev.to / Hashnode** | Accept technical write-ups and syndicated articles; tagging matters for distribution; self-promotion tolerated if the post teaches something. | **Good** — technical posts ("10,000 tools as one JSON file per tool", "MCP server in 300 lines, read-only by design") | Primary channel after launch. |
| **Awesome-list meta lists** | `sindresorhus/awesome` Miscellaneous accepts general lists; most domain lists do not accept directories. | Low | One submission at most, after the repo has history. |
| **MCP registries (Official / Glama / Smithery / PulseMCP)** | Official Registry (preview): needs public package or public remote endpoint + namespace ownership; Glama/Smithery need a public repo URL. | Blocked until npm publication & public repo | Prepared metadata only. |
| **Dataset platforms (Hugging Face datasets, Kaggle)** | Accept open datasets with a licence; HF datasets require a yaml card. | **Good** — our CC0 exports are a natural dataset | Second citation surface, cheap to do, but still "publishing" → owner approval. |
| **Open-source newsletters** | Most accept a short plain-text blurb with a link; need a real release | Good once a release exists | Drafts prepared. |

## 2. What actually drives contributors (from the competitor data, see COMPETITOR_ANALYSIS §6)

1. **They want their own tool listed** and they want it listed *quickly*. Every accepted submission is a new person who now has a reason to mention the directory.
2. **They want the list for themselves.** Filtered views (free / no-signup / self-hosted / has MCP) are things a developer uses weekly.
3. **They want their tool to look good.** A factual, sourced listing page with a clean description and a verification date is a better backlink target than "AwesomeTool - best tool ever".
4. **They want low ceremony.** One issue form, no fork, no local build.

Mechanisms we implement for each:

| Mechanism | Where |
|---|---|
| Issue form that generates the entry file for them | `.github/ISSUE_TEMPLATE/submit-tool.yml` + `scripts/issue_to_entry.py` + `submit-tool.yml` workflow |
| Fork-PR path for people who prefer it | `CONTRIBUTING.md` § "Submit via pull request" |
| Entry generator CLI | `python3 scripts/new_tool.py --name ... --url ...` |
| "Listed on" badge (optional, no backlink required) | `assets/badge.svg`, `docs/badge.md` |
| Public contribution history | generated `CONTRIBUTORS.md` from git log |
| Recently added page + Atom feed | `website/` builders |
| Release notes | `CHANGELOG.md` via release-please-style manual notes (no extra dependency) |
| Weekly digest | script + template prepared, cron **not** enabled (owner decision) |

## 3. Organic discovery assets (all shipped, none deployed)

- `exports/tools.json|jsonl|csv` — CC0, one command to consume.
- `website/data/…` + `/catalog.json` — the site is usable as a static dataset host.
- `mcp-server/` — an agent can query the catalogue through any MCP client.
- `llms.txt` / `llms-full.txt` / `AGENTS.md` — for coding agents and user-triggered fetchers (which *do* read `llms.txt`; see `AI_DISCOVERY.md`).
- `assets/badge.svg` — optional badge, explicitly "no backlink required to be listed".
- Comparison pages (`comparisons/`) — the highest-intent content per `KEYWORD_RESEARCH.md` §1.

## 4. Prepared launch sequence (needs approval; nothing executed)

| Step | Action | Gate |
|---|---|---|
| 1 | Flip repo public, set topics, enable GitHub Pages via Actions | Owner approval |
| 2 | Verify Pages build, submit sitemap in Google Search Console / Bing Webmaster | Approval + verification token (needs owner account) |
| 3 | Publish v1.0.0 release with a plain-text summary | Approval |
| 4 | Publish the CC0 dataset to Hugging Face datasets | Approval |
| 5 | Publish MCP server to npm → then submit to Official MCP Registry | Approval + npm account |
| 6 | One technical post on Dev.to + one on Hashnode (original text, not syndicated duplicates) | Approval; write by hand |
| 7 | r/selfhosted New Project Megathread (while <3 months old); optionally a Wednesday post | Approval; read rules that day |
| 8 | HN: regular submission only if the engineering story is real; **no Show HN** (lists are excluded) | Approval |
| 9 | One submission to `sindresorhus/awesome` Miscellaneous after ≥3 months of history | Approval |
| 10 | Email 3–5 relevant newsletters with a one-paragraph plain-text note | Approval |

## 5. Metrics targets (goals, not guarantees)

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Reviewed listings | 250 | 500 | 800 |
| External contributors (merged) | 5 | 20 | 50 |
| Genuine backlinks (referring domains, no exchange) | 3 | 10 | 25 |
| GitHub stars | 150 | 500 | 1,200 |
| Search impressions (GSC, if verified) | n/a until indexed | ≥1,000 | ≥5,000 |
| AI citation checks (of 120 prompts, sampled) | baseline only | first measurable | trend |
| Median time from submission to first response | ≤72 h | ≤48 h | ≤24 h |

These numbers are **targets chosen by the maintainer, not forecasts**; the measurement system records actuals separately in `analytics/VISIBILITY_REPORT.md`.

## 6. What we refuse

No fake stars, no purchased followers, no sockpuppets, no vote solicitation, no reciprocal-link schemes, no mass DMs, no automated PRs into other lists, no duplicate submissions across 20 directories in one day.
