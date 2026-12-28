# Launch checklist

**STATUS 2026-12-28:** repository is PUBLIC, website is LIVE at
https://zer-0ne.github.io/awesome-digital-tools/ (Pages source: `gh-pages` branch, enforced HTTPS).
MCP publication, registry submissions and promotion are still **not authorized** and have not happened.

**Nothing in the public sections may be done without explicit owner approval.** State: repository
private, Pages disabled, no packages published, no promotional posts.

## A. Done (private)

- [x] Repository private; description + 20 topics; 18 labels
- [x] 204 listings: 113 `verified`, 91 `maintainer_submitted`, 1 candidate held back, 5 `unmaintained`
- [x] Verification pass 3: structural inference excluded, 138 unconfirmed claims listed per listing
- [x] Fail-closed validation gate in export/generate/build; atomic exports; validation stamp; MCP
      refuses unvalidated or tampered exports
- [x] Security: SEC-1..4 fixed (issue-body shell injection, path handling, credentials, export
      bypass) with 19 regression tests; pip-audit clean
- [x] Website: 294 pages + 404; mobile theme toggle; `<details>` nav works without JS; ≥44 px targets;
      corrected no-JS wording; compact `search-index.json`
- [x] QA: axe 0 violations (34 renders), 0 document overflow (143 combos), 0 console errors, CLS 0.0004
- [x] Chromium + Firefox pass; **WebKit not tested** (B-14)
- [x] MCP: 14 tools, strict input validation, official MCP SDK 2.4.1 client pass
- [x] 128 tests; coverage 81% (scripts + MCP) with subprocess tracing
- [x] Benchmarks 1k/10k/50k complete pipeline, all exit 0 (`docs/PERFORMANCE.md`)
- [x] Docs updated: ACCESSIBILITY, PERFORMANCE, SECURITY_AUDIT, VERIFICATION, METHODOLOGY,
      TEST_REPORT, IMPLEMENTATION_STATUS, BLOCKERS, this file

## A2. Blocked on the token / plan (owner action)

- [ ] **B-12**: give the token `workflow` scope, then
      `mkdir -p .github/workflows && cp ci/workflows/*.yml .github/workflows/ && git add .github/workflows && git commit -m "ci: install workflows" && git push`
- [ ] First run of `validate` (expect green); first `pr-check` on a fixture PR; first `submission`
      test issue. Record run URLs.
- [ ] After the repo is public: branch protection (B-13) with required checks `catalogue` and
      `submission check`, code-owner review; enable "require pinned actions" (B-15)

## B. Owner review — the gate

- [ ] Read `FINAL_REPORT.md`, `TEST_REPORT.md`, `BLOCKERS.md`, `DECISIONS.md`
- [ ] Local preview: `python3 -m http.server 8000 --directory website`
- [ ] Decide on visibility, Pages, 50k hosting ceiling (B-16), launch window

## C. Public launch (only after approval)

1. Make the repository public; check README, topics, social preview (`website/assets/og.png`).
2. Install the workflows (A2) and confirm a green `validate` run.
3. Enable Pages (GitHub Actions source), run `pages.yml` manually, confirm
   `https://zer-0ne.github.io/awesome-digital-tools/`.
4. Search Console + Bing Webmaster: add property, set `ADT_GOOGLE_SITE_VERIFICATION` /
   `ADT_BING_SITE_VERIFICATION`, rebuild, submit `sitemap.xml`; optional `INDEXNOW_KEY=… scripts/indexnow.py --send`.
5. MCP: publish `awesome-digital-tools-mcp` to PyPI, fill `packages[]` in `server.json`,
   `mcp-publisher publish`; claim Glama with `mcp-server/glama.json`.
6. Community launch, one per day, following each community's current rules (`docs/community/`):
   HN Show, Product Hunt, r/selfhosted megathread, r/opensource, Dev.to, Indie Hackers, awesome-list PRs.
7. Post-launch weekly: `scripts/measure_visibility.py`, `scripts/weekly_digest.py`,
   `scripts/check_links.py`, process submissions, run `changelog.py` + `contributors.py` after merges,
   sample AI prompts manually.

## D. Never

No purchased stars/followers, sockpuppets, automated voting, mass unsolicited messages, forced
backlinks, fabricated reviews or statistics.


## E. Executed at launch (2026-12-28)

- [x] Pre-publication safety: clean tree, no secrets in tree, history reviewed (third-party key ID only), licences verified, 41 security/remediation tests pass
- [x] Repository made public; description and 20 topics in place
- [x] Branch protection on `main`: pull requests required (1 review, code owner review), conversation resolution, linear history, no force-push, no deletion; `enforce_admins:false` (single admin)
- [x] Site published from `gh-pages` branch, HTTPS enforced, build status `built`
- [x] Live verification: home/tools/tool/catalog/sitemap/robots/llms/css/og all 200; search, pagination, dark mode, mobile menu & toggle, 0 console errors, 0 third-party requests; unknown URL → 404
- [x] Canonical/OG/sitemap URLs use the deployed origin and subpath

## F. Still open after launch

- [ ] **B-12** install workflows with a `workflow`-scoped token (see `BLOCKERS.md`); then switch Pages to "GitHub Actions" and add required checks `catalogue` + `submission check` (B-17)
- [ ] **B-2** add the site to Google Search Console and Bing Webmaster Tools, verify, submit `sitemap.xml` (and optionally `INDEXNOW_KEY=… python3 scripts/indexnow.py --send`)
- [ ] **B-15** enable "require pinned actions" in repo settings
- [ ] MCP package/registry (B-3/B-4) — only with explicit approval
- [ ] Until B-12 is resolved, deploy updates with `python3 scripts/deploy_pages.py` (builds from clean `main`, pushes `website/` to `gh-pages`); after that, `pages.yml` handles it on merge


## G. Automation & growth pass (2026-12-28)

- [x] Branch protection revised: PR required, `enforce_admins: true`, 0 required approvals (solo maintainer), conversation resolution, linear history, no force-push/deletion; CODEOWNERS extended to `ci/` and `tests/`
- [x] Repo settings: homepage = live site, 21 topics, `sha_pinning_required: true`
- [x] Live discoverability verified (sitemap 294/294 200, robots, canonical/OG, JSON-LD, exports/assets hash-equal to local, 404 behaviour)
- [x] Incremental verification re-check of all 91 `maintainer_submitted` listings (0 upgrades, counts unchanged: 113 / 91 / 138)
- [x] `server.json` validated against schema `2025-12-11`; registry/PyPI/Glama/Smithery/PulseMCP publication steps documented (`mcp-server/registry.md`)
- [x] Distribution register (20 channels) + 4 new submission drafts
- [x] Contributor tasks opened: issues #2 (licences), #3 (privacy/no-signup claims), #4 (WebKit), #5 (documentation links)
- [x] Growth measurement: `scripts/growth_report.py` + `analytics/report_2026-12-28.md`; 90-day plan `analytics/GROWTH_90_DAY.md`
- [ ] **B-12**: install workflows with a `workflow`-scoped token → first CI runs → Pages to "GitHub Actions" → required checks (B-17)
- [ ] **B-2**: GSC + Bing verification and sitemap submission (`docs/SEARCH_ENGINE_VERIFICATION.md`)
- [ ] Remaining external actions — see approval list in `FINAL_REPORT.md` §"Approval request"
