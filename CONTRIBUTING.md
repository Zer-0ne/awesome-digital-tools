# Contributing

Thank you for adding to the directory. Two paths, pick either.

## Path 1 — the issue form (about two minutes)

Open **[Submit a tool](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=submit-tool.yml)** and fill
five fields: name, website, description, category, and whether you are the maintainer. The rest is optional.

A workflow pre-checks your issue with the validator and the bot comments with one of three outcomes:

- **looks ready** — the comment shows the parsed `data/tools/<id>.json` entry; **you** then open the
  pull request (fork → add the file → PR; the GitHub web editor works, no local Git needed);
- **needs changes** — the comment lists the exact fields to fix, each with the reason;
- **not eligible** — the policy below explains which rule applies.

We do **not** add listings or open a pull request on someone else's behalf — the submitter opens the PR.

## Path 2 — a pull request

Cloning is fine too.

```bash
gh repo fork Zer-0ne/awesome-digital-tools --clone && cd awesome-digital-tools
python3 scripts/new_tool.py --name "Tool Name" --website https://tool.example \
    --repository https://github.com/vendor/tool --category note-taking \
    --pricing open_source --description "One factual sentence about what it does."
```

Or copy an existing file in `data/tools/`, edit it, and:

```bash
pip install -r requirements-dev.txt
python3 scripts/validate.py          # must print 0 errors
python3 scripts/export.py && python3 scripts/generate.py
```

Commit **only** `data/tools/<id>.json` (and, if you added a category, `data/categories.json`). The
generated files are rebuilt by CI; a PR that edits `CATALOG.md`, `exports/` or `website/` by hand will be
asked to drop those hunks so the diff stays reviewable.

### One file per tool

```json
{
  "$schema_version": "1.0.0",
  "id": "example-tool",
  "name": "Example Tool",
  "description": "One factual sentence, 40–320 characters, in your own words.",
  "website": "https://example.com",
  "repository": null,
  "categories": ["note-taking"],
  "pricing": { "model": "unknown", "free_plan": null, "price": null, "currency": null, "limitations": [] },
  "verification": { "status": "maintainer_submitted", "last_checked": "2026-01-01", "sources": ["https://example.com"] },
  "status": "active",
  "added_at": "2026-01-01",
  "updated_at": "2026-01-01"
}
```

The full contract is [`schema/tool.schema.json`](schema/tool.schema.json). Fields you leave out or set to
`null` render as "unknown" — **do not** set `false` to mean "I did not check".

## What the validator checks

| Check | Fails the build? |
|---|---|
| JSON Schema (types, enums, lengths, HTTPS-only URLs) | yes |
| `id` matches the filename, and is unique | yes |
| Category ids exist; at least one leaf category | error / warning |
| Capabilities, use cases and platforms are in the controlled vocabulary | yes |
| Duplicate name, website, domain, repository or identical description | yes |
| `sources` empty, or a private IP / shortener / non-HTTPS URL | yes |
| `verified` without `last_checked`, or `last_checked` older than 180 days | yes |
| `maintainer_submitted` without `submitted_by` | yes |
| `no_signup: true` together with `account_required: true` | yes |
| URLs with `www.`, a trailing slash or tracking parameters | yes (must be normalised) |
| Text that addresses an AI system, hides characters, or contains a base64 blob | yes |
| Marketing superlatives, guarantees, invented user counts | warning |
| Description shorter than 60 characters, or starting with the tool's own name | warning |

Run it yourself: `python3 scripts/validate.py --entry data/tools/your-file.json`

## Review: what happens after you submit

1. **Automated** — schema, duplicates, content safety, link reachability. Minutes.
2. **Maintainer check** — is it a real, working tool? Is the description accurate? Are the claims
   supported by the listed sources? Is it already listed under another name?
3. **Decision** — target is a first response within 72 hours and a decision within 7 days. If we need
   something from you, we say what; we do not leave issues open without a reason.

Reviewers are listed in [`.github/CODEOWNERS`](.github/CODEOWNERS). A reviewer who is affiliated with
the submitted tool must not merge it themselves; see [GOVERNANCE.md](GOVERNANCE.md).

## What gets rejected

Short version: malware, scams, phishing, misleading claims, copyright infringement, duplicate listings,
deceptive redirects, SEO-spam and AI-targeted prompt injection.

Long version with examples: [docs/docs/LISTING_POLICY.md](docs/LISTING_POLICY.md).

## Descriptions

- One or two factual sentences, 60–320 characters, in your own words.
- **Not** the product's own tagline — identical text across directories makes the data useless.
- No superlatives ("best", "world-class"), no guarantees, no invented numbers.
- Say what it is and what it does: "Self-hosted PDF workbench for merging, splitting and signing files."
- Limitations are welcome and improve the listing. "None documented" is not a limitation.

## Adding a category

Categories have stable ids (`data/categories.json`). To propose one, use the
[suggest a category](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=suggest-category.yml)
form. A new category needs **at least three real tools** behind it before it gets a page — we do not
create empty pages. Never rename an existing id; add an alias and deprecate it instead.

## Updating or removing a listing

- **Update**: use the [update a listing](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=update-tool.yml)
  form, or edit the JSON in a PR. Bump `updated_at` and `verification.last_checked` when you re-check facts.
- **Broken link**: [report a broken link](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=broken-link.yml).
  A site that 404s or redirects somewhere else gets fixed or removed.
- **Wrong information**: [report an incorrect listing](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=report-incorrect.yml).
- **Remove your own listing**: open an issue or a PR setting `"status": "removed"`; removal is done at
  your request, no argument.

## Agent-assisted contributions

Agents may open issues and pull requests under a clearly identified account and must disclose that the
submission was agent-assisted in the PR description. The same rules apply; a bot's work is reviewed like
anyone else's. See [AGENTS.md](AGENTS.md) for the data contract.

## Commit style

`data(<id>): add <name>`, `data(<id>): fix licence`, `feat(site): …`, `docs: …`, `fix(validate): …`

## Local checks before opening a PR

```bash
python3 scripts/validate.py
python3 -m unittest discover -s tests -v
python3 scripts/check_links.py --entry data/tools/your-file.json
```

## No-ask list

We never require a backlink, a star, a follow, a payment, or a reciprocal listing. Anyone who tells you
otherwise is not acting for this project.
