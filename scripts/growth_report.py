#!/usr/bin/env python3
"""Weekly / monthly organic-growth report — measured numbers only.

Reads public GitHub stats (and traffic when a push-capable token is present) plus the local
catalogue, compares with the previous report, and writes `analytics/report_<date>.{json,md}`.
Every field that cannot be measured is written as `null` with a reason — never as 0 or a guess.

Usage:
  python3 scripts/growth_report.py                       # today, weekly
  python3 scripts/growth_report.py --period monthly
  python3 scripts/growth_report.py --date 2027-01-04 --offline   # catalogue + previous data only

Run it weekly (Monday) after `python3 scripts/measure_visibility.py`; monthly on the 1st.
No network writes, no tracking scripts, no paid services.
"""
from __future__ import annotations

import argparse
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANALYTICS = ROOT / "analytics"
REPO = "Zer-0ne/awesome-digital-tools"
API = "https://api.github.com"

QUERIES = [
    "awesome digital tools",
    "awesome digital tools in:name",
    "digital tools directory",
    "awesome free tools",
    "self-hosted software list",
    "agent tools directory",
    "mcp server directory",
    "open source alternatives",
]


def gh(path: str, token: str, accept: str = "application/vnd.github+json"):
    headers = {"Accept": accept, "User-Agent": "adt-growth-report", "X-GitHub-Api-Version": "2022-11-28"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(API + path, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw, link = r.read(), r.headers.get("Link", "")
        return (json.loads(raw) if accept.endswith("json") else raw.decode("utf-8", "replace")), link
    except urllib.error.HTTPError as exc:
        return {"_error": f"http {exc.code}"}, ""
    except Exception as exc:  # noqa: BLE001 - offline / rate limit must not kill the report
        return {"_error": type(exc).__name__}, ""


def last_page(link: str) -> int | None:
    for part in link.split(","):
        if 'rel="last"' in part and "page=" in part:
            try:
                return int(part.split("page=")[1].split(">")[0])
            except ValueError:
                return None
    return None


def github_metrics(token: str) -> tuple[dict, dict]:
    m: dict = {}
    notes: dict = {}
    repo, _ = gh(f"/repos/{REPO}", token)
    if "_error" in repo:
        return {"_error": repo["_error"]}, notes
    m["stars"] = repo.get("stargazers_count")
    m["forks"] = repo.get("forks_count")
    m["watchers_subscribers"] = repo.get("subscribers_count")
    m["open_issues_and_prs"] = repo.get("open_issues_count")
    m["pushed_at"] = repo.get("pushed_at")
    m["created_at"] = repo.get("created_at")
    m["homepage"] = repo.get("homepage")
    m["topics"] = repo.get("topics") or []

    contribs, link = gh("/repos/%s/contributors?per_page=1&anon=0" % REPO, token)
    m["contributors"] = last_page(link) if link else (len(contribs) if isinstance(contribs, list) else None)

    rel, _ = gh(f"/repos/{REPO}/releases?per_page=1", token)
    m["latest_release"] = rel[0].get("tag_name") if isinstance(rel, list) and rel else None

    merged, link = gh(f"/repos/{REPO}/pulls?state=closed&per_page=1", token)
    m["merged_prs"] = (last_page(link) or (len(merged) if isinstance(merged, list) else None)) if not isinstance(merged, dict) else None

    issues, link = gh(f"/repos/{REPO}/issues?state=all&labels=submission&per_page=100", token)
    if isinstance(issues, list):
        opened = [i for i in issues if "pull_request" not in i]
        m["submissions_total"] = last_page(link) if link else len(opened)
        m["submissions_open"] = sum(1 for i in opened if i.get("state") == "open")
        m["submissions_closed"] = sum(1 for i in opened if i.get("state") == "closed")
        waits = []
        for i in opened:
            comments, _ = gh(f"/repos/{REPO}/issues/{i['number']}/comments?per_page=1", token)
            if isinstance(comments, list) and comments and i.get("created_at"):
                from datetime import datetime
                c = datetime.fromisoformat(comments[0]["created_at"].replace("Z", "+00:00"))
                t = datetime.fromisoformat(i["created_at"].replace("Z", "+00:00"))
                waits.append((c - t).total_seconds() / 3600)
        m["median_first_response_hours"] = round(sorted(waits)[len(waits) // 2], 1) if waits else None
        notes["submissions"] = "issue-form submissions (label: submission); issue count capped at 100 per page"
    else:
        m.update(submissions_total=None, submissions_open=None, submissions_closed=None,
                 median_first_response_hours=None)
        notes["submissions"] = issues.get("_error", "unavailable")

    # traffic needs push access on the repo; treat failure as not-measured, not zero
    views, _ = gh(f"/repos/{REPO}/traffic/views?per_page=1", token)
    clones, _ = gh(f"/repos/{REPO}/traffic/clones?per_page=1", token)
    refs, _ = gh(f"/repos/{REPO}/traffic/referrers", token)
    paths, _ = gh(f"/repos/{REPO}/traffic/popular/paths", token)
    if isinstance(views, dict) and "_error" not in views:
        m["views_14d"] = views.get("count")
        m["views_14d_uniques"] = views.get("uniques")
        m["clones_14d"] = clones.get("count") if isinstance(clones, dict) else None
        m["referring_sites"] = [{"referrer": r.get("referrer"), "views": r.get("count")}
                                for r in (refs if isinstance(refs, list) else [])][:20]
        m["top_paths"] = [{"path": p.get("path"), "views": p.get("count")} for p in
                          (paths if isinstance(paths, list) else [])][:10]
    else:
        for k in ("views_14d", "views_14d_uniques", "clones_14d", "referring_sites", "top_paths"):
            m[k] = None
        notes["traffic"] = f"not measured ({views.get('_error', 'no token/permission')}) — needs a push-capable token"

    positions = []
    for q in QUERIES:
        data, _ = gh("/search/repositories?q=" + urllib.parse.quote(q) + "&per_page=100", token)
        if "_error" in data:
            positions.append({"query": q, "position": None, "total_count": None, "error": data["_error"]})
            continue
        items = data.get("items", [])
        pos = next((i + 1 for i, it in enumerate(items) if it.get("full_name", "").lower() == REPO.lower()), None)
        positions.append({"query": q, "position": pos, "total_count": data.get("total_count")})
    m["github_search"] = positions
    return m, notes


def catalog_metrics() -> dict:
    tools = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((ROOT / "data" / "tools").glob("*.json"))]
    by_status: dict[str, int] = {}
    unconfirmed_by_field: dict[str, int] = {}
    unconfirmed_listings = 0
    unmaintained = 0
    for t in tools:
        st = t.get("verification", {}).get("status", "unknown")
        by_status[st] = by_status.get(st, 0) + 1
        if t.get("status") == "unmaintained":
            unmaintained += 1
    for p in sorted((ROOT / "data" / "evidence").glob("*.json")):
        ev = json.loads(p.read_text(encoding="utf-8"))
        unc = (ev.get("verification_pass_3") or {}).get("unconfirmed") or []
        if unc:
            unconfirmed_listings += 1
        for c in unc:
            unconfirmed_by_field[c] = unconfirmed_by_field.get(c, 0) + 1
    cats = json.loads((ROOT / "data" / "categories.json").read_text(encoding="utf-8"))
    cat_list = cats.get("categories", cats) if isinstance(cats, dict) else cats
    used = {t["categories"][0] for t in tools if t.get("categories")}
    pages = len(list((ROOT / "website").rglob("*.html")))
    candidates = len(list((ROOT / "data" / "candidates").glob("*.json")))
    return {
        "listings": len(tools),
        "by_status": by_status,
        "unmaintained": unmaintained,
        "verification_coverage_pct": round(100 * by_status.get("verified", 0) / len(tools), 1) if tools else None,
        "unconfirmed_claims": sum(unconfirmed_by_field.values()),
        "listings_with_unconfirmed_claims": unconfirmed_listings,
        "unconfirmed_by_field": dict(sorted(unconfirmed_by_field.items(), key=lambda kv: -kv[1])),
        "categories_defined": len(cat_list),
        "categories_used": len(used),
        "candidates_held": candidates,
        "site_pages": pages,
    }


def previous_report(day: str) -> dict | None:
    files = sorted(p for p in ANALYTICS.glob("report_*.json") if p.stem.split("_")[1] < day)
    if not files:
        return None
    try:
        return json.loads(files[-1].read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return None


def flat(d: dict, prefix: str = "") -> dict:
    out = {}
    for k, v in d.items():
        if isinstance(v, dict):
            out.update(flat(v, prefix + k + "."))
        elif isinstance(v, (int, float)) and not isinstance(v, bool):
            out[prefix + k] = v
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--date", default=date.today().isoformat())
    ap.add_argument("--period", choices=["weekly", "monthly"], default="weekly")
    ap.add_argument("--offline", action="store_true", help="skip GitHub; catalogue metrics only")
    args = ap.parse_args(argv)
    token = os.environ.get("GH_TOKEN") or os.environ.get("GH_API_KEY") or ""
    notes: dict = {}
    github: dict = {}
    if not args.offline:
        github, notes = github_metrics(token)
    else:
        notes["github"] = "skipped (--offline)"

    prompts_file = ANALYTICS / "AI_BENCHMARK_PROMPTS.json"
    prompts = json.loads(prompts_file.read_text(encoding="utf-8")) if prompts_file.exists() else {}
    ai = {"prompts_total": prompts.get("count"), "prompts_sampled": 0,
          "note": "AI consumer answers are non-deterministic and not scraped; sample manually and store dated raw answers"}
    prev = previous_report(args.date)
    cur = {"date": args.date, "period": args.period, "github": github, "catalog": catalog_metrics(),
           "ai_discovery": ai, "search_engines": {"impressions": None, "clicks": None, "indexed_pages": None,
                                                   "note": "Google Search Console / Bing Webmaster have no authorised access yet"},
           "notes": notes}
    deltas = {}
    if prev:
        a, b = flat(prev.get("github", {})), flat(github)
        for k in sorted(set(a) & set(b)):
            if b[k] != a[k]:
                deltas[k] = {"before": a[k], "after": b[k], "change": round(b[k] - a[k], 1) if isinstance(b[k], (int, float)) else None}
        for k in ("listings", "verification_coverage_pct", "unconfirmed_claims", "site_pages"):
            pv, cv = prev.get("catalog", {}).get(k), cur["catalog"].get(k)
            if pv is not None and cv is not None and pv != cv:
                deltas["catalog." + k] = {"before": pv, "after": cv, "change": round(cv - pv, 1)}

    (ANALYTICS / f"report_{args.date}.json").write_text(json.dumps(cur, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    def row(label, value):
        return f"| {label} | {value if value is not None else 'null (not measurable)'} |"

    g, c = github, cur["catalog"]
    md = [f"# Growth report — {args.period}, {args.date}", "",
          "Measured numbers only. `null` means not measurable yet (reason in the notes). Targets live in",
          "`analytics/BASELINE.md` and `research/GROWTH_OPPORTUNITIES.md` §5 — they are goals, not forecasts.", "",
          "## Repository", "", "| Metric | Value |", "|---|---|",
          row("Stars", g.get("stars")), row("Forks", g.get("forks")),
          row("Watchers (subscribers)", g.get("watchers_subscribers")), row("Contributors", g.get("contributors")),
          row("Open issues + PRs", g.get("open_issues_and_prs")), row("Merged pull requests", g.get("merged_prs")),
          row("Latest release", g.get("latest_release")), row("Homepage", g.get("homepage")),
          row("Views (14 d, unique)", f"{g.get('views_14d')} ({g.get('views_14d_uniques')})" if g.get("views_14d") is not None else None),
          row("Clones (14 d)", g.get("clones_14d")), "",
          "## Catalogue", "", "| Metric | Value |", "|---|---|",
          row("Published listings", c["listings"]), row("Verified", c["by_status"].get("verified")),
          row("Maintainer-submitted", c["by_status"].get("maintainer_submitted")),
          row("Unmaintained (archived upstream)", c["unmaintained"]),
          row("Verification coverage", f"{c['verification_coverage_pct']}%"),
          row("Unconfirmed claims", f"{c['unconfirmed_claims']} across {c['listings_with_unconfirmed_claims']} listings"),
          row("Candidates held back", c["candidates_held"]),
          row("Categories defined / used", f"{c['categories_defined']} / {c['categories_used']}"),
          row("HTML pages built (incl. 404)", c["site_pages"]), ""]
    if c["unconfirmed_by_field"]:
        md += ["Unconfirmed claims by field: " + ", ".join(f"`{k}` {v}" for k, v in c["unconfirmed_by_field"].items()), ""]
    md += ["## GitHub search positions (public API)", "", "| Query | Position | Repos matched |", "|---|---:|---:|"]
    for p in g.get("github_search", []) or []:
        md.append(f"| {p['query']} | {p['position'] if p.get('position') else '—'} | {p.get('total_count') or '—'} |")
    md += ["", "_Search results lag repository changes and are approximate. Positions are for the authenticated"
           " or anonymous API view; check with both when it matters._", ""]
    if g.get("referring_sites") is not None:
        md += ["## Referring sites (14 d)", "", "| Referrer | Views |", "|---|---:|"]
        md += [f"| {r['referrer']} | {r['views']} |" for r in g["referring_sites"]] or ["| — | — |"]
        md.append("")
    md += ["## Submissions", "",
           row("Submissions received", g.get("submissions_total")), row("Open", g.get("submissions_open")),
           row("Closed", g.get("submissions_closed")),
           row("Median time to first response (h)", g.get("median_first_response_hours")),
           row("Acceptance rate", None), ""]
    md += ["## Not measurable yet", "",
           "| Metric | Why |", "|---|---|",
           "| Search impressions / clicks / indexed pages | Google Search Console and Bing Webmaster Tools need owner verification (see `docs/SEARCH_ENGINE_VERIFICATION.md`) |",
           "| Organic backlinks | no backlink dataset; Search Console links report after verification |",
           "| AI discovery visibility | consumer AI answers are non-deterministic and not scraped; sample the 120 prompts in `analytics/AI_BENCHMARK_PROMPTS.json` manually |",
           "| MCP usage | stdio server, not published; no telemetry by design |", ""]
    if deltas:
        md += ["## Changes since last report", "", "| Metric | Before | After | Change |", "|---|---:|---:|---:|"]
        md += [f"| {k} | {v['before']} | {v['after']} | {v['change'] if v['change'] is not None else ''} |" for k, v in deltas.items()]
        md.append("")
    else:
        md += ["## Changes since last report", "", "No previous report to compare.", ""]
    if notes:
        md += ["## Notes", ""] + [f"- **{k}**: {v}" for k, v in notes.items()] + [""]
    (ANALYTICS / f"report_{args.date}.md").write_text("\n".join(md), encoding="utf-8")
    print(f"wrote analytics/report_{args.date}.json and .md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
