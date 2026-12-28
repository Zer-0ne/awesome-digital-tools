# Search-engine verification and indexing — owner steps

**Status 2026-12-28:** site live at <https://zer-0ne.github.io/awesome-digital-tools/>; sitemap
reachable (`/sitemap.xml`, 294 URLs, all 200); `robots.txt` allows crawling and points at the
sitemap. **Not verified** in Google Search Console or Bing Webmaster Tools — both need an owner
account. No indexing or ranking is claimed anywhere.

The site build already supports meta-tag verification through two optional environment variables
(no file changes needed):

| Variable | Emitted tag |
|---|---|
| `ADT_GOOGLE_SITE_VERIFICATION` | `<meta name="google-site-verification" content="…">` |
| `ADT_BING_SITE_VERIFICATION` | `<meta name="msvalidate.01" content="…">` |

They are read in `scripts/build_site.py` (`adt.GOOGLE_SITE_VERIFICATION`, `adt.BING_SITE_VERIFICATION`).

## Google Search Console (URL-prefix property — easiest, HTML-tag method)

1. Open <https://search.google.com/search-console> → **Add property** → **URL prefix** →
   `https://zer-0ne.github.io/awesome-digital-tools/`.
2. Choose **HTML tag** verification; copy the `content="…"` value.
3. Rebuild and redeploy with the token (locally or in the shell you deploy from):

```bash
ADT_GOOGLE_SITE_VERIFICATION='<token>' python3 scripts/export.py
ADT_GOOGLE_SITE_VERIFICATION='<token>' python3 scripts/generate.py
ADT_GOOGLE_SITE_VERIFICATION='<token>' python3 scripts/build_site.py
python3 scripts/deploy_pages.py --skip-build      # pushes website/ to gh-pages
```

   (A domain property would need a DNS TXT record on a domain you control; the project uses the
   `github.io` subdomain, so URL-prefix + HTML tag is the only route.)
4. Click **Verify**, then **Sitemaps** → submit `sitemap.xml`.
5. After a few days check **Pages** (indexed count), **Performance** (queries/impressions/clicks)
   and **Links** (top linking sites). Copy real numbers into `analytics/report_<date>.md` via
   `scripts/growth_report.py` once available — until then those fields stay `null`.

## Bing Webmaster Tools

- Fastest: <https://www.bing.com/webmasters> → **Import from Google Search Console** (after step 4).
- Independent: **Add site** → URL `https://zer-0ne.github.io/awesome-digital-tools/` → **HTML meta
  tag** → put the value in `ADT_BING_SITE_VERIFICATION` and rebuild/redeploy exactly as above →
  Verify → **Sitemaps** → submit `https://zer-0ne.github.io/awesome-digital-tools/sitemap.xml`.
- Do **not** use the old Google `/ping?sitemap=` endpoint (deprecated by Google in 2023).
  There is no general diff service needed: robots.txt + sitemap + GSC/Bing is the supported path.

## IndexNow (Bing, Yandex, Seznam, Naver) — supported by this static host

IndexNow needs a key file at the site root. `scripts/indexnow.py` writes it and submits URLs:

```bash
# 1) pick a key (8-128 letters/digits/hyphen) and write website/<key>.txt (preview mode: no POST)
INDEXNOW_KEY=$(python3 -c "import secrets;print(secrets.token_hex(16))")
INDEXNOW_KEY="$INDEXNOW_KEY" python3 scripts/indexnow.py
# 2) commit the public key file and deploy, so https://…/<key>.txt returns 200
git add "website/$INDEXNOW_KEY.txt" && git commit -m "seo: add IndexNow key file"   # via PR if main is protected
python3 scripts/deploy_pages.py --skip-build
# 3) once the key file is live, notify IndexNow
INDEXNOW_KEY="$INDEXNOW_KEY" python3 scripts/indexnow.py --send
```

The key file is public by design (it is not a credential). `deploy_pages.py` refuses to run on a
dirty tree, hence step 2 commits the key file. GitHub Actions secrets `ADT_GOOGLE_SITE_VERIFICATION`
/ `ADT_BING_SITE_VERIFICATION` are already referenced in `ci/workflows/pages.yml` for when the
workflows can be installed.

## What is not automatic yet

`pages.yml` (scheduled IndexNow ping, on-demand deploys) still needs a token with `workflow` scope
to install (see `BLOCKERS.md` B-12). Until then verification tokens have to be passed at build time
as shown above. GitHub Actions secrets `ADT_GOOGLE_SITE_VERIFICATION` / `ADT_BING_SITE_VERIFICATION`
are wired in `ci/workflows/pages.yml`, so once the workflows exist the same values can live there.
