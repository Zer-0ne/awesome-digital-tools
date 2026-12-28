# Blockers and open issues

Updated 2026-12-28 after the public launch. Repository is **public**, Pages is **live**. MCP package
publication, registry submissions and promotion remain unauthorized.

| # | Item | State | Why / what unblocks | Owner action? |
|---|---|---|---|---|
| B-1 | Public launch, repo visibility, Pages | **RESOLVED** | repo public, Pages live at https://zer-0ne.github.io/awesome-digital-tools/ | — |
| B-12 | Six workflows cannot be installed (`workflow` scope) | **BLOCKED — launch follow-up** | Token is `repo` scope only; push of `.github/workflows/validate.yml` rejected. Consequence: 0 Actions runs; `pages.yml` not usable; required status checks cannot be enabled; site is published from `gh-pages` branch (manual `scripts/deploy_pages.py`) | Run `gh auth refresh -s workflow` (or a fine-grained PAT with Workflows: write), then `mkdir -p .github/workflows && cp ci/workflows/*.yml .github/workflows/ && git add .github/workflows && git commit -m "ci: install workflows" && git push`, switch Pages source to "GitHub Actions", and add required checks `catalogue` + `submission check` to branch protection |
| B-17 | Required status checks on `main` | **BLOCKED by B-12** | No check runs exist until workflows are installed | after B-12 |
| B-2 | Search Console / Bing verification & sitemap submission | **open (owner)** | Needs a verified Search Console / Webmaster account; site is now live at the canonical URL | Add property, verify (meta env vars `ADT_GOOGLE_SITE_VERIFICATION` / `ADT_BING_SITE_VERIFICATION` then rebuild+redeploy), submit `sitemap.xml`; optional `INDEXNOW_KEY=… python3 scripts/indexnow.py --send` |
| B-3 | Official MCP Registry listing | **unauthorized** + needs public PyPI package | Owner has not authorized package publication | After approval: publish `awesome-digital-tools-mcp` to PyPI, fill `packages[]`, `mcp-publisher publish` |
| B-4 | Glama / Smithery / PulseMCP | **unauthorized** | They index public repos; repo is now public, submission still not approved | Owner decision |
| B-14 | WebKit/Safari testing | open | Playwright WebKit: "Host system is missing dependencies to run browsers"; installing needs root | run on macOS or after `playwright install-deps` |
| B-15 | `sha_pinning_required:false`, `allowed_actions: all` | open | Repo setting; not changed by API token policy here | Settings → Actions → enable "Require actions to be pinned to a full-length commit SHA" |
| B-16 | 50k website 907.6 MB vs 500 MB target | accepted for v1 | GitHub Pages ~1 GB cap; documented in `docs/PERFORMANCE.md` | decide hosting if >25k listings |
| B-5 | AI citation baseline | pending | 120 prompts recorded `null` with reasons; needs manual sampling now that the site is public | maintainer sampling |
| B-6/B-7/B-8 | 1 candidate held, 33 no licence, 91 `maintainer_submitted` (138 unconfirmed claims) | data state | disclosed; contributor updates welcome | no |
| B-9 | `pricing.price` null | by design | prices change monthly | no |

### Launch follow-up order

1. B-12 (`workflow` scope) → install workflows → switch Pages to Actions → add required checks (B-17).
2. B-2 Search Console + Bing verification and sitemap submission.
3. B-3/B-4 only after explicit approval.
