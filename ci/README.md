# Workflows

The GitHub Actions workflows live in [`.github/workflows/`](../.github/workflows/). This folder is a
mirror of the same YAML files, kept because the original push token lacked the `workflow` scope
(GitHub refuses changes under `.github/workflows/**` without it). Edit the files in
`.github/workflows/` and copy them here so the two stay identical:

```bash
cp .github/workflows/*.yml ci/workflows/
```

## What each workflow does

| File | Trigger | What it does |
|---|---|---|
| `validate.yml` | PR, push to main, manual | validate every listing, rebuild exports/generate/site, report drift (informational), run the unit tests, lint markdown |
| `regenerate.yml` | push to main, manual | after a data-only merge, rebuild exports/generated files/site and commit the drift back to main as `chore(catalogue): regenerate exports/site after merge` |
| `pr-check.yml` | PR touching `data/`, `collections/`, `comparisons/` | validate only the changed listing files |
| `submission.yml` | issue opened with the `submission` label | parse the issue form, validate the whole catalogue, comment the parsed entry and any field problems. **It never opens a pull request** — the submitter opens the PR themselves with the entry from the comment |
| `links.yml` | Mondays 04:17 UTC, manual | run the SSRF-safe link checker, upload `reports/link-check.json`, write a step summary |
| `stale.yml` | 1st of each month, manual | audit, open or update a "Stale listings YYYY-MM" issue |
| `deploy-web.yml` | push to main, manual | build the Next.js site in `web/` with `NEXT_PUBLIC_BASE_PATH=/awesome-digital-tools` and publish `web/out` to `gh-pages` (the branch GitHub Pages serves) |

## Labels the automation expects

`submission`, `needs-review`, `correction`, `broken-link`, `taxonomy`, `security`, `update`, `maintenance`.
The issue-form routing depends on `submission`.
