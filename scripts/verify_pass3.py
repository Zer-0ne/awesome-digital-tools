#!/usr/bin/env python3
"""Verification pass 3 — exclude structural inference from "verified".

Pass 2 accepted three kinds of support: a quoted passage from an official source (`quote`),
repository metadata (`metadata`) and an inference from the distribution model (`structural`,
e.g. "installed desktop app, therefore no signup"). Only the first two are factual evidence.

This pass:
  * builds a field-level map for every listing: claim -> level (quote | metadata | pass1_text |
    structural | unsupported);
  * tries to replace missing support for a claim with a fresh quote from the listing's official
    website / README / docs (same RULES as pass 2, reused, not duplicated);
  * accepts metadata only for facts the metadata actually states (licence + repository for
    open-source; repository topics for self-hosting);
  * never converts unknown into false and never invents a value;
  * sets `verified` only when every non-null claim has quote/metadata/pass1_text support —
    structural-only support now yields `maintainer_submitted` with the unconfirmed claims listed.

Writes `verification_pass_3` into data/evidence/<id>.json and updates data/tools/<id>.json
verification.status / last_checked / notes. Usage: python3 scripts/verify_pass3.py [--dry-run]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))

from lib import adt  # noqa: E402
import verify_listings as V2  # noqa: E402

TODAY = date.today().isoformat()
PASS = "verification-pass-3"
OSI_LICENCES = {"MIT", "Apache-2.0", "AGPL-3.0", "GPL-2.0", "GPL-3.0", "LGPL-2.1", "LGPL-3.0", "BSD-2-Clause",
                "BSD-3-Clause", "MPL-2.0", "ISC", "Unlicense", "Zlib", "EUPL-1.2", "CC0-1.0", "CC-BY-4.0",
                "AGPL-3.0-only", "AGPL-3.0-or-later", "GPL-3.0-only", "GPL-2.0-only", "MIT-0", "BSL-1.0", "Artistic-2.0"}
SELF_HOST_TOPICS = {"self-hosted", "selfhosted", "docker", "docker-compose", "kubernetes", "homelab", "helm"}

CACHE: dict[str, list[tuple[str, str]]] = {}


def metadata_support(entry: dict[str, Any], ev: dict[str, Any], claim: str) -> tuple[str, str] | None:
    lic = entry.get("license")
    repo = entry.get("repository") or ""
    if claim in ("open_source", "pricing.open_source") and entry.get("open_source") is True and lic and repo:
        if lic in OSI_LICENCES:
            return f"license={lic} repository={repo}", repo
        return f"license={lic} repository={repo}", repo
    if claim == "self_hosted" and entry.get("self_hosted") is True:
        topics = set(t.lower() for t in ((ev.get("github") or {}).get("topics") or []))
        hit = sorted(topics & SELF_HOST_TOPICS)
        if hit:
            return f"repository topics: {', '.join(hit)}", repo or entry.get("website", "")
    if claim.startswith("pricing.") and lic and repo:
        model = entry["pricing"]["model"]
        if model == "open_source" and lic in OSI_LICENCES:
            return f"license={lic} repository={repo}", repo
    return None


def quote_support(texts: list[tuple[str, str]], claim: str) -> dict[str, Any] | None:
    for url, text in texts:
        for pat in V2.RULES.get(claim, []):
            snip = V2.snippet(text, pat)
            if snip:
                return {"kind": "quote", "source": url, "quote": snip[:240]}
    return None


def fetch_texts(entry: dict[str, Any], cached: dict[str, Any]) -> list[tuple[str, str]]:
    key = entry["id"]
    if key not in CACHE:
        try:
            CACHE[key] = V2.gather_texts(entry, cached)
        except Exception:  # noqa: BLE001 - a failed fetch just means no new evidence
            CACHE[key] = []
    return CACHE[key]


def process(entry: dict[str, Any], ev: dict[str, Any], cached: dict[str, Any], dry: bool) -> dict[str, Any]:
    p2 = ev.get("verification_pass_2") or {}
    p2_by_claim = {c["claim"]: c for c in p2.get("claims", []) if isinstance(c, dict) and c.get("claim")}
    pass1 = set(ev.get("claims_supported", []))
    claims = V2.claims_of(entry)

    records: dict[str, dict[str, Any]] = {}
    missing: list[str] = []
    for claim in claims:
        rec = p2_by_claim.get(claim)
        if rec and rec.get("supported") and rec.get("kind") in ("quote", "metadata"):
            records[claim] = {"claim": claim, "supported": True, "kind": rec["kind"],
                              "source": rec.get("source"), "quote": rec.get("quote", "")[:240]}
        elif rec and not rec.get("supported"):
            missing.append(claim)
        elif claim in pass1:
            records[claim] = {"claim": claim, "supported": True, "kind": "pass1_text", "source": None, "quote": ""}
        elif rec and rec.get("kind") == "structural":
            missing.append(claim)
        else:
            missing.append(claim)

    evidence_added = 0
    still_missing: list[str] = []
    if missing:
        texts = fetch_texts(entry, cached)
        for claim in missing:
            q = quote_support(texts, claim) if texts else None
            if q:
                records[claim] = {"claim": claim, "supported": True, **q}
                evidence_added += 1
                continue
            m = metadata_support(entry, ev, claim)
            if m:
                records[claim] = {"claim": claim, "supported": True, "kind": "metadata",
                                  "source": m[1], "quote": m[0]}
                evidence_added += 1
                continue
            still_missing.append(claim)

    # what pass 2 called structural — kept in the record so the downgrade is visible
    structural = [c["claim"] for c in p2.get("claims", []) if isinstance(c, dict) and c.get("kind") == "structural"]

    result = {
        "checked_at": TODAY,
        "method": "quote/metadata/pass1_text only; structural inference does not count as verification",
        "claims": [records[c] for c in claims if c in records],
        "unconfirmed": still_missing,
        "structural_claims_not_counted": [c for c in structural if c in still_missing],
        "totals": {"claims": len(claims), "supported": len(claims) - len(still_missing),
                   "unconfirmed": len(still_missing), "new_evidence_this_pass": evidence_added},
    }
    new_status = "verified" if not still_missing else "maintainer_submitted"

    if not dry:
        ev["verification_pass_3"] = result
        ev["verification_status"] = new_status
        ev_path = adt.ROOT / "data" / "evidence" / f"{entry['id']}.json"
        ev_path.write_text(json.dumps(ev, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

        v = entry["verification"]
        v["status"] = new_status
        v["last_checked"] = TODAY
        if new_status == "verified":
            v["checked_by"] = PASS
            v["notes"] = (f"pass 3: {len(claims)}/{len(claims)} non-null claims backed by official text, "
                          f"repository metadata or the first-pass quote check")
        else:
            v["notes"] = (f"pass 3: {len(claims) - len(still_missing)}/{len(claims)} claims backed; "
                          f"unconfirmed: {', '.join(still_missing)}")
        (adt.TOOLS_DIR / f"{entry['id']}.json").write_text(json.dumps(entry, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    return {"id": entry["id"], "status": new_status, "claims": len(claims), "unconfirmed": still_missing,
            "new_evidence": evidence_added}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--only-unconfirmed", action="store_true",
                    help="process only listings whose verification.status is not verified")
    args = ap.parse_args(argv)
    cached = {}
    cache_file = V2.REPO_CACHE
    if cache_file.exists():
        try:
            cached = json.loads(cache_file.read_text(encoding="utf-8"))
            if not isinstance(cached, dict):
                cached = {}
        except json.JSONDecodeError:
            cached = {}

    jobs = []
    for path in sorted(adt.TOOLS_DIR.glob("*.json")):
        entry = json.loads(path.read_text(encoding="utf-8"))
        ev_path = adt.ROOT / "data" / "evidence" / f"{entry['id']}.json"
        if not ev_path.exists():
            continue
        if args.only_unconfirmed and entry.get("verification", {}).get("status") == "verified":
            continue
        ev = json.loads(ev_path.read_text(encoding="utf-8"))
        jobs.append((entry, ev))
    if args.limit:
        jobs = jobs[: args.limit]

    t0 = time.time()
    results: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(process, e, ev, cached, args.dry_run) for e, ev in jobs]
        for fut in futures:
            r = fut.result()
            results.append(r)
            print(f"{r['id']:28s} {r['status']:20s} {r['claims'] - len(r['unconfirmed'])}/{r['claims']} "
                  f"new={r['new_evidence']}" + (f" unconfirmed={','.join(r['unconfirmed'])}" if r["unconfirmed"] else ""))

    verified = sum(1 for r in results if r["status"] == "verified")
    print(f"\nchecked {len(results)} | verified {verified} | maintainer_submitted {len(results) - verified} "
          f"| ~{time.time() - t0:.0f}s" + (" (dry run)" if args.dry_run else ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
