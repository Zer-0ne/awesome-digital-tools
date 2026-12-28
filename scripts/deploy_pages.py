#!/usr/bin/env python3
"""Publish the built site to the `gh-pages` branch (the source GitHub Pages serves).

Until the `pages.yml` workflow can be installed (it needs a token with `workflow` scope), this is
the deployment path: build from the current commit, then force-update `gh-pages` with the contents
of `website/` at its root.

    python3 scripts/deploy_pages.py            # build + publish
    python3 scripts/deploy_pages.py --dry-run  # build, show what would be pushed

Requires git push access to origin (the caller's own credentials; no token is read or printed).
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = ROOT / "scripts"


def run(cmd: list[str], cwd: Path = ROOT, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=str(cwd), check=check, capture_output=True, text=True)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dry-run", action="store_true", help="build only, do not push")
    ap.add_argument("--skip-build", action="store_true", help="publish the website/ directory as it is")
    args = ap.parse_args(argv)

    dirty = run(["git", "status", "--porcelain"]).stdout.strip()
    if dirty:
        print("refusing to deploy: working tree is not clean:\n" + dirty[:500])
        return 2
    if not args.skip_build:
        for script in ("export.py", "generate.py", "build_site.py"):
            r = run([sys.executable, str(SCRIPTS / script)])
            print(r.stdout.strip().splitlines()[-1] if r.stdout.strip() else script)
        if run(["git", "status", "--porcelain"]).stdout.strip():
            print("refusing to deploy: the build changed tracked files; commit them first")
            return 2

    # gh-pages content is exactly website/ at its root, built from HEAD
    branch = "gh-pages-deploy"
    run(["git", "branch", "-D", branch], check=False)
    split = run(["git", "subtree", "split", "--prefix=website", "-b", branch])
    sha = split.stdout.strip().splitlines()[-1]
    head = run(["git", "rev-parse", "--short", "HEAD"]).stdout.strip()
    if args.dry_run:
        print(f"dry run: website/ at {head} splits to {sha}; would force-push {branch} -> gh-pages")
        run(["git", "branch", "-D", branch], check=False)
        return 0
    push = run(["git", "push", "--force", "origin", f"{branch}:refs/heads/gh-pages"])
    run(["git", "branch", "-D", branch], check=False)
    print(f"published {sha[:12]} (from main {head}) to gh-pages")
    print(push.stderr.strip().splitlines()[-1] if push.stderr.strip() else "")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
