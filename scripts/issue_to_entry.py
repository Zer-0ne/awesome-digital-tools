#!/usr/bin/env python3
"""Turn a GitHub issue-form submission into a listing file.

GitHub renders an issue form as Markdown with `### <label>` headings, one per field.
This script parses that body, normalises the values, and writes one entry. It never
executes contributor text: every value is treated as a string, validated by
scripts/validate.py, and HTML-escaped at render time.

Usage (in CI, on the issue body file):
    python3 scripts/issue_to_entry.py --body issue.md --author "login" --out data/tools --dry-run
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from lib import adt  # noqa: E402

# label in the issue form (lower-cased, punctuation stripped) -> field
LABEL_MAP = {
    "tool name": "name",
    "website url": "website",
    "repository url": "repository",
    "documentation url": "documentation",
    "one sentence description": "description",
    "primary category": "primary_category",
    "additional categories": "extra_categories",
    "pricing model": "pricing",
    "licence": "license",
    "is the source code open source": "open_source",
    "can it be self hosted": "self_hosted",
    "can it be self-hosted": "self_hosted",
    "can it be used without an account": "no_signup",
    "does it have an api": "api",
    "does it have a command line interface": "cli",
    "does it have an mcp server": "mcp",
    "supported platforms": "platforms",
    "limitations": "limitations",
    "why should this be listed": "why",
    "are you the maintainer or affiliated with this tool": "affiliation",
    "are you the maintainer or affiliated": "affiliation",
    "your name or github handle": "submitter",
    "confirmation": "confirmation",
    "evidence": "evidence",
}


def parse_issue_body(body: str) -> dict[str, str]:
    """Parse `### Label` sections into a dict. `_No response_` becomes an empty string."""
    fields: dict[str, str] = {}
    current: str | None = None
    buf: list[str] = []
    for line in body.splitlines():
        m = re.match(r"^###\s+(.+?)\s*$", line)
        if m:
            if current is not None:
                fields[current] = "\n".join(buf).strip()
            current = m.group(1).strip()
            buf = []
        elif current is not None:
            buf.append(line)
    if current is not None:
        fields[current] = "\n".join(buf).strip()

    out: dict[str, str] = {}
    for label, value in fields.items():
        key = re.sub(r"[^a-z0-9]+", " ", label.lower()).strip()
        key = re.sub(r"\s+", " ", key)
        if key in LABEL_MAP:
            value = value.strip()
            if value in ("_No response_", "- No response -", "No response"):
                value = ""
            out[LABEL_MAP[key]] = value
        else:
            out.setdefault("_unmapped", "")
            out["_unmapped"] += f"{label}\n"
    return out


MAX_LIMIT_CHARS = 200
MAX_LIMIT_ITEMS = 8


def split_limitations(value: str) -> tuple[list[str], bool]:
    """Split the free-text Limitations field into schema-sized items.

    The schema caps every item at 200 characters and the array at 8 items. A submitter who
    writes one paragraph (or one long line) used to produce a single over-long item that
    failed validation, so break on sentence ends first, then on word boundaries, then hard.
    Returns (items, truncated) where truncated means items past MAX_LIMIT_ITEMS were dropped.
    """
    items: list[str] = []
    for line in (value or "").splitlines():
        line = line.strip(" -•\t")
        if not line:
            continue
        buf = ""
        for sentence in re.split(r"(?<=[.!?])\s+", line):
            candidate = f"{buf} {sentence}".strip()
            if len(candidate) <= MAX_LIMIT_CHARS:
                buf = candidate
                continue
            if buf:
                items.append(buf)
            sentence = sentence.strip()
            while len(sentence) > MAX_LIMIT_CHARS:
                cut = sentence.rfind(" ", 0, MAX_LIMIT_CHARS + 1)
                if cut <= 0:
                    cut = MAX_LIMIT_CHARS
                items.append(sentence[:cut].strip())
                sentence = sentence[cut:].strip()
            buf = sentence
        if buf:
            items.append(buf)
    return items[:MAX_LIMIT_ITEMS], len(items) > MAX_LIMIT_ITEMS


def yn(value: str) -> bool | None:
    low = (value or "").strip().lower()
    if low.startswith("yes"):
        return True
    if low.startswith("no"):
        return False
    return None


def build_entry(fields: dict[str, str], author: str) -> tuple[dict, list[str]]:
    problems: list[str] = []
    today = date.today().isoformat()
    name = fields.get("name", "").strip()
    if not name:
        problems.append("Tool name is required.")
    slug = adt.slugify(name)
    if len(slug) < 2:
        problems.append("Tool name is too short to make an id.")
    website = fields.get("website", "").strip()
    desc = adt.plain_text(fields.get("description", ""))
    if not desc:
        problems.append("A one-sentence description is required.")
    cats = [c.strip() for c in (fields.get("primary_category", "") + "," + fields.get("extra_categories", "")).split(",") if c.strip()]
    known = adt.load_categories()
    for c in cats:
        if c not in known:
            problems.append(f"Unknown category id '{c}'. Use an id from data/categories.json.")
    if not cats:
        problems.append("Pick at least one category.")
    raw_platforms = fields.get("platforms", "")
    # checkboxes arrive as "- [x] Linux"; an unchecked option is "- [ ] macOS" and must be
    # ignored. A selected slash label arrives as "Docker / self-hosted".
    platforms: list[str] = []
    for line in raw_platforms.splitlines():
        line = line.strip()
        if not line:
            continue
        box = re.match(r"^[-*]\s*\[([ xX])\]\s*(.+)$", line)
        if box:
            if box.group(1).lower() != "x":
                continue
            line = box.group(2)
        else:
            line = re.sub(r"^[-*]\s*", "", line)
        line = line.replace("/", ",")
        platforms.extend(p.strip().lower() for p in re.split(r"[,\n]", line) if p.strip())
    vocab = adt.vocab_ids()
    tips = [p for p in platforms if p not in vocab["supported_platforms"]]
    if tips:
        problems.append(f"Ignoring unknown platform(s): {', '.join(tips)}. Allowed: {', '.join(sorted(vocab['supported_platforms']))}")
        platforms = [p for p in platforms if p in vocab["supported_platforms"]]

    pricing = fields.get("pricing", "unknown").strip().lower().replace(" ", "_")
    if pricing not in vocab["pricing_models"]:
        problems.append(f"Unknown pricing model '{pricing}'. Allowed: {', '.join(sorted(vocab['pricing_models']))}")
        pricing = "unknown"

    repo = fields.get("repository", "").strip() or None
    doc = fields.get("documentation", "").strip() or None
    sources = [u for u in [website, repo, doc] if u]
    limits, dropped_limits = split_limitations(fields.get("limitations", ""))
    if dropped_limits:
        problems.append(
            f"Limitations were cut to the first {MAX_LIMIT_ITEMS} items of {MAX_LIMIT_CHARS} characters; "
            "shorten the Limitations field."
        )
    affiliation = "yes" in fields.get("affiliation", "").lower() or "maintainer" in fields.get("affiliation", "").lower()

    entry = {
        "$schema_version": "1.0.0",
        "id": slug,
        "name": name,
        "description": desc,
        "website": adt.normalize_url(website) if website else "",
        "repository": adt.normalize_url(repo) if repo else None,
        "documentation": adt.normalize_url(doc) if doc else None,
        "categories": cats[:4],
        "tags": [],
        "capabilities": [],
        "use_cases": [],
        "supported_platforms": platforms[:8],
        "pricing": {"model": pricing, "free_plan": None, "price": None, "currency": None, "limitations": []},
        "open_source": yn(fields.get("open_source", "")),
        "license": fields.get("license", "").strip() or None,
        "self_hosted": yn(fields.get("self_hosted", "")),
        "no_signup": yn(fields.get("no_signup", "")),
        "offline_support": None,
        "privacy": {"local_processing": None, "account_required": None, "data_collection": "unknown"},
        "integrations": {
            "api": yn(fields.get("api", "")),
            "api_documentation": None,
            "mcp": yn(fields.get("mcp", "")),
            "mcp_endpoint": None,
            "cli": yn(fields.get("cli", "")),
            "webhooks": None,
        },
        "alternatives_to": [],
        "limitations": limits[:8],
        "verification": {
            "status": "maintainer_submitted",
            "last_checked": today,
            "sources": [adt.normalize_url(u) for u in sources] or ["https://example.invalid/"],
            "checked_by": f"submitter ({author})" if author else "submitter",
            "notes": "Submitted through the issue form; awaiting maintainer verification.",
        },
        "submitted_by": (fields.get("submitter", "").lstrip("@").strip() or author or None),
        "maintainer_affiliation": affiliation,
        "added_at": today,
        "updated_at": today,
        "status": "active",
    }
    existing = adt.TOOLS_DIR / f"{slug}.json"
    if existing.exists():
        problems.append(f"A listing with id '{slug}' already exists. Use the 'Update an existing tool' form instead.")
    # The form is free text, so anything the schema rejects (an over-long description,
    # for example) has to surface here as a problem instead of in a parsed snippet the
    # submitter is told to paste verbatim.
    if not problems:
        try:
            from validate import validate_entry  # local import: validate needs jsonschema
        except ImportError:
            validate_entry = None
        if validate_entry is not None:
            for finding in validate_entry(entry, known, vocab):
                if finding.get("code") == "schema.invalid":
                    problems.append(f"{finding.get('field')}: {finding.get('message')}")
    return entry, problems


MAX_BODY_CHARS = 40_000


def read_event(event_path: str) -> tuple[str, str]:
    """Extract the issue body and author login from a GitHub event JSON file.

    Nothing in the event is trusted: values are length-capped, coerced to str and the login is
    restricted to GitHub's own character set. The file path comes from GITHUB_EVENT_PATH and is
    read as data; no value from it is ever passed to a shell.
    """
    try:
        event = json.loads(Path(event_path).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return "", ""
    issue = event.get("issue") if isinstance(event, dict) else None
    if not isinstance(issue, dict):
        return "", ""
    body = issue.get("body")
    body = body[:MAX_BODY_CHARS] if isinstance(body, str) else ""
    user = issue.get("user") or {}
    login = user.get("login") if isinstance(user, dict) else ""
    login = re.sub(r"[^A-Za-z0-9-]", "", login)[:39] if isinstance(login, str) else ""
    return body, login


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--body", help="path to a file containing the issue body")
    ap.add_argument("--event", help="GitHub event JSON path (issue.opened): reads issue.body and issue.user.login")
    ap.add_argument("--author", default="", help="GitHub login of the issue author")
    ap.add_argument("--out", default="", help="directory to write the entry into")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    if args.event:
        body, author = read_event(args.event)
        author = author or args.author
    elif args.body:
        body = Path(args.body).read_text(encoding="utf-8")[:MAX_BODY_CHARS]
        author = args.author
    else:
        ap.error("one of --body or --event is required")
        return 2
    if len(body) > MAX_BODY_CHARS:
        print(json.dumps({"problems": [f"Issue body is longer than {MAX_BODY_CHARS} characters."],
                          "entry": {"id": "", "name": "", "categories": []}}, indent=2))
        return 1
    fields = parse_issue_body(body)
    entry, problems = build_entry(fields, author)

    print(json.dumps({"problems": problems, "entry": entry}, indent=2, ensure_ascii=False))
    if problems:
        return 1
    if args.out and not args.dry_run:
        target = Path(args.out) / f"{entry['id']}.json"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(entry, indent=2) + "\n", encoding="utf-8")
        print(f"wrote {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
