#!/usr/bin/env python3
"""Render the issue comment from scripts/issue_to_entry.py --dry-run output.

The JSON is produced by our own parser, but it still contains contributor text; every line is
emitted as a plain Markdown list item with backticks escaped, and the length is capped.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

REPO = "Zer-0ne/awesome-digital-tools"


def esc(value: object, limit: int = 200) -> str:
    text = str(value if value is not None else "").replace("`", "'").replace("\r", " ").replace("\n", " ")
    return text[:limit]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--result", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args(argv)
    try:
        data = json.loads(Path(args.result).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        Path(args.out).write_text("### Could not read the submission\n", encoding="utf-8")
        return 0
    problems = data.get("problems") or []
    entry = data.get("entry") or {}
    lines = []
    if problems:
        lines += ["### Needs changes before review", ""] + [f"- {esc(p)}" for p in problems[:20]]
    else:
        snippet = json.dumps(entry, indent=2, ensure_ascii=False).replace("```", chr(39) * 3)
        tid = str(entry.get("id") or "")
        lines += ["### Looks ready — open the pull request yourself", "",
                  f"Parsed as `{esc(entry.get('id'), 60)}`: {esc(entry.get('name'))} → {esc(', '.join(entry.get('categories') or []))}.",
                  "",
                  "We do not open listing pull requests on someone's behalf. To get it listed, fork this repo, "
                  "add the file below as `data/tools/<id>.json`, and open a pull request (see CONTRIBUTING.md; "
                  "the GitHub web editor works, no local Git needed):",
                  ""]
        if re.fullmatch(r"[a-z0-9][a-z0-9-]*", tid):
            path = quote(f"data/tools/{tid}.json", safe="")
            new_file = f"https://github.com/{REPO}/new/main?filename={path}"
            lines += [f"**One-click start:** [create `data/tools/{tid}.json` in the GitHub editor]({new_file}) — "
                      "paste the JSON below into the file, choose **Propose new file** and confirm the pull request. "
                      "You stay the author of the PR.", ""]
        lines += ["```json",
                  snippet,
                  "```",
                  "",
                  "The validator runs on the pull request and a maintainer reviews it there."]
    Path(args.out).write_text("\n".join(lines) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
