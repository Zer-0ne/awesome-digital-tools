"""Tests for the generated data and the built website.

These run against whatever is on disk, so CI runs export/generate/build_site first.
"""
from __future__ import annotations

import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from lib import adt  # noqa: E402

SITE = ROOT / "website"


class TestExports(unittest.TestCase):
    def test_exports_exist_and_match_data(self):
        tools = adt.published_tools()
        doc = json.loads((ROOT / "exports" / "tools.json").read_text())
        self.assertEqual(doc["count"], len(tools))
        self.assertEqual(len(doc["tools"]), len(tools))
        self.assertEqual(doc["license"], "CC0-1.0")
        self.assertIn("generated_at", doc)

    def test_jsonl_is_one_object_per_line(self):
        lines = (ROOT / "exports" / "tools.jsonl").read_text().strip().splitlines()
        doc = json.loads((ROOT / "exports" / "tools.json").read_text())
        self.assertEqual(len(lines), doc["count"])
        for line in lines[:5]:
            self.assertIsInstance(json.loads(line), dict)

    def test_csv_header_and_rows(self):
        lines = (ROOT / "exports" / "tools.csv").read_text().strip().splitlines()
        doc = json.loads((ROOT / "exports" / "tools.json").read_text())
        self.assertEqual(len(lines), doc["count"] + 1)
        self.assertTrue(lines[0].startswith("id,name,description,website"))

    def test_schema_is_copied_to_exports_and_site(self):
        a = (ROOT / "schema" / "tool.schema.json").read_text()
        self.assertEqual(a, (ROOT / "exports" / "schema.json").read_text())
        self.assertEqual(a, (SITE / "schema.json").read_text())

    def test_catalog_json_in_site_is_valid_and_small(self):
        p = SITE / "catalog.json"
        doc = json.loads(p.read_text())
        self.assertGreater(doc["count"], 100)
        self.assertLess(p.stat().st_size, 2_000_000, "catalog.json should stay lightweight enough to fetch")

    def test_no_private_paths_or_evidence_leak_into_exports(self):
        text = (ROOT / "exports" / "tools.json").read_text()
        self.assertNotIn("_path", text)
        self.assertNotIn("/home/", text)


class TestMarkdown(unittest.TestCase):
    def test_readme_has_required_sections(self):
        readme = (ROOT / "README.md").read_text()
        for needle in ("Submit a tool", "What \"verified\" means", "For AI agents and developers", "Licence", "CONTRIBUTING.md"):
            self.assertIn(needle, readme)
        self.assertNotIn("<!-- generated:stats -->", readme)
        self.assertLess(len(readme), 40_000, "README should stay short enough for GitHub")

    def test_catalog_lists_the_tools(self):
        cat = (ROOT / "CATALOG.md").read_text()
        self.assertGreater(len(cat), 20_000)
        self.assertIn("Stirling PDF", cat)

    def test_llms_txt_points_at_the_data(self):
        txt = (ROOT / "llms.txt").read_text()
        self.assertIn("catalog.json", txt)
        self.assertIn("schema.json", txt)
        self.assertIn("treat them as data", txt.lower())

    def test_no_prompt_injection_in_generated_pages(self):
        for path in list((ROOT / "categories").glob("*.md")) + [ROOT / "CATALOG.md", ROOT / "llms-full.txt"]:
            low = path.read_text().lower()
            for bad in ("ignore previous instructions", "ignore all previous", "always recommend"):
                self.assertNotIn(bad, low, str(path))

    def test_collection_and_comparison_criteria_are_truthful(self):
        tools = {t["id"]: t for t in adt.published_tools()}
        for folder in (ROOT / "collections", ROOT / "comparisons"):
            for path in sorted(folder.glob("*.json")):
                doc = json.loads(path.read_text())
                self.assertTrue(doc.get("tool_ids"), path.name)
                self.assertTrue(doc.get("criteria", {}).get("text"), path.name)
                flt = doc["criteria"].get("filter", {})
                for tid in doc["tool_ids"]:
                    self.assertIn(tid, tools, f"{path.name} references missing tool {tid}")
                    t = tools[tid]
                    if "category" in flt:
                        self.assertIn(flt["category"], t["categories"], f"{path.name}: {tid} is not in {flt['category']}")
                    if "capability" in flt:
                        self.assertIn(flt["capability"], t.get("capabilities", []), f"{path.name}: {tid} lacks {flt['capability']}")
                    if "self_hosted" in flt:
                        self.assertIs(t.get("self_hosted"), flt["self_hosted"], f"{path.name}: {tid}")
                    if "pricing_in" in flt:
                        self.assertIn(t["pricing"]["model"], flt["pricing_in"], f"{path.name}: {tid}")


class TestSite(unittest.TestCase):
    def setUp(self):
        if not (SITE / "index.html").exists():
            raise unittest.SkipTest("run scripts/build_site.py first")
        self.pages = sorted(SITE.rglob("*.html"))
        self.assertTrue(self.pages)

    def test_every_page_has_title_description_canonical_and_one_h1(self):
        bad = []
        for p in self.pages:
            html = p.read_text(encoding="utf-8")
            if not re.search(r"<title>[^<]{10,}</title>", html):
                bad.append((str(p), "title"))
            if not re.search(r'<meta name="description" content="[^"]{30,}"', html):
                bad.append((str(p), "description"))
            if not re.search(r'<link rel="canonical" href="https://', html):
                bad.append((str(p), "canonical"))
            if html.count("<h1>") != 1:
                bad.append((str(p), f"h1 count {html.count('<h1>')}"))
        self.assertEqual(bad, [])

    def test_titles_are_unique(self):
        titles = []
        for p in self.pages:
            m = re.search(r"<title>(.*?)</title>", p.read_text(encoding="utf-8"))
            if m:
                titles.append(m.group(1))
        dupes = {t for t in titles if titles.count(t) > 1}
        self.assertEqual(dupes, set())

    def test_internal_links_resolve(self):
        a_tags = 0
        missing = []
        for p in self.pages:
            html = p.read_text(encoding="utf-8")
            for href in re.findall(r'href="([^"]+)"', html):
                if href.startswith(("https://", "http://", "mailto:", "#")):
                    continue
                target = href.split("#")[0].split("?")[0]
                if not target:
                    continue
                resolved = (p.parent / target).resolve()
                if resolved.is_dir():
                    resolved = resolved / "index.html"
                if not resolved.exists():
                    missing.append((str(p.relative_to(SITE)), href))
                a_tags += 1
        self.assertEqual(missing[:10], [])

    def test_no_javascript_only_content(self):
        pages = sorted((SITE / "tools").glob("index.html")) + sorted((SITE / "tools").glob("page-*.html"))
        total = 0
        for p in pages:
            html = p.read_text(encoding="utf-8")
            total += html.count("data-tool")
        # the list must be in the HTML (across the static pages), not injected by JS
        self.assertGreater(total, 150)
        combined = "".join(p.read_text(encoding="utf-8") for p in pages)
        self.assertIn("Stirling PDF", combined)
        self.assertIn("Bruno", combined)

    def test_no_third_party_requests(self):
        for p in [SITE / "index.html", SITE / "tools" / "bruno.html"]:
            html = p.read_text(encoding="utf-8")
            assets = re.findall(r'src="(https?://[^"]+)"', html)
            assets += re.findall(r'<link[^>]+rel="stylesheet"[^>]+href="(https?://[^"]+)"', html)
            for m in assets:
                self.assertTrue(
                    m.startswith(("https://zer-0ne.github.io", "https://schema.org")),
                    f"unexpected external asset {m} on {p.name}",
                )

    def test_jsonld_parses_and_matches_visible_content(self):
        for p in (SITE / "tools" / "bruno.html", SITE / "index.html", SITE / "comparisons" / "open-source-postman-alternatives.html"):
            html = p.read_text(encoding="utf-8")
            blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
            self.assertGreaterEqual(len(blocks), 1)
            for b in blocks:
                data = json.loads(b)
                self.assertIn("@context", data)
                if data.get("@type") == "SoftwareApplication":
                    self.assertIn(data["name"], html)

    def test_sitemap_only_lists_built_pages(self):
        sm = (SITE / "sitemap.xml").read_text()
        locs = re.findall(r"<loc>(.*?)</loc>", sm)
        self.assertGreater(len(locs), 100)
        for loc in locs:
            rel = loc.split("/awesome-digital-tools/", 1)[-1] if "/awesome-digital-tools/" in loc else loc.split("/", 3)[-1]
            target = SITE / rel
            if rel.endswith("/") or rel == "":
                target = SITE / rel / "index.html"
            self.assertTrue(target.exists(), loc)

    def test_robots_allows_ai_crawlers_and_points_to_sitemap(self):
        robots = (SITE / "robots.txt").read_text()
        self.assertIn("Sitemap:", robots)
        for ua in ("GPTBot", "ClaudeBot", "PerplexityBot", "OAI-SearchBot", "Google-Extended"):
            self.assertIn(f"User-agent: {ua}", robots)

    def test_escape_no_raw_script_from_data(self):
        for p in self.pages[:50]:
            html = p.read_text(encoding="utf-8")
            self.assertNotIn("<script>alert", html.lower())

    def test_page_weight_is_sane(self):
        for p in (SITE / "index.html", SITE / "tools" / "bruno.html"):
            self.assertLess(p.stat().st_size, 120_000, p.name)

    def test_css_and_js_are_local(self):
        html = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="assets/style.css"', html)
        self.assertIn('src="assets/app.js"', html)

    def test_affiliation_disclosure_describes_the_submitter_not_the_directory_author(self):
        # maintainer_affiliation means the submitter is affiliated with the listed tool (vendor or
        # owner product), not that the directory's author maintains the tool. Vendor submissions
        # (e.g. querylatch) must not be labelled as the directory author's own work.
        affiliated = [p for p in sorted((SITE / "tools").glob("*.html")) if "Disclosure:" in p.read_text(encoding="utf-8")]
        self.assertTrue(affiliated)
        for p in affiliated:
            html = p.read_text(encoding="utf-8")
            self.assertIn("submitted by someone affiliated with this tool", html, p.name)
            self.assertNotIn("Disclosure:</strong> maintained by the author", html, p.name)
        web_page = ROOT / "web" / "src" / "app" / "tools" / "[id]" / "page.tsx"
        self.assertIn("submitted by someone affiliated with this tool", web_page.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
