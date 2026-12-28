# Blockers and open issues

Updated 2026-12-28 after the public-launch + automation/growth pass. Repository **public**, site
**live** (https://zer-0ne.github.io/awesome-digital-tools/). Packages, registry submissions and
promotional messages remain **not authorized**.

| # | Item | State | Why / exact unblock | Owner action? |
|---|---|---|---|---|
| B-1 | Public repo + Pages | **DONE** | public, Pages live (gh-pages branch, HTTPS enforced) | — |
| B-12 | Install the six hardened workflows | **BLOCKED** | Token has `repo` scope only; `.github/workflows/**` pushes are rejected. Consequence: 0 workflows installed, 0 CI runs (only GitHub's own Pages run 52285287172), `pages.yml` unusable, status checks unavailable | Run locally with your account: `gh auth refresh -s workflow` **or** create a fine-grained PAT with *Workflows: write*, then `git push` a branch adding `ci/workflows/*.yml` as `.github/workflows/*.yml` (or tell me to do it after the scope exists). No token in chat — the CLI stores it on this host |
| B-17 | Required status checks on `main` | **BLOCKED by B-12** | No check runs exist to require; adding contexts now would block every PR forever | After B-12: add `catalogue` + `submission check` as required checks |
| B-13 | Branch protection | **DONE (revised)** | PR required, `enforce_admins: true`, 0 required approvals (single maintainer), conversation resolution, linear history, no force-push/deletion; CODEOWNERS covers `.github/ ci/ tests/ scripts/ schema/ mcp-server/`. When a second maintainer joins: set approvals=1 + code-owner review | — (revisit when a co-maintainer exists) |
| B-15 | `sha_pinning_required` | **DONE** | GitHub API now returns `sha_pinning_required: true` (actions `allowed_actions: all` kept for setup simplicity) | — |
| B-2 | Google Search Console / Bing verification + sitemap | **BLOCKED (owner account)** | Needs owner login at GSC/Bing; site live. Steps: `docs/SEARCH_ENGINE_VERIFICATION.md` (meta-tag values via `ADT_GOOGLE_SITE_VERIFICATION` / `ADT_BING_SITE_VERIFICATION`, rebuild + `deploy_pages.py`, submit `sitemap.xml`) | **yes** |
| B-18 | IndexNow | prepared | Works on static host (key file in `website/<key>.txt`); sending is an external submission → approval | **yes** |
| B-3 | Official MCP Registry + PyPI package | **BLOCKED (approval + PyPI token)** | `mcp-server/registry.md` has exact steps; `server.json` validates (schema 2025-12-11); `mcp-name` line in README. Needs PyPI upload + `mcp-publisher publish` | **yes** |
| B-4 | Glama / Smithery / PulseMCP / awesome-mcp-servers | **BLOCKED (approval)** | Repo public now; claim/submission needs owner GitHub session or PR; drafts ready | **yes** |
| B-19 | Distribution submissions (HF dataset, Dev.to, Reddit, newsletters, Product Hunt…) | **BLOCKED (approval)** | `research/DISTRIBUTION_REGISTER.md` — 20 opportunities with rules + drafts | **yes** |
| B-14 | WebKit/Safari testing | open | Playwright WebKit can't launch: missing host libs (needs root). Tracked as issue #4 | no (needs root/macOS) |
| B-16 | 50k site 907.6 MB vs 500 MB | accepted v1 | GitHub Pages ~1 GB cap; ~50k practical ceiling (`docs/PERFORMANCE.md`) | hosting decision |
| B-5 | AI citation baseline (120 prompts) | not started | Manual sampling, never scraped; 0/120 sampled so far | sampling |
| B-6/7/8 | 1 candidate held, 33 no licence, 91 maintainer_submitted (138 unconfirmed) | data state (re-checked 2026-12-28, 0 upgrades) | Honest unknowns; issues #2/#3 open for contributors | no |
| B-9 | `pricing.price` null | by design | prices change monthly | no |

## Exact owner-side action for B-12 (the one launch-follow-up)

```bash
# on this host, as the owner:
gh auth refresh -s workflow          # or replace the token with a fine-grained PAT: Contents RW + Workflows RW
cd /home/ubuntu/awesome-digital-tools
mkdir -p .github/workflows && cp ci/workflows/*.yml .github/workflows/
git checkout -b ci/install-workflows && git add .github/workflows
git commit -m "ci: install hardened workflows" && git push origin ci/install-workflows
# open a PR, merge, watch the first runs; then switch Pages source to "GitHub Actions"
# and add required checks "catalogue" + "submission check" on main
```

Nothing else in the growth program depends on B-12 except automatic Pages deployment and required
checks; Search Console, MCP packaging, distribution drafts and contributor tasks can proceed in
parallel once approved.
