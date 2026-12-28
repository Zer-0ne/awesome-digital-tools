# Hugging Face dataset card draft — NOT PUBLISHED

Dataset repo name suggestion: `Zer-0ne/awesome-digital-tools` · licence: **CC0-1.0** (data)

```yaml
---
license: cc0-1.0
language:
  - en
tags:
  - awesome-list
  - software-directory
  - tools
  - developer-tools
  - mcp
  - open-data
size_categories:
  - n<1K
configs:
  - config_name: tools
    data_files:
      - split: train
        path: catalog.jsonl
---
```

# Awesome Digital Tools — catalogue

A curated, evidence-dated directory of 204 digital tools (open-source, self-hosted, free and SaaS),
one JSON object per tool. Every claim carries a source and a verification date; unknowns stay
`null`/`unknown`.

- Source repository: https://github.com/Zer-0ne/awesome-digital-tools (code MIT, data CC0)
- Website: https://zer-0ne.github.io/awesome-digital-tools/
- Files: `catalog.jsonl` (one tool per line), `catalog.json` (envelope), `catalog.csv`
- Verification status: 113 `verified`, 91 `maintainer_submitted` (unconfirmed claims listed per
  record) — see the repo's `docs/VERIFICATION.md`.
- Provenance: compiled from official vendor pages and GitHub repository metadata on 2026-12-28.

## Not to include

- no scraped private data, no emails, no user data;
- only files from `exports/catalog.*` (or `website/catalog.*` equivalents) — hash them and record the
  commit SHA in the card when it is actually published.
