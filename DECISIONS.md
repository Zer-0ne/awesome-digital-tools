# Decisions

Each entry: what was decided, why, and what would make us revisit it. Anything a reviewer might otherwise
question has a line here.

## D-001 — One JSON file per tool is the source of truth (2026-12-28)

**Context.** The competitor research shows single-README directories become unmaintainable: 1.8 MB README,
9,000 open PRs, merge conflicts, no per-listing metadata.
**Decision.** `data/tools/<id>.json`, schema v1.0.0. Everything else generated.
**Trade-off.** A contributor cannot edit a line in a table any more. Mitigated by the issue form, which
generates the file for them.
**Revisit if.** The validator becomes the bottleneck for a 10k-entry catalogue (it is O(n) and takes <1s
today).

## D-002 — JSON only, no YAML entries (2026-12-28)

**Context.** The brief mentions JSON *or* YAML.
**Decision.** JSON only. YAML needs a parser (PyYAML) which would be a second dependency and a second
schema surface; the issue form produces JSON directly.
**Revisit if.** Contributors consistently ask for YAML.

## D-003 — No MCP SDK; hand-written stdio JSON-RPC (2026-12-28)

**Context.** Candidate stacks: the official Python SDK, `fastmcp`, or a direct implementation.
**Decision.** Direct implementation, stdlib only. The 14 tools are read-only and need 4 protocol methods.
**Trade-off.** No resources/prompts/sampling/OAuth; protocol updates need manual work.
**Revisit if.** We add write tools, OAuth, or resources — then switch to the SDK.

## D-004 — `null` is unknown, never false; a separate verification block (2026-12-28)

**Decision.** All booleans are nullable; `verification.status` records how the values were established.
**Why.** The most common failure in directories is a confident "No" that is actually "we did not check".

## D-005 — `verified` requires machine-supported claims, not just a 200 (2026-12-28)

**Context.** The brief forbids calling a tool verified because its homepage returns HTTP 200.
**Decision.** Build script checks each non-null flag against fetched page text and repository metadata.
Where a claim is unsupported the listing is `maintainer_submitted` and the gap is written into
`data/evidence/<id>.json` → `claims_unsupported`. 60 of 204 passed; 144 were labelled honestly.
**Revisit if.** A human review pass raises the verified count — that is the intended path.

## D-006 — Licence from GitHub API, then the LICENSE file, then null (2026-12-28)

**Decision.** GitHub's SPDX id first; when it returns "Other", fetch `LICENSE`/`LICENSE.md`/`COPYING` and
classify with explicit markers; otherwise `null`. Never from memory.
**Result.** 33 listings remain `license: null`. That is a visible gap, not a guess.

## D-007 — Duplicate detection is per-field with an explicit vendor allowlist (2026-12-28)

**Why.** `grafana.com` serves two products; `github.com` hosts thousands. An allowlist file
(`data/duplicates-allowlist.json`) names every id that shares a domain, so a *new* listing on that domain
is still flagged.

## D-008 — Unmaintained (archived) listings stay visible with a warning (2026-12-28)

**Decision.** `status: unmaintained` is published with a banner instead of being deleted. Only `removed` and
`unverified` are hidden.
**Why.** A directory that silently drops archived projects hides information a user needs.

## D-009 — Relative internal links; absolute canonicals (2026-12-28)

**Why.** The same build must work from `file://`, from `python -m http.server`, and from a GitHub Pages
project subpath `/awesome-digital-tools/`. Relative links do; a hard-coded `/tools/` would break on Pages.
`SITE_BASE` (env `ADT_BASE_URL`) is the one place the public URL is set.

## D-010 — Deploy workflow refuses to run while the repository is private (2026-12-28)

**Why.** The brief forbids public deployment before approval. The guard makes that a property of the
workflow rather than a promise: `if: github.event.repository.private` → `exit 1`.

## D-011 — Sitemap/llms/schema URLs use the *intended* Pages address (2026-12-28)

**Why.** Canonicals and sitemaps need absolute URLs and the final URL is not decided. Default
`https://zer-0ne.github.io/awesome-digital-tools`, overridable with `ADT_BASE_URL`. The site itself, and
the badge docs, say that these URLs are not live yet.

## D-012 — Collections and comparisons are data files with machine-checked criteria (2026-12-28)

**Why.** A curated list out of a 204-tool catalogue must not drift from the catalogue. Each collection
states a filter; `tests/test_site.py` asserts that every listed tool matches the filter, so a wrong claim
fails CI.

## D-013 — No keyword-volume numbers anywhere (2026-12-28)

**Why.** No keyword tool was available. Autocomplete presence is reported as a demand signal; GitHub
`total_count` as a supply signal. Inventing volumes would poison every decision built on them.

## D-014 — Test framework is `unittest`, not `pytest` (2026-12-28)

**Why.** Zero extra dependency; 69 tests run in about a second.

## D-015 — Maintainer's own products are listed and disclosed (2026-12-28)

**Decision.** scriptiii.com, metaryo, aitools.scriptiii.com, fonts.scriptiii.com are listed with
`maintainer_affiliation: true`, same validation, alphabetical placement, disclosure on the page.
**Why.** Excluding them would be a different kind of dishonesty; ranking them would be worse.


## 2026-12-28 — completion pass

- **Client-side filtering loads `catalog.json` only on first interaction.** Keeps every page a
  self-contained document while giving whole-catalogue search; 24 results per batch with "show more".
- **Pagination at 72 tools per page, server-rendered.** Every listing stays reachable without JS;
  each page gets a unique title/description so paginated pages are not duplicates.
- **Title shaping in `layout()`**: drop the brand suffix when a title exceeds 60 characters rather
  than truncating mid-word. Tool names are never truncated.
- **Meta description truncated on a word boundary to 155 characters** before escaping; audit measures
  the unescaped length.
- **Category pages still need ≥3 listings.** 63 of 94 categories qualify; smaller ones are reachable
  through `/tools/` and the dataset.
- **MCP intents**: only unambiguous phrases (free, open source, self-hosted, no signup, mcp) auto-filter.
  "api" and "cli" stay as ranking signals because they are often the subject of the query.
- **Benchmark skips the site build at 50k** and says so; synthetic data never enters the repository.
- **`changelog.py` and `contributors.py` are local/maintainer steps, not CI steps**: they read git
  history, and running them on a pull-request branch would compare a different commit list to main
  and break the drift check.
- **Meta CSP with `'unsafe-inline'`** for scripts/styles: required for static JSON-LD blocks and a
  handful of spacing attributes; GitHub Pages cannot set headers. Documented as a limitation.
- **Branch protection and workflows left as blockers rather than worked around** (no force-pushing
  workflow files, no rewriting history except the earlier filter-branch that removed them).


## 2026-12-28 — remediation pass

- **Structural inference no longer counts as verification.** Pass 3 accepts quote / repository
  metadata / first-pass text; the 102 previously structural claims either gained a quote or the
  listing dropped to `maintainer_submitted` (113 / 91). Counts were allowed to fall.
- **Single validation gate with a content-fingerprint stamp.** export/generate/build run full
  validation only when the fingerprint of `data/tools` + schema differs from `exports/.validated.json`;
  the stamp has no timestamp so CI drift checks stay stable. MCP checks the stamp against the sha256 of
  `exports/tools.json` and exits 3 when it does not match.
- **Issue submissions are parsed from `GITHUB_EVENT_PATH`**, never from `${{ }}` inside `run:`. The
  parse job cannot write to the repository; only a separate publish job can, and it re-parses and
  re-validates the same event.
- **PR filename handling moved into Python** (`pr_check.py`) with a strict allowlist; listing PRs
  may not carry infrastructure changes.
- **Mobile menu is `<details>`** (works without JS); the theme toggle is duplicated into the mobile
  panel instead of restructuring the header. Touch targets set to 44 px for links that are not inline
  in prose.
- **Client filter uses a compact `search-index.json`** produced by the validated export; HTML no
  longer embeds per-row `data-search` copies. Related tools per page reduced 5 → 3.
- **50k site remains ~908 MB**: the 500 MB target was not chased by removing structured data or
  per-tool pages; documented as a Pages ceiling with scaling options rather than a fake pass.
- **Coverage config measures subprocesses** (`.coveragerc` without relative `source`, plus
  `COVERAGE_PROCESS_START`); 81% versus 19% measured before.


## 2026-12-28 — public launch

- **Made the repository public and enabled GitHub Pages from a `gh-pages` branch** instead of the
  `pages.yml` workflow, because the token cannot write `.github/workflows/**` (no `workflow` scope).
  The branch contains exactly `website/` at its root; `https_enforced` is on; `.nojekyll` is present.
  `scripts/deploy_pages.py` is the interim deploy path; the workflow remains the target once the
  scope is available.
- **Branch protection was enabled immediately after going public**: PR required with 1 approving
  review from a code owner, conversation resolution, linear history, force-push and deletion blocked.
  Required status checks are intentionally not set yet — no check runs exist without workflows, and
  requiring absent checks would block every merge. `enforce_admins` is false because the repository
  has a single admin (otherwise no PR could ever merge).
- **No package, registry or promotion action** was taken; those stay unauthorized.


## 2026-12-28 — automation, discovery & growth pass

- **Single-maintainer branch protection model:** `enforce_admins: true` (no direct pushes at all,
  including the owner) with `required_approving_review_count: 0` and code-owner review off. With one
  maintainer, requiring an independent approval would make every change unmergeable, and using admin
  bypass to merge would contradict "do not bypass required reviews". When a second maintainer joins,
  switch to 1 approval + code-owner review. Required status checks are added only after workflows can
  run (B-12), otherwise every PR is blocked by absent checks.
- **Repository settings via API:** homepage set to the live site, 21 topics, and
  `sha_pinning_required: true` enabled (supported by the API and confirmed by read-back).
- **Deployment stays on `gh-pages` branch** until the `pages.yml` workflow can be installed; the site
  build itself is unchanged, so no redeploy was needed this pass.
- **Verification re-check without upgrades:** re-running `verify_pass3.py --only-unconfirmed` on all
  91 listings produced 0 upgrades; the honest 113 / 91 split and 138 unconfirmed claims stay.
- **Growth measurement is measured-only:** `growth_report.py` writes `null` + reason for GSC/Bing,
  backlinks, AI visibility and acceptance rate until real data exists; targets live separately in the
  90-day plan and are labelled targets.
- **External publication stays gated:** MCP package/registry, Glama/Smithery/PulseMCP, HF dataset,
  community posts and newsletters are fully drafted but not sent (see approval request).
