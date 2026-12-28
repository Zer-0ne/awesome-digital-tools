# 90-day organic growth plan (zero budget)

**Start:** 2026-12-29 (day 1) · **Baseline commit:** `0a92abf` · **State:** repo public, site live
(<https://zer-0ne.github.io/awesome-digital-tools/>), 204 listings (113 verified / 91
maintainer-submitted), 0 stars / 0 forks / 0 views / 0 submissions as of 2026-12-28
(`analytics/report_2026-12-28.md`).

Cost target: **$0/month** (GitHub Free + GitHub Pages + local scripts). No paid SEO tools, no
tracking scripts, no database. Numbers below are **targets or decision gates**, not forecasts;
actuals are recorded only from `scripts/growth_report.py` and owner-verified Search Console data.

## Week 1 — automation, indexing and discovery readiness

| Day | Action | Owner? | Measure of done |
|---|---|---|---|
| 1 | Merge this run's PRs; confirm site + protection via API | no | main has the growth docs; protection `enforce_admins=true` |
| 1–2 | **B-12**: `gh auth refresh -s workflow`, install `ci/workflows/*.yml`, first green `validate` + `pr-check` runs, switch Pages to "GitHub Actions", add required checks | **yes (token)** | 3 workflow run URLs green (`validate`, `pr-check`, `pages`) |
| 2 | Verify GSC (URL-prefix + meta) and Bing (import/meta); submit `sitemap.xml` | **yes (accounts)** | both consoles show property verified + sitemap status "Success" |
| 2 | `INDEXNOW_KEY=… scripts/indexnow.py` → commit key file → deploy → `--send` (one ping only) | no | key file 200; IndexNow 200/202 response logged |
| 3 | Post the **technical write-up** on Dev.to (hand-written from `docs/community/devto-post.md`); cross-post Hashnode with canonical | **yes (approval)** | article live with canonical to repo/site |
| 4 | Prepare PyPI package locally (`python -m build`), keep artifacts out of git; wait for approval | no | wheel/sdist build clean; `mcp-name` line present |
| 5 | Run `python3 scripts/measure_visibility.py` + `scripts/growth_report.py` (weekly baseline #1) | no | `analytics/report_*.md` + `visibility_*.json` committed |
| 6–7 | Open 3–4 **genuine** issues (licence gaps, local-processing claims, WebKit test) if not already created; label `good first issue` | no | issues exist with concrete scope |
| 7 | Re-read rules for r/selfhosted megathread, r/coolgithubprojects, awesome-mcp-servers | no | notes updated in `research/DISTRIBUTION_REGISTER.md` |

**Week-1 gate:** workflows green (or documented blocker), GSC+Bing verified, sitemap submitted,
weekly report committed.

## Weeks 2–4 — legitimate distribution and first contributors

| Week | Action | Frequency | Success criterion |
|---|---|---|---|
| 2 | After approval: PyPI publish `awesome-digital-tools-mcp` → Official MCP Registry (`mcp-publisher publish`) → claim Glama listing | once | registry record live (HTTP 200 on registry API version endpoint) |
| 2 | PR one line to `punkpeye/awesome-mcp-servers` (draft ready) | once | PR opened compliant with list format; no vote requests |
| 2 | Hugging Face dataset `Zer-0ne/awesome-digital-tools` (CC0 exports + card) | once | dataset page live, files match `exports/` hashes |
| 3 | r/selfhosted **New Project Megathread** comment (rules re-read that day) | once | comment live, no removal, disclosure present |
| 3 | 3–5 newsletter pitches (personalised, ≤120 words, plain text) | one round | at least 1 reply / inclusion |
| 3–4 | r/coolgithubprojects post (short, factual) | once | post live, follows sidebar rules |
| 3–4 | Contributor funnel: reply to every submission issue ≤48 h; turn valid `maintainer_submitted` fixes into merged PRs | continuous | median first response ≤48 h; ≥2 external contributors or ≥10 new/verified listings |
| 4 | Run weekly report #2–#4; check GSC Pages count | weekly | report committed each Monday |

**Day-30 gate targets:** ≥10 external merged PRs *or* ≥20 newly verified listings; ≥1 genuine
referring domain beyond GitHub (GSC Links/`referral_sites`); no policy removal on any platform.
If distribution channel yields 0 traffic by day 30, drop it and double down on the one that worked.

## Month 2 (days 31–60) — catalogue expansion, content quality, relevant backlinks

- **Catalogue:** target +120 listings (≈325) with the same evidence standard; prioritise
  `license: null` fixes (33), docs links, and the high-demand gaps listed in `docs/`/issues.
- **Content that answers questions:** expand comparisons (open-source *Postman / analytics / PDF /
  local-LLM* alternatives) only with sourced facts; add one collection per proven query cluster from
  `research/KEYWORD_RESEARCH.md` (task-level utility queries, not "best X for Y" filler).
- **Backlinks that are earned, not exchanged:** the HF dataset listing, MCP directories, the technical
  article, and any newsletter inclusion — count them in GSC Links; no link swaps.
- **Contributor habit:** every merged submission gets a reply within 48 h; add a `CONTRIBUTORS.md`
  refresh in the monthly commit (`scripts/contributors.py`).
- **Measurement:** weekly `growth_report.py`; monthly deep report on the 1st with:
  GSC queries/clicks, indexed pages, referral sites, submissions received/merged, median response
  time, verification coverage %.

**Day-60 gate targets:** ≥40 external contributors or ≥60 new verified listings; ≥3 genuine referring
domains; ≥500 GSC impressions if indexed; MCP server listed in ≥1 directory.

## Month 3 (days 61–90) — community, AI discoverability, measurement

- **Community:** one release with notes (`v1.1.0`, plain-text summary), a "how verification works"
  article answering the most common objection ("how do I know the data is accurate?"), and a call
  for co-maintainers once review load >5 submissions/week. With a second maintainer, enable
  required approvals (count 1 + code-owner review) — the single-maintainer exemption in
  `DECISIONS.md` stops being needed.
- **AI discoverability:** manually sample 24 of the 120 prompts in `AI_BENCHMARK_PROMPTS.json`
  (2 per group, one engine, record engine + date + raw answer + whether the site is cited). No
  scraping, no automation of consumer chat interfaces. Improve `llms.txt` / pages only where
  sampling shows a concrete failure.
- **GEO/AEO:** keep `llms.txt`, JSON-LD, factual Q&A-style list intros accurate; add no keyword
  stuffing or doorway pages.
- **Monthly report + retro:** update `analytics/BASELINE.md` targets vs actuals; prune channels
  that produced nothing; double the effective one.

**Day-90 success criteria (review, not promise):** ≥150 stars, ≥5 genuine referring domains, ≥50
external contributors or ≥150 newly verified listings, median response ≤24 h, verification
coverage ≥60% with zero unsupported upgrades, MCP server published in the official registry + ≥1
directory, all weekly reports committed.

## Operating rhythm (recurring)

| Frequency | Command / action | Output |
|---|---|---|
| Weekly (Mon) | `python3 scripts/measure_visibility.py && python3 scripts/growth_report.py` | `analytics/visibility_*.json`, `analytics/report_*.md/.json` |
| Weekly | `python3 scripts/check_links.py` (and `scripts/validate.py`, tests) | broken-link report, green build |
| Weekly | Triage submission issues; merge or request changes ≤48 h | responses on issues |
| Monthly (1st) | `python3 scripts/growth_report.py --period monthly`; GSC Pages/Performance/Links read; `scripts/contributors.py`, `scripts/changelog.py`, `scripts/weekly_digest.py` | monthly report, updated docs |
| Quarterly | Re-read `research/DISTRIBUTION_REGISTER.md`; re-sample AI prompts; refresh verification dates | updated register + evidence |

## Failure modes to watch (and the fix)

- **Distribution without measurement:** if GSC isn't verified by day 7, the week is lost — fix B-2
  first, posts second.
- **Submissions > capacity:** if median first response >72 h, pause promotion and automate triage
  feedback (`submission_comment.py` already drafts it) before growing traffic.
- **Verification drift:** never raise `verified` without a quote/metadata; the 138 unconfirmed
  claims stay unconfirmed until official text says otherwise.
- **Workflow blocker repeating:** if B-12 is still unresolved by day 14, keep using
  `scripts/deploy_pages.py` and required-check-free protection; revisit weekly.
