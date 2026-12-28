# Distribution register — opportunities, rules, drafts

**Prepared 2026-12-28.** Nothing has been submitted, posted or emailed. Every row needs explicit
owner approval before action; re-read each community's rules on the day of posting (rules change
and often sit in sidebars/wikis). Status values: `prepared` (draft ready), `needs-account`,
`not-eligible`, `low-priority`, `needs-approval`.

| # | Platform | URL | Submission / action URL | Cost | Fit | Eligibility & current rules (as read) | Benefit | Status | Draft |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Google Search Console | https://search.google.com/search-console | URL-prefix property + HTML meta, submit sitemap | free | High | Owner account; no cost; sitemap URL `sitemap.xml` | Indexing, queries/impressions, link data | needs-account | `docs/SEARCH_ENGINE_VERIFICATION.md` |
| 2 | Bing Webmaster Tools | https://www.bing.com/webmasters | Import from GSC or meta tag + sitemap | free | High | Owner account | Bing/DuckDuckGo index surface | needs-account | `docs/SEARCH_ENGINE_VERIFICATION.md` |
| 3 | IndexNow | https://www.indexnow.org | API POST from `scripts/indexnow.py` | free | Medium | Key file hosted at site root (static host OK) | Fast Bing/Yandex URL notification | needs-approval | `docs/SEARCH_ENGINE_VERIFICATION.md` |
| 4 | Official MCP Registry | https://registry.modelcontextprotocol.io | `mcp-publisher publish` | free | High | Preview; needs PyPI package + `mcp-name` line (already prepared) and GitHub namespace login | Agent/MCP client discovery | needs-approval | `mcp-server/registry.md` |
| 5 | Glama MCP directory | https://glama.ai/mcp/servers | Claim listing via GitHub login | free | High | Indexes public repos; repo is public | MCP directory surface | needs-approval | `mcp-server/glama.json` + `registry.md` |
| 6 | PulseMCP | https://www.pulsemcp.com | Submit / mirrors official registry | free | Medium | Public server metadata | MCP discovery | needs-approval | after Official Registry entry |
| 7 | Smithery | https://smithery.ai | Submit via GitHub repo | free | Medium | Public repo; builds container from repo | MCP install surface | needs-approval | `mcp-server/README.md` |
| 8 | punkpeye/awesome-mcp-servers | https://github.com/punkpeye/awesome-mcp-servers | Pull request adding one line | free | High | Open-source MCP servers only; follow their contribution format | Targeted MCP audience + backlink | needs-approval | `docs/community/awesome-mcp-servers-pr.md` |
| 9 | sindresorhus/awesome | https://github.com/sindresorhus/awesome | PR to Miscellaneous after ≥3 months of project history | free | Medium | Quality bar; requires mature list; don't submit early | High-authority backlink | low-priority | `docs/community/awesome-list-submission.md` |
| 10 | Hugging Face Datasets | https://huggingface.co/datasets | Dataset repo + card (CC0 data) | free | High | Open dataset licence — exports are CC0; card yaml required | Dataset reuse + AI training/search surface + backlink | needs-approval | `docs/community/huggingface-dataset-card.md` |
| 11 | Dev.to | https://dev.to/new | Article: "204 tools, one JSON file per tool" | free | High | Technical posts welcome; no pure promotion; original text only | Developer traffic, durable SEO content | needs-approval | `docs/community/devto-post.md` |
| 12 | Hashnode | https://hashnode.com | Article cross-post with canonical back to Dev.to | free | Medium | Self-published; tag `opensource`, `mcp` | Second audience | needs-approval | reuse Dev.to draft with canonical link |
| 13 | r/selfhosted | https://www.reddit.com/r/selfhosted | Weekly New Project Megathread (project <3 months) | free | Medium | Under-3-month projects only in megathread; Wednesday tool posts allowed; flair + disclosure mandatory | Targeted self-hosters | needs-approval | `docs/community/reddit-selfhosted-megathread.md` |
| 14 | r/coolgithubprojects | https://www.reddit.com/r/coolgithubprojects | Link post | free | Medium | Sidebar rules: GitHub-hosted project, disclose author | Small but exact audience | needs-approval | short post in `docs/community/README.md` |
| 15 | Hacker News | https://news.ycombinator.com | Regular submission (no Show HN — lists excluded) | free | Low–Medium | Only worth it with a real engineering story; no vote soliciting; no AI-generated prose | Burst traffic if it lands | low-priority | `docs/community/hn-submission.md` |
| 16 | Product Hunt | https://www.producthunt.com/posts/new | Launch page + maker comment | free | Low | Directory is a weak "try it now" product; competitive feed | Weak for dev-tool directory | low-priority | `docs/community/product-hunt.md` |
| 17 | Indie Hackers | https://www.indiehackers.com | Milestone/story post | free | Medium | Narrative posts, not link drops | Founder audience | needs-approval | `docs/community/indiehackers-post.md` |
| 18 | Newsletters (5–8 curated) | — | One-paragraph plain-text pitch | free | Medium | Each has its own submission address/rules; no spam lists | Editorial backlinks | needs-approval | `docs/community/newsletter-pitch.md` |
| 19 | AlternativeTo / SaaSHub | https://alternativeto.net / https://www.saashub.com | Add software/list only where a *tool* listing is possible | free | Low | These list software, not directories; our listings are separate; not a fit for the directory itself | — | not-eligible | — |
| 20 | awesome-selfhosted | https://github.com/awesome-selfhosted/awesome-selfhosted | PR | free | Low | Only self-hostable apps — a directory is not eligible | — | not-eligible | — |

## Priority order when approved

1. GSC + Bing (owner account) — without them nothing else can be measured.
2. MCP: PyPI package → Official Registry → Glama claim → awesome-mcp-servers PR.
3. Hugging Face dataset mirror of the CC0 exports.
4. One technical post (Dev.to, hand-written) and one newsletter round (3–5 addresses, personalised).
5. r/selfhosted megathread + r/coolgithubprojects after 2–3 weeks of repo history.
6. HN/PH/awesome-list only if there is a genuine release story.

## Rules that apply to every channel

No paid promotion, no vote solicitation or fake stars, no sockpuppets, no duplicated posts across
many directories at once, no automated PRs, no backlink schemes, always disclose authorship, and
never post a claim (`#1`, "indexed in Google", "featured") that is not verified.
