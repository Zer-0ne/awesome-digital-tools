# Execution ledger

Append-only record of the build. Newest entries at the bottom. Written so a different agent can resume
without re-doing work: each entry says what was done, what was verified, and what is next.

## Entry 001 — 2026-12-28 — auth and repository

- Verified `gh` was not installed; installed v2.63.2 (arm64) to `~/.local/bin`.
- Token in `GH_API_KEY` has `repo` scope; `gh auth login` refused it for lacking `read:org`, so all API
  work uses the token directly via curl / `GH_TOKEN`.
- `Zer-0ne/awesome-digital-tools` did not exist (404). Created **private**, description set, wiki disabled.
- Found prior related work `Zer-0ne/open-tool-index` (30 entries, same day) — reviewed and its data model
  rejected (flat schema, no verification block); only the idea of a `docs/` site was reused.
- Verified: repo is private per API.

## Entry 002 — Phase 0 research

- `scripts/research_competitors.py`: 23 repositories measured (stars, forks, contributors, commits/90d,
  licence, archived, pushed_at) + 10 GitHub search queries + 20 low-star-active lists. Raw in `research/raw/`.
- `scripts/research_pr_patterns.py`: merged/open PR and issue counts for 10 lists.
- 56 Google Autocomplete seeds → 246 suggestions; no volume API available, recorded as such.
- Wrote 7 research files. Corrected a claim after checking the API: `awesome-cli-apps` is **archived**.
- Verified: every number in the research docs traces to a raw file under `research/raw/`.

## Entry 003 — taxonomy and schema

- `scripts/build_taxonomy.py` generates `data/categories.json` (94 categories, 8 groups) and
  `data/taxonomy.json` (50 capabilities, 41 use cases, 11 platforms, 7 pricing models).
- `schema/tool.schema.json` v1.0.0 written and validated against the JSON Schema draft 2020-12 metaschema
  in tests.

## Entry 004 — catalogue

- Seeds: `scripts/catalogue/part1.py` (everyday + developer tools), `part2.py` (infra, AI, agent, security,
  business, owner products). **205 candidates**.
- `scripts/build_catalogue.py`: GitHub API metadata + SSRF-safe site fetch + per-claim evidence check;
  writes `data/tools/`, `data/candidates/`, `data/evidence/`.
- Result: 204 published (60 `verified`, 144 `maintainer_submitted`), 1 candidate held back
  (`screaming-frog`, HTTP 403 to bots), 5 marked `unmaintained` after the API reported archived repos
  (MinIO, Flowise, File Browser, AutoGen, Watchtower).
- License gaps: 33 listings have `license: null` after the GitHub API, the repository LICENSE file and the
  vendor page all failed to give a value. Deliberately left null.
- Validator iterated through real failures: duplicate-domain false positives on github.com, 2-char ids,
  "http" inside descriptions, missing `testing` capability, duplicate use-case ids, vendor domains with
  several products (allowlist).
- Verified: `validate.py` → 0 errors, 15 warnings (all reviewed: name-overlap warnings, one marketing word).

## Entry 005 — generation and site

- `export.py` → 5 files; `generate.py` → README, CATALOG, 55 category pages, 5 collections, 4 comparisons,
  llms.txt, llms-full.txt; `build_site.py` → 289 pages + sitemap/feed/robots/404.
- Screenshot pass with Playwright (`scripts/screenshot_site.py`) found real defects: no H1 on home, mid-word
  truncation on cards, duplicate capability chip, unlabelled fact list, "Tags: —", orphan card. All fixed;
  screenshots re-taken.
- Moved data files to the site root (`/catalog.json`) after an internal-link test failed — the links and the
  files now agree.
- Verified: 69 tests pass; screenshots in `assets/screenshots/`.

## Entry 006 — MCP server

- Decided against an SDK: 14 read-only tools over one JSON file need only `initialize`, `tools/list`,
  `tools/call`, `ping`. Implemented in `mcp-server/server.py`, stdlib only.
- Tests speak real JSON-RPC to the spawned process: 16 tests, including pagination stability, determinism,
  error shapes and a check that no tool starts with a write verb.
- `mcp-server/server.json` prepared for the Official MCP Registry but **not submitted**: no public package
  or remote endpoint exists, which the registry requires.

## Entry 007 — automation

- 6 workflows: validate, pr-check, submission (issue form → listing → PR), links (weekly), stale (monthly
  issue), deploy (manual only, refuses while private).
- All actions pinned to commit SHAs resolved from the API that day.
- YAML validated with PyYAML in a throwaway venv; one quoting bug (`run: echo "…: …"`) fixed before commit.

## Entry 008 — docs, analytics, review gates

- Wrote CONTRIBUTING, GOVERNANCE, SECURITY, CODE_OF_CONDUCT, LICENSE (MIT), DATA_LICENSE (CC0),
  CHANGELOG, ROADMAP, AGENTS.md, docs/{SUBMIT,METHODOLOGY,VERIFICATION,LISTING_POLICY,BADGE}.md.
- Analytics: BASELINE, VISIBILITY_REPORT, KEYWORDS.json (no invented volumes), 120 benchmark prompts all
  recorded as not-measurable with reasons.
- Verified: markdown lint 0 problems, 69 tests pass.

## Entry 009 — push, token scope, staged workflows

- First push rejected: `refusing to allow a Personal Access Token to create or update workflow
  .github/workflows/links.yml without 'workflow' scope`. The token in `GH_API_KEY` has `repo` only.
- Confirmed the block is scope-based, not path-based: creating `.github/workflows-test.txt` via the API
  returned 201, while `.github/workflows/validate.yml` and `.github/workflows/README.md` both returned 404.
- Rewrote the local history to exclude `.github/workflows/**` (`git filter-branch --index-filter`), pushed
  the tree, then staged the workflows in `ci/workflows/` with `ci/README.md` and an install command.
- Recorded as BLOCKERS B-12. The workflows are on disk, validated as YAML, and one `cp` away from live.
- Verified: `git log origin/main` matches local HEAD; API reports `visibility: private`.

## Next entry should be

- Owner review of this private repository. Nothing further happens without explicit approval —
  see `LAUNCH_CHECKLIST.md` and `BLOCKERS.md`.


## Entry 020 — 2026-12-28 — completion pass

- **Workflows**: probe branch with `.github/workflows/validate.yml` rejected again (token lacks
  `workflow` scope) → branch deleted. Workflow content updated instead: `validate.yml` gained a SEO
  audit step; `pr-check.yml` gained an infrastructure-split guard and a real PR comment step.
- **Verification**: second pass over partial listings → 148 `verified`, 56 `maintainer_submitted`.
- **Website**: rebuilt the generator around a new design system (hero, ledger tables, rows, filters,
  pagination). Pages: 294 + 404. Added `/recent.html`, `/contribute.html`, `/embed.html`, `/data/`.
- **Search/filter**: server form works without JS; client filter loads `catalog.json` once, 24 per
  page, "show more", empty and loading states.
- **OG image**: `scripts/make_og.py` → 1200×630 PNG, wired into og/twitter tags.
- **SEO**: `scripts/seo_audit.py` → 294 pages, 0 findings. Fixed duplicate descriptions on paginated
  tools pages and long titles by trimming the brand suffix. `scripts/indexnow.py` (dry-run default).
- **MCP**: intent-aware natural-language search (free / open source / self-hosted / no signup / mcp
  phrases become filters and are removed from the text terms), stemming, stop-word list, exact
  category-name boost, fallback when a filter yields no text match. Fixed a real bug where the loop
  variable `flag` overwrote the parameter. 14/14 tools smoke-tested.
- **MCP publishing prep**: `pyproject.toml`, `glama.json`, `registry.md` (official registry in
  preview; needs a PyPI package or public remote).
- **Testing**: added `tests/test_security.py` (22) and `tests/test_lifecycle.py` (10, isolated
  `ADT_ROOT`) → 102 tests. Fixed two real bugs the lifecycle test found: `can it be self-hosted?`
  was never mapped (answer silently dropped) and checkbox platform values were rejected.
- **QA**: axe-core 4.14.1 → 0 violations / 34 renders (heading-order fixed); 0 overflow / 84 combos;
  CLS 0.0004; Chromium + Firefox pass, WebKit not installed (B-14).
- **Performance**: benchmark 1k/10k/50k; fixed O(n²) name-overlap check (validation at 10k: 63 s →
  13 s) and per-entry validator construction. Table in `docs/PERFORMANCE.md`.
- **Security**: pip-audit clean; secret tree scan; git history scan (one third-party key ID,
  redacted); CSP meta added; CSV/SSRF/injection tests.
- **Growth tooling**: `scripts/changelog.py`, `scripts/contributors.py`, `scripts/weekly_digest.py`,
  `scripts/make_og.py`, `scripts/seo_audit.py`, embed widget `website/assets/widget.js`.
- **GitHub**: branch protection attempted → 403 (private repo on free plan, B-13); topics and
  description confirmed; re-measured visibility (0 views/clones, same search positions).
- **Next**: owner approval gate. Remaining external steps are in `LAUNCH_CHECKLIST.md` §A2–C.


## Entry 021 — 2026-12-28 — remediation of the independent audit

- **Workflows**: rewrote `submission.yml` (event-JSON parsing in `issue_to_entry.py --event`, parse
  job `contents: read`, publish job `contents: write`, all checkouts `persist-credentials: false`);
  rewrote `pr-check.yml` (`git diff -z` → `scripts/pr_check.py` allowlist); added
  `scripts/submission_comment.py`. Probe push of `.github/workflows/validate.yml` still rejected
  (no `workflow` scope) → 0 runs, unchanged.
- **Export gate**: `validate_catalog()` extracted; `gate()` + deterministic stamp
  `exports/.validated.json`; atomic writes; `search-index.json` (115 KB vs 350 KB catalog);
  MCP refuses unvalidated/tampered exports (exit 3).
- **Verification pass 3**: `scripts/verify_pass3.py`; structural inference excluded; 113 verified,
  91 maintainer_submitted, 138 unconfirmed claims; 4 audited listings fixed via quotes.
- **MCP**: strict arg validation, explicit errors, no exception text; tested with official MCP SDK
  2.4.1 client (initialize/list/ping/call/close).
- **UI**: `<details>` mobile menu works without JS; mobile theme toggle; 44 px targets; corrected
  no-JS copy; compact JSON-LD; 3 related tools.
- **Perf**: fixed `build_site` llms dependency; full 1k/10k/50k pipeline all exit 0; 50k 188 s,
  site 907.6 MB, RSS 1.88 GB.
- **Tests**: 128 (26 new: remediation 19, mcp 5, catalogue 2); coverage 81% with subprocess tracing.
- **QA**: axe 0/34, SEO 0 findings, HTML 0 problems, 0 document overflow (143 combos), 0 undersized
  touch targets, Chromium + Firefox pass, WebKit still blocked by host libs.
- **Docs**: FINAL_REPORT, TEST_REPORT, IMPLEMENTATION_STATUS, BLOCKERS, LAUNCH_CHECKLIST, DECISIONS,
  VERIFICATION, METHODOLOGY, ACCESSIBILITY, PERFORMANCE, SECURITY_AUDIT, this ledger.
- **Next**: owner approval gate. Owner actions: `workflow` scope (B-12), visibility (B-1), then
  branch protection (B-13), 50k hosting decision (B-16).


## Entry 022 — 2026-12-28 — public launch

- Safety: clean tree at `bd5aec9`; tree secret scan 0; history scan 0 tokens (2 `AKIA` = public
  third-party access key ID, no secret key); licences verified; 41 security/remediation tests pass.
- Workflow scope probe rejected again → 6 workflows remain staged; 0 installed; 0 runs.
- Repository set public via API; branch protection created immediately (PR + 1 code-owner review,
  linear history, no force-push/deletion, conversation resolution; no required checks yet; admins not
  enforced).
- Pages: `website/` split to `gh-pages` (subtree split, commit 8298dbf), Pages source gh-pages `/`,
  status `built`, HTTPS enforced. Live URL https://zer-0ne.github.io/awesome-digital-tools/ verified
  with curl (200s) and Playwright (search, pagination, dark, mobile, 0 errors, 0 third-party).
- Added `scripts/deploy_pages.py` (build from clean main → push gh-pages) as interim deployment.
- Updated FINAL_REPORT, BLOCKERS, LAUNCH_CHECKLIST, DECISIONS, this ledger.


## Entry 023 — 2026-12-28 — automation, discovery & organic growth

- Automation: token still `repo` scope → workflows cannot be installed (0 installed; only Pages run
  52285287172, success). Documented exact owner action (B-12).
- Branch protection: `enforce_admins: true`, PR required, 0 approvals (solo maintainer), linear
  history, no force-push/delete, conversation resolution; CODEOWNERS +ci /tests; API read-back.
- Repo settings: homepage, 21 topics, `sha_pinning_required: true`.
- Live discoverability: 294/294 sitemap URLs 200; robots/canonical/OG/JSON-LD validated; exports +
  assets byte-equal to local; 404 works (`evidence/live_discoverability.json`).
- Catalog: pass-3 re-check of all 91 unconfirmed listings (78 s) → 0 upgrades; 113/91/138 unchanged.
- MCP prep: `server.json` validates against 2025-12-11 (desc 73 chars, websiteUrl); `mcp-name` line
  added; `mcp-server/registry.md` rewritten with current PyPI/registry/Glama requirements.
- Distribution: `research/DISTRIBUTION_REGISTER.md` (20 channels) + 4 new drafts in docs/community/.
- Contributors: issues #2–#5 opened (licences, unconfirmed claims, WebKit, docs links).
- Measurement: `scripts/growth_report.py`; `analytics/report_2026-12-28.{md,json}`; BASELINE +
  analytics README updated. 90-day plan `analytics/GROWTH_90_DAY.md`.
- Docs: FINAL_REPORT, BLOCKERS, LAUNCH_CHECKLIST, DECISIONS, this ledger, `docs/SEARCH_ENGINE_VERIFICATION.md`.
- Tests: 128 pass; validation 0 errors; no site files changed.
