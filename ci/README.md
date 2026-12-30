# Workflows (staged here, not yet in `.github/workflows`)

The six GitHub Actions workflows are in this folder instead of `.github/workflows/` for one reason:

> GitHub refuses changes to `.github/workflows/**` from a token without the `workflow` scope. The token
> used to build this repository has `repo` only, so the push was rejected with "refusing to allow a
> Personal Access Token to create or update workflow". The workflows were staged here rather than dropped.

## Install them (one command, needs a token with `workflow` scope)

```bash
mkdir -p .github/workflows
cp ci/workflows/*.yml .github/workflows/
git add .github/workflows
git commit -m "ci: install validation, submission, link, stale and deploy workflows"
git push
```

Or add the `workflow` scope to the existing token and run the same commands. Nothing else needs to
change: the scripts these workflows call are already committed and tested.

## What each workflow does

| File | Trigger | What it does |
|---|---|---|
| `validate.yml` | PR, push to main, manual | validate every listing, rebuild exports/generate/site, report drift (informational), run the 129 unit tests, lint markdown |
| `regenerate.yml` | push to main, manual | after a data-only merge, rebuild exports/generated files/site and commit the drift back to main as `chore(catalogue): regenerate exports/site after merge` (commits pushed with the workflow token do not retrigger workflows) |
| `pr-check.yml` | PR touching `data/`, `collections/`, `comparisons/` | validate only the changed listing files |
| `submission.yml` | issue opened with the `submission` label | parse the issue form into `data/tools/<id>.json`, validate, comment, open a PR |
| `links.yml` | Mondays 04:17 UTC, manual | run the SSRF-safe link checker, upload `reports/link-check.json`, write a step summary |
| `stale.yml` | 1st of each month, manual | audit, open or update a "Stale listings YYYY-MM" issue |
| `pages.yml` | manual only | rebuild and deploy to Pages — **refuses to run while the repository is private** |

## Labels the automation expects

`submission`, `needs-review`, `correction`, `broken-link`, `taxonomy`, `security`, `update`, `maintenance`.
The issue-form routing depends on `submission`.
