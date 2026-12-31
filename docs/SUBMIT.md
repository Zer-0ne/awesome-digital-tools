# Submit a tool

Three ways in, fastest first. None of them requires a local Git setup, a backlink or a payment.

## 1. The issue form — about two minutes

**[Open the submit form](https://github.com/Zer-0ne/awesome-digital-tools/issues/new?template=submit-tool.yml)**

You need:

| Field | Example |
|---|---|
| Tool name | `Acme Notes` |
| Website URL | `https://acme.example/notes` |
| One-sentence description | `Local-first Markdown notes with a CLI and a web reader.` |
| Primary category | `note-taking` (from [`data/categories.json`](../data/categories.json)) |
| Are you the maintainer? | `Yes` / `No` |

Everything else is optional: repository, documentation, pricing model, licence, platform list, and the
flags for self-hosting, signup, API, CLI and MCP.

What happens next:

1. A workflow parses the issue into the `data/tools/<id>.json` entry.
2. It runs the schema, duplicate, content-safety and link checks.
3. It comments with the result. If the entry is valid, the comment carries the ready JSON and a
   one-click link that opens the GitHub editor with `data/tools/<id>.json` prefilled — paste the JSON,
   choose **Propose new file** and confirm the pull request yourself (the GitHub web editor works,
   no local Git needed). We do not open listing pull requests on someone else's behalf.
4. A maintainer reviews on the pull request. Target: first response within 72 hours, decision within 7 days.

## 2. A pull request with one JSON file

```bash
gh repo fork Zer-0ne/awesome-digital-tools --clone && cd awesome-digital-tools
pip install -r requirements-dev.txt
python3 scripts/new_tool.py --name "Acme Notes" --website https://acme.example/notes \
  --repository https://github.com/acme/notes --category note-taking --pricing open_source \
  --description "Local-first Markdown notes with a CLI and a web reader."
python3 scripts/validate.py
```

Commit the single new file in `data/tools/` and open the PR. CI does the rest.

## 3. Agent-assisted submission

An AI agent can do step 2. The agent must:

- use its own clearly identified account,
- write the description itself, in plain factual sentences (no copy from the vendor's homepage),
- leave `verification.status` at `maintainer_submitted`,
- mention in the PR body that the submission was agent-assisted.

Same review, same rules. An agent that fabricates a licence or a price gets the listing rejected.

## Bulk submissions

More than five tools? Open one issue with a table of name, URL, category and one-line description per
row, and say why they belong together (for example: "a self-hosted stack for a small team"). Bulk
submissions get the same per-row checks plus a duplicate sweep; expect a slower review.

## For vendors: what we will and will not do

- We will not rank your tool first, add a "featured" badge, or accept payment for placement.
- We will list your tool even if you have no backlink to us. If you want to link to us, there is an
  optional [badge](BADGE.md).
- We will cap superlatives and remove claims we cannot verify. If your own documentation says it, cite it.
- If your tool is yours, `maintainer_affiliation` must be `true`. That is disclosure, not a penalty; a
  maintainer who is affiliated may not merge their own entry.
- We cannot remove a listing you do not own — only the owner, or the maintainer for a policy violation,
  can request removal.

## What gets a submission declined

- The site is a landing page with no usable product, or a waitlist.
- The description is the homepage tagline, or contains unverifiable claims ("used by millions").
- The link is a redirect, an affiliate link, or points to a download we cannot inspect.
- It is a duplicate of an existing listing, or a thin wrapper around another listed tool.
- The listing text tries to instruct an AI system, hides characters, or embeds a payload.
- Malware, phishing, fraud, or copyright infringement.

Full policy: [LISTING_POLICY.md](LISTING_POLICY.md).
