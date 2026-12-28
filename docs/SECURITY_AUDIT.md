# Security audit — defensive pass over the repository and the generator

Date: 2026-12-28. Scope: this repository (Python toolchain, static site, workflows, data pipeline).
Not in scope: the 204 listed third-party products, external hosting, GitHub itself.

## Result

| Area | Finding | Status |
|---|---|---|
| Dependencies | `requirements-dev.txt` (jsonschema) — `pip-audit` reports **no known vulnerabilities** | PASS |
| Secrets in tree | `tests/test_security.py` scans every text file for `ghp_`, `github_pat_`, `sk-`, `AKIA…`, private-key blocks; **0 hits** | PASS |
| Secrets in git history | `git log -p` scan found **one informational hit**: a public AWS key *ID* inside an expired S3 link in a captured third-party README (local `research/raw/`, no longer published). It is an access-key ID only (no secret key), already public before capture; the file was removed from the tree at launch cleanup, the earlier commit still contains it | NOTE |
| Workflow permissions | Every workflow declares `permissions:`; only `submission.yml` (issues) writes contents/PRs, `pages.yml` writes `pages: write`, `id-token: write` | PASS |
| Pinned actions | All `uses:` pinned to 40-char commit SHAs (test-enforced) | PASS |
| Unsafe triggers | No `pull_request_target` anywhere (test-enforced); contributor data is never checked out as code | PASS |
| Contributor code execution | PR workflows only run our scripts over JSON files; nothing in `data/` is executed | PASS |
| Input validation | Schema validation, controlled vocabulary, URL normalisation, id pattern, content scan | PASS |
| Prompt injection in listings | `scripts/lib/adt.py` scans for role tags (`<system>`, `ignore previous instructions`, `you are chatgpt`, …), zero-width characters, base64 blobs; validator fails the entry | PASS |
| Output escaping | All data rendered through `html.escape`; Markdown renderer escapes raw HTML before applying its own inline rules | PASS |
| CSV formula injection | `csv_safe()` prefixes `'` to cells starting with `= + - @` or tab/CR; enforced in `export.py` and tested | PASS |
| Safe external links | Outbound links carry `rel="noopener"`; no `target="_blank"` and no `javascript:` URLs (validator + tests) | PASS |
| SSRF in link checking | `scripts/lib/net.py` allows only http/https, rejects credentials in URLs, blocks localhost, private, link-local, `.local`/`.internal` hosts, URL shorteners and non-80/443 ports; resolves DNS and re-checks the IP; follows at most 3 redirects with re-validation; timeout and rate limit | PASS |
| Content Security Policy | `<meta http-equiv="Content-Security-Policy">` on every page: `default-src 'self'`, no frames, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`. `'unsafe-inline'` is needed for the JSON-LD blocks and a few inline spacing attributes | PARTIAL (meta CSP, see below) |
| Secret scanning in CI | Not wired (needs `workflow` scope to install workflows). Local test covers the tree | PARTIAL |
| Git history secret review | Done manually (`git log -p`), see above | PASS |

## Limitations that are real

- **CSP via `<meta>`** cannot express `frame-ancestors` and cannot be enforced if a proxy strips
  meta tags; GitHub Pages cannot set response headers. A `_headers` file works on Cloudflare Pages
  but is ignored by GitHub Pages. If the site moves behind a proxy, set the header there.
  `'unsafe-inline'` for scripts is only acceptable because every script is served from the same
  origin and JSON-LD blocks are static data; a stricter policy would require hashes per page.
- **Link checker DNS**: `net.py` rejects hosts that resolve to private ranges, but DNS rebinding
  between the check and the connection is not fully prevented (urllib connects by hostname). The
  checker only fetches public URLs on a schedule, has no credentials, and stores only a status
  code, which limits the impact. A hardened fetcher would pin the resolved IP.
- **No penetration test**, no external review. Everything above is code review plus automated tests.
- **Third-party listings** are not audited software; the repository's guarantee is limited to
  "this metadata matched a source on this date".
- **Workflows have never run on GitHub** (token lacks `workflow` scope), so their runtime behaviour
  — including `submission.yml`'s write path — is untested end to end on Actions, though the
  scripts they call are covered by 102 local tests including an isolated lifecycle test.

## Fixes made in this pass

1. **Prompt-injection / formula-injection tests** added (`tests/test_security.py`), CSV sink fixed
   earlier in `export.py` (`csv_safe`).
2. **Workflow probe**: a throwaway branch confirmed GitHub still rejects `.github/workflows/**`
   pushes without `workflow` scope (`refusing to allow a Personal Access Token to create or update
   workflow`). Nothing was merged; the branch was deleted.
3. **Third-party AWS key ID** in the local `research/raw/` capture was redacted during the build; that capture directory is not published in the public repository.
4. **`secrets` usage**: workflows use only `github.token` and the default context; no PATs, no
   repository secrets are required to run them.
5. **SSRF tests** expanded to 15 blocked URLs including metadata endpoints and IPv6 loopback.


## Remediation pass (2026-12-28, after the independent audit)

| Finding | Fix | Regression evidence |
|---|---|---|
| **SEC-1 HIGH** — `submission.yml` interpolated `github.event.issue.body`/`user.login` into shell | rewritten: body and login are read from `GITHUB_EVENT_PATH` by `scripts/issue_to_entry.py --event` (length-capped, login sanitised); no `${{ }}` expressions in any `run:` block; parsing job is `contents: read`, only the separate `publish` job has `contents: write` | `tests/test_remediation.py::TestWorkflowHardening` (static scan of every `run:` block) and `TestIssueEventParsing` |
| **SEC-2 Medium** — unquoted filename list in `pr-check.yml` | `git diff -z` → NUL-delimited files → `scripts/pr_check.py` (Python allowlist: only `data/tools/<id>.json` / `data/evidence/<id>.json`; rejects traversal, `..`, spaces/metacharacters in disallowed names, and any PR mixing listing data with infrastructure paths) | `TestPrCheckPaths` incl. `x;touch pwned;.json`, `$(touch pwned).json`, `../`, mixed infra change |
| **SEC-3 Medium** — persisted checkout credentials / write scope on issue trigger | every `actions/checkout` in all six workflows sets `persist-credentials: false`; the publish job authenticates with `gh auth setup-git` using `GH_TOKEN` only for its own step; top-level `permissions: {}` and per-job permissions | `test_every_checkout_drops_persisted_credentials`, `test_submission_workflow_separates_privileges` |
| **SEC-4 Medium** — `export.py` never validated; invalid listings reached exports and MCP | `validate_catalog()` extracted; `export.py`, `generate.py`, `build_site.py` call a fail-closed `gate()`; writes are atomic (temp file + `os.replace`); export writes `exports/.validated.json` (data fingerprint + sha256 of `tools.json`); the MCP server refuses to start (exit 3) without a matching stamp; the site filter loads a compact `search-index.json` produced by the same validated export | `TestExportGate` (invalid catalogue → exit 1, previous exports unchanged, no `.tmp-*` left, injection listing never reaches exports/index), `TestMcpRefusesUnvalidatedExport` |
| SEC-5 Low — repo setting `sha_pinning_required: false` | not changed (needs repo admin/plan); convention + tests enforce SHAs. Recorded in BLOCKERS | `test_all_uses_are_pinned_to_sha` |
| SEC-6 Low — raw `ValueError` text leaked by MCP; unknown `flag`/`category` silently ignored | strict integer/string validation, 1–50 limit, 0–1,000,000 offset, enum checks with explicit `invalid_args` errors, `isError` responses, generic `internal_error` with no exception text | `tests/test_mcp.py` (`test_invalid_filter_values_are_errors`, `test_no_raw_exception_text_is_returned`, …) |
| SEC-7 Low — `<meta>` CSP with `'unsafe-inline'` | unchanged (documented limit; GitHub Pages cannot set headers) | — |
| SEC-8 Info — historical third-party AWS key *ID* | determined: it is an **access key ID** of a long-expired presigned S3 URL inside a captured third-party README (`snort_manual.pdf`), not a secret key; redacted at HEAD. History not rewritten (owner approval would be needed); documented in `research/SOURCES.md` | `git log -S` shows commit `e086d86` only |

Dependency audit re-run: `pip-audit -r requirements-dev.txt` → no known vulnerabilities (jsonschema 4.26.0).
Tree secret scan: 0 hits. History scan: 0 `ghp_`/`sk-` hits; 2 `AKIA` hits (same third-party ID, redacted at HEAD).
SSRF/redirect/XSS/CSV/prompt-injection protections unchanged and still covered by the 22 tests in
`tests/test_security.py`.
