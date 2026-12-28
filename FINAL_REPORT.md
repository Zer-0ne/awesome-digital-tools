# Final report — Awesome Digital Tools (PUBLIC LAUNCHED)

**Report date:** 2026-12-28 · **State:** repository **PUBLIC**, GitHub Pages **deployed**, MCP package
not published, no registries submitted, no promotional messages sent.

| | |
|---|---|
| Repository | https://github.com/Zer-0ne/awesome-digital-tools (**public**) |
| Website | https://zer-0ne.github.io/awesome-digital-tools/ (**live**, HTTP 200) |
| Pages source | `gh-pages` branch (root), `https_enforced: true`, build_type legacy |
| Default branch | `main` (protected) |
| Local preview | `python3 -m http.server 8000 --directory website` |
| Licence | code MIT · data CC0-1.0 · cost **$0/month** |

## Automation, discovery & organic-growth pass (2026-12-28, post-launch)

| Area | Status | Evidence |
|---|---|---|
| Workflow install / Actions | **BLOCKED** | token still `repo` scope only (probe push of `.github/workflows/validate.yml` rejected again). 0 of 6 workflows installed. Only Actions run so far is GitHub's own Pages build: <https://github.com/Zer-0ne/awesome-digital-tools/actions/runs/52285287172> (success). Owner action in `BLOCKERS.md` B-12 |
| Pages deployment | **PASS (interim path)** | served from `gh-pages` branch (`https_enforced: true`); automatic deploys after main merges stay blocked by B-12; interim: `python3 scripts/deploy_pages.py` (builds from clean `main`, force-pushes `website/` to `gh-pages`) |
| Branch protection | **PASS (revised)** | API: PR required; `enforce_admins: true` (no direct pushes by anyone, including owner); 0 required approvals (single maintainer; raise to 1 + code-owner review when a second maintainer exists); conversation resolution; linear history; force-push & deletion blocked. Required status checks **not set** (no check runs exist without workflows — B-17). CODEOWNERS now covers `.github/`, `ci/`, `tests/`, `scripts/`, `schema/`, `mcp-server/` |
| Repo settings | **PASS** | homepage set to the live site; 21 topics (added `awesome-digital-tools`); `sha_pinning_required: true` now enforced at repo level |
| Live discoverability | **PASS** | `evidence/live_discoverability.json`: sitemap 294 URLs, 294/294 HTTP 200; robots 200 + Sitemap; canonical/OG use deployed origin+subpath on all sampled pages; JSON-LD valid (1–3 blocks/page); `catalog.json|jsonl|csv`, `search-index.json`, `llms.txt`, `llms-full.txt`, `feed.xml`, `404.html`, CSS/JS/OG/badge 200 and **byte-identical to local outputs**; unknown URL → 404; no noindex tags |
| Search Console / Bing | **BLOCKED (owner account)** | `docs/SEARCH_ENGINE_VERIFICATION.md` (URL-prefix + meta-tag method; env vars `ADT_GOOGLE_SITE_VERIFICATION` / `ADT_BING_SITE_VERIFICATION` already supported; no deprecated ping endpoint; IndexNow key-file flow documented) |
| Catalog verification (incremental) | **PASS (honest, no upgrades)** | `verify_pass3.py --only-unconfirmed` re-checked all 91 `maintainer_submitted` listings in 78 s with fresh official fetches: **0** could be upgraded; **113 verified / 91 maintainer_submitted / 138 unconfirmed claims** unchanged. No structural inference or HTTP-200 used |
| SEO / AEO / GEO | **PASS (targeted)** | repo homepage+topics; `server.json` now validates against schema `2025-12-11` (description cut to 73 chars, `websiteUrl` added); `mcp-name` ownership line added to `mcp-server/README.md`; machine-readable docs unchanged (site + `llms.txt` + `AGENTS.md`) |
| MCP publication readiness | **PASS (prepared, not published)** | `mcp-server/registry.md` rewritten from current official docs: PyPI ownership rule, exact `packages[]` block, `mcp-publisher login github / validate / publish`, Glama claim, Smithery/PulseMCP/awesome-mcp-servers list. Packages/registries remain **not published** (unauthorized) |
| Distribution | **PASS (prepared, not sent)** | `research/DISTRIBUTION_REGISTER.md` — 20 platforms with URL, submission URL, eligibility/rules, cost, fit, benefit, status, draft; 4 new drafts (HF dataset card, awesome-mcp-servers PR, Product Hunt, Indie Hackers) alongside the 5 existing. Priority order + universal anti-spam rules |
| Contributor growth | **PASS** | 4 genuine `good first issue`/`help wanted` tasks opened: #2 licence gaps (33), #3 unconfirmed privacy+no-signup claims (88 claims / 74 listings), #4 WebKit test, #5 documentation links (204 null). Submission flow, templates, feeds, widget, changelog verified by the 128-test suite |
| Measurement | **PASS** | new `scripts/growth_report.py` (weekly/monthly, measured-only, `null` + reason where unmeasurable, deltas vs previous). First post-launch report: `analytics/report_2026-12-28.md` — 0 stars/forks/views, 1 contributor, 1 merged PR, 0 submissions, GitHub search positions `awesome digital tools` #50/108, `in:name` #4/8, `digital tools directory` #17/102 |
| 90-day strategy | **PASS** | `analytics/GROWTH_90_DAY.md` — week 1 automation/indexing, weeks 2–4 distribution+contributors, month 2 catalogue/content/backlinks, month 3 community/AI visibility; KPIs, cadence, gates, failure modes; no fabricated forecasts |
| Cleanliness | **PASS** | no screenshots/raw captures/credentials/datasets committed; 128 tests pass; `validate.py` 0 errors; site untouched (no redeploy needed this pass) |
| Cost | **$0/month** | GitHub Free + Pages + local scripts; no paid API, DB or tracking |

## Public launch results (2026-12-28)

| Check | Result | Evidence |
|---|---|---|
| Pre-publication safety | PASS | tree clean at `bd5aec9`; 0 secrets in working tree; history: 0 `ghp_`/`sk-`/PAT hits, 2 `AKIA` hits = a public third-party **access key ID** in an expired presigned S3 link (no secret key; redacted at HEAD); security + remediation suites 41 tests OK |
| Licences | PASS | `LICENSE` MIT, `DATA_LICENSE` CC0-1.0 |
| Deploy/publish controls | PASS | no package published, no registry submission, no promotion; `pages.yml` stays manual-only |
| Workflow scope | **BLOCKED** | token is `repo` scope only; push of `.github/workflows/validate.yml` rejected again → 0 workflows installed, 0 Actions runs, no run URLs |
| Repository public | PASS | API `private:false`, `visibility:public` |
| Branch protection `main` | PASS (partial scope) | API: required PR reviews = 1 (code owner review required), conversation resolution, linear history, force-push and deletion disallowed. **Required status checks not set** — no workflow runs exist yet (B-12); `enforce_admins:false` because the repository has a single admin |
| Pages deployment | PASS | `gh-pages` branch at `website/` content; `/pages` status `built`; home, `/tools/`, `/tools/bruno.html`, `/catalog.json`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/assets/style.css`, `/search-index.json`, `/assets/og.png` all 200; unknown URL returns 404 |
| Live rendering | PASS | Playwright on the live URL: title + H1 correct, search `?q=pdf` → 10 tools, pagination → `page-2.html` with 72 rows, tool page facts 15, dark theme (`rgb(15, 20, 19)`), mobile 390 px no overflow, mobile menu opens/closes, mobile search 10 tools, **0 third-party requests, 0 console errors** |
| Canonical / OG origin | PASS | canonical + `og:url` = `https://zer-0ne.github.io/awesome-digital-tools/...`; sitemap/robots use the deployed origin and subpath |
| Search engines | PREPARED, not verified | sitemap live and valid, robots allows 6 named AI crawlers + `*`; Search Console/Bing verification not possible (no account access) — instructions in `LAUNCH_CHECKLIST.md` |
| Tests / coverage | PASS | 128 tests, 81% coverage (unchanged from pre-launch; no code logic changed except the deploy helper) |
| WebKit | **NOT TESTED** | Playwright WebKit still cannot launch (missing host libs, needs root) |

### Automation consequence of the workflow blocker

Because `.github/workflows/**` cannot be written with the current token, GitHub Pages is served
from the `gh-pages` branch (branch source, `https_enforced: true`). Publishing an update is either
the `pages.yml` workflow (once a token with `workflow` scope installs it — then switch Pages to
"GitHub Actions") or `python3 scripts/deploy_pages.py`, which builds from a clean `main` and pushes
`website/` to `gh-pages`. Owner-side unblock:

```bash
gh auth refresh -s workflow          # or create a fine-grained PAT with "Workflows: write"
mkdir -p .github/workflows && cp ci/workflows/*.yml .github/workflows/
git add .github/workflows && git commit -m "ci: install workflows" && git push
```

---

# Pre-launch remediation record (baseline `a724006` → launch)



| | |
|---|---|
| Repository | https://github.com/Zer-0ne/awesome-digital-tools |
| Visibility | **PRIVATE** (`private: true`, `has_pages: false`) |
| Default branch | `main` |
| Local preview | `python3 -m http.server 8000 --directory website` → http://localhost:8000/ |
| Licence | code MIT · data CC0-1.0 |

## 1. What changed since the independent audit

| Audit finding | Resolution | Regression evidence |
|---|---|---|
| SEC-1 HIGH: issue body interpolated into shell (`submission.yml:59-60`) | `--event` mode reads `GITHUB_EVENT_PATH` in Python; no `${{ }}` in any `run:`; `parse` job is `contents: read`, `publish` job alone has `contents: write` | `tests/test_remediation.py::TestWorkflowHardening` (scans every run block), `TestIssueEventParsing` |
| SEC-2: unquoted changed-file list in `pr-check.yml` | `git diff -z` + `scripts/pr_check.py` allowlist (only `data/tools|evidence/<id>.json`), traversal/odd names rejected as data, mixed infra PR rejected | `TestPrCheckPaths` (includes `x;touch pwned;.json`, `$(touch pwned).json`, `../`) |
| SEC-3: persisted checkout credentials / write on issue trigger | `persist-credentials: false` on every checkout in all six workflows; `permissions: {}` top-level, per-job grants; `gh auth setup-git` only in the publish step | `test_every_checkout_drops_persisted_credentials`, `test_submission_workflow_separates_privileges` |
| SEC-4: export bypass (invalid data reached exports/MCP) | validation gate on `export.py`, `generate.py`, `build_site.py`; atomic writes; validation stamp (`exports/.validated.json`); MCP refuses unvalidated/tampered exports; compact `search-index.json` goes through the same export | `TestExportGate`, `TestMcpRefusesUnvalidatedExport` |
| Verification: structural inference counted as verified | pass 3 (`scripts/verify_pass3.py`): 102 structural claims no longer count; 113 `verified`, 91 `maintainer_submitted`, 138 unconfirmed claims listed per listing; the 4 named listings now carry quote evidence for open-source | live tests in `test_catalogue.py` / `test_remediation.py` |
| No mobile theme toggle | mobile panel has its own toggle (`js-theme-toggle`) | 390 px probe: visible, switches theme |
| Mobile nav required JS | `<details>`/`<summary>` menu; Escape + outside-click as enhancement | JS-disabled probe: menu opens |
| Touch targets < 24 px | `.more`, category links, panel links, mobile nav rows 44 px; `.btn` 44 px; pagination 40 px | touch probe: 0 undersized |
| Incorrect no-JS claims | docs + page copy corrected: listing and pagination are HTML, **filters need JS** | no-JS probe: `?q=pdf` shows 204 tools |
| MCP input handling (raw `ValueError`, silent invalid flag/category) | strict int/str/enum validation with explicit `invalid_args`, generic errors, no exception text | 5 new MCP tests |
| 50k site build exited 1 (`llms.txt` missing) | `build_site.ensure_llms()` runs `generate.main()` when absent | 50k benchmark now exit 0 |
| Coverage 19% | subprocess tracing (`.coveragerc` + `COVERAGE_PROCESS_START`); **81%** total | `TEST_REPORT.md` |
| No real MCP client | official MCP SDK 2.4.1 client run | `evidence/mcp_sdk_client.json` |
| Docs contradicted behaviour | all reported contradictions fixed; evidence files exist | this report, `TEST_REPORT.md` |

## 2. Acceptance matrix (40 criteria, audited baseline → now)

| # | Criterion | Before | Now | Evidence |
|---|---|---|---|---|
| 1 | Repository exists, correct owner | PASS | PASS | API |
| 2 | Repository private | PASS | PASS | API |
| 3 | README complete | PASS | PASS | generated |
| 4 | Description + topics | PASS | PASS | API, 20 topics |
| 5 | Licensing documented | PASS | PASS | LICENSE / DATA_LICENSE |
| 6 | Real, sourced listings | PASS | PASS | 204 listings, 205 evidence |
| 7 | Unverified separated | PASS | PASS | 1 candidate |
| 8 | Submission workflow on GitHub | BLOCKED | **BLOCKED** | staged, 0 runs (B-12) |
| 9 | JSON Schema validation | PASS | PASS | 0 errors |
| 10 | Duplicate detection | PASS | PASS | tests |
| 11 | Generated catalogues consistent | PASS | PASS | sha256 exports == site copies |
| 12 | Static site builds | PASS | PASS | 294 + 404 |
| 13 | Responsive 320–2560 | PASS | PASS | 143 combos, 0 overflow |
| 14 | Accessible (automated) | PASS | PASS | axe 0 / 34 |
| 15 | Accessibility claims accurate | FAIL | **PASS** | see §1 |
| 16 | Search/filter/pagination | PARTIAL | **PASS** (JS filter; HTML list + pagination; copy says so) | UI audit |
| 17 | Category/collection/comparison pages | PASS | PASS | 63 + 5 + 4 |
| 18 | MCP works locally | PASS | PASS | 21 tests |
| 19 | External MCP client | NOT TESTED | **PASS** | SDK 2.4.1 |
| 20 | MCP input validation | PARTIAL | **PASS** | strict args |
| 21 | Security tests | PASS | PASS | 41 security/remediation tests |
| 22 | Workflow security | FAIL | **PASS** | SEC-1..3 fixed |
| 23 | Automated tests | PASS | PASS | 128 |
| 24 | Actions installed/executed | BLOCKED | **BLOCKED** | B-12 |
| 25 | Branch protection | BLOCKED | **BLOCKED** | B-13 |
| 26 | Public deployment disabled | PASS | PASS | `has_pages:false` |
| 27 | No secrets | PASS | PASS (tree) / NOTE history | scans |
| 28 | No external promotion | PASS | PASS | — |
| 29 | SEO technical | PASS | PASS | 0 findings |
| 30 | SEO content depth | PARTIAL | PARTIAL | 204 no docs link, 33 no licence |
| 31 | llms/AGENTS/datasets | PASS | PASS | synced |
| 32 | Search Console / IndexNow | BLOCKED | **BLOCKED** | prepared only |
| 33 | Benchmarks 1k/10k/50k | PASS | PASS | complete pipeline |
| 34 | 50k vs Pages limit | FAIL risk | PARTIAL | 907.6 MB, ~1 GB limit |
| 35 | Chromium + Firefox | PASS | PASS | re-run |
| 36 | WebKit | NOT TESTED | **NOT TESTED** | B-14 |
| 37 | Coverage | PASS 19% | PASS **81%** | `coverage` |
| 38 | Docs accurate | PARTIAL | **PASS** | corrected |
| 39 | Registry metadata | PASS (prepared) | PASS (prepared) | `server.json` |
| 40 | Launch checklist | PASS | PASS | `LAUNCH_CHECKLIST.md` |

Totals: before PASS 27 / PARTIAL 4 / FAIL 3 / BLOCKED 4 / NT 2 → **now PASS 33 · PARTIAL 2 · FAIL 0 · BLOCKED 4 · NOT TESTED 1**.

## 3. Catalogue after verification pass 3

| Metric | Value |
|---|---:|
| Published listings | 204 |
| `verified` (quote / metadata / pass1 text only) | **113** |
| `maintainer_submitted` | **91** |
| Unconfirmed claims | **138**: privacy.local_processing 58, no_signup 30, offline_support 15, integrations.api 14, integrations.cli 13, self_hosted 3, pricing.free 2, pricing.freemium 2, pricing.open_source 1 |
| Held-back candidates / unmaintained | 1 / 5 |
| Owner-affiliated | 4 (3 verified, 1 maintainer_submitted; `maintainer_affiliation: true`) |
| `license: null` / `documentation: null` / `pricing.price: null` | 33 / 204 / 204 |
| Structural claims excluded this pass | 102 |

`verified` means every non-null claim is backed by official text, repository metadata or the
first-pass quote check; a quote is documentation evidence, not hands-on testing.

## 4. Tests, coverage, browsers

- **128 tests pass** (1 skipped outside `.venv`: PyYAML test). New: 26 (19 remediation + 5 MCP + 2 catalogue).
- **Coverage 81%** (scripts + mcp-server, subprocess tracing on): export 99, build_site 92, mcp 89,
  validate 89, generate 88, issue_to_entry 88, pr_check 88, adt 82, net 73.
- **Chromium PASS · Firefox PASS · WebKit NOT TESTED** (Playwright: host deps missing, needs root).
- axe-core 4.14.1: 0 violations / 34 renders. 0 document overflow (143 combos). 0 touch targets < 24 px.
  CLS 0.0004. 0 console errors.
- **MCP + official SDK 2.4.1**: initialize (protocol 2025-06-18), tools/list (14), ping, search,
  get_tool, compare_tools, invalid limit → `invalid_args`, invalid flag → `invalid_args`, unknown id
  → `not_found`, clean close.
- **Lifecycle e2e** (local, isolated `ADT_ROOT`): submit → invalid rejected → validate → duplicate
  fails → exports → markdown/llms → site/feed/sitemap → MCP → changelog. No GitHub-hosted run exists.

## 5. Benchmarks (complete pipeline, all exit 0)

| Tools | validate | export | generate | build site | pages | site | exports | MCP median | site RSS |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 1.45 s | 0.38 s | 0.31 s | 0.70 s | 1,119 | 18.8 MB | 3.6 MB | 3.9 ms | 69.8 MB |
| 10,000 | 13.82 s | 2.75 s | 1.98 s | 5.94 s | 10,244 | 178.7 MB | 35.7 MB | 34.4 ms | 399.5 MB |
| 50,000 | 68.88 s | 54.56 s | 10.00 s | 54.49 s | 50,800 | 907.6 MB | 178.8 MB | 180.6 ms | 1,879.7 MB |

50k complete pipeline ≈ 188 s. The 500 MB site target is **not** met (907.6 MB) without dropping
per-tool pages; GitHub Pages' ~1 GB cap makes ~50k the practical ceiling. Details and scaling options:
`docs/PERFORMANCE.md`.

## 6. MCP, security, SEO

- MCP: 14 read-only tools, strict input validation, deterministic order, no write tools, refuses
  unvalidated exports. Registry metadata prepared (`server.json`, `glama.json`, `pyproject.toml`),
  nothing published.
- Security: `docs/SECURITY_AUDIT.md` (incl. remediation table). `pip-audit` clean; tree secret scan 0;
  history scan: 0 tokens, one public third-party AWS key *ID* (commit `e086d86`, redacted at HEAD; it
  is an access key ID only, no secret key).
- SEO/AEO/GEO: `docs/SEO_AUDIT.md` — 294 indexable pages, 0 duplicate/missing titles or descriptions,
  canonicals correct, 0 broken links, 0 orphan pages, JSON-LD valid and matching visible content,
  robots.txt allows 6 named AI crawlers, sitemap = indexable set, `llms.txt`/`llms-full.txt` synced.
  Visibility is **not measured** (nothing deployed): 0 views/clones, 0 stars.

## 7. Remaining blockers and owner-only actions

B-1 approval (visibility, Pages), B-12 `workflow` scope (workflows staged, 0 runs), B-13 branch
protection (403 private free plan), B-2/3/4 Search Console & registry (need public URL), B-14 WebKit
deps, B-15 repo Actions hardening setting (owner UI), B-16 50k hosting decision.
Full table: `BLOCKERS.md`.

## 8. Launch request

Everything executable without a public launch is done, tested and committed. The next step is public:

1. make `Zer-0ne/awesome-digital-tools` public,
2. install the workflows (needs `workflow` scope) and enable Pages,
3. publish the MCP package / list it in the registry after review.

**No visibility change, deploy, publish or post will happen until you approve.**

## Approval request — external publication & distribution (nothing sent)

One combined decision is needed; each item is reversible/independent and fully drafted:

1. **PyPI package** `awesome-digital-tools-mcp` → then **Official MCP Registry** publish
   (`mcp-server/registry.md`; needs a PyPI token you hold).
2. **MCP directories**: claim **Glama** listing, submit **Smithery** + **PulseMCP**, PR to
   **punkpeye/awesome-mcp-servers** (draft in `docs/community/awesome-mcp-servers-pr.md`).
3. **Hugging Face dataset** of the CC0 exports (`docs/community/huggingface-dataset-card.md`).
4. **Technical article** on Dev.to (and Hashnode cross-post) from `docs/community/devto-post.md`.
5. **Reddit**: r/selfhosted New Project Megathread + r/coolgithubprojects (rules re-read on the day).
6. **Indie Hackers** story post; **Product Hunt** (low priority); **3–5 newsletter pitches**.
7. **Search engines / IndexNow**: GSC + Bing verification (needs your account login), then submit
   sitemap; IndexNow send after the key file is deployed.
8. **Workflow scope (not external, just permissions)**: `gh auth refresh -s workflow` so the six
   hardened workflows can be installed (B-12) — unlocks CI runs, required checks, automatic Pages
   deploys.

Not requested and not proposed: paid ads, purchased stars/followers, vote solicitation, automated
PRs/spam, tracking scripts, paid databases.
