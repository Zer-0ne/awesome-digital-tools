# Analytics

Measured numbers only. A figure without a source is written `null` with a reason — never invented.

| File | What it is |
|---|---|
| `BASELINE.md` | post-launch measured baseline (2026-12-28), what is not measurable yet and why |
| `report_<date>.md` / `.json` | output of `scripts/growth_report.py` — weekly (Mon) or monthly (1st) growth report with deltas |
| `visibility_<date>.json` | output of `scripts/measure_visibility.py` — GitHub stats, 14-day traffic, tracked search positions |
| `KEYWORDS.json` | tracked queries with real GitHub supply counts; no invented volumes |
| `AI_BENCHMARK_PROMPTS.json` | 120 realistic discovery prompts, 12 groups; sampled manually, never scraped |
| `VISIBILITY_REPORT.md` | narrative visibility notes |
| `GROWTH_90_DAY.md` | zero-budget 90-day plan with targets, cadence and success criteria |

## Commands

```bash
# weekly (Monday) — real GitHub + catalogue numbers, delta vs previous report
GH_TOKEN=… python3 scripts/measure_visibility.py
               python3 scripts/growth_report.py
# monthly (on the 1st)
               python3 scripts/growth_report.py --period monthly
# no network (catalogue vs previous report only)
               python3 scripts/growth_report.py --offline
```

`growth_report.py` uses only public GitHub endpoints plus (when the token has push access) the
repo traffic endpoints; it never posts anything, sets no cookies and adds no tracking script to the
site. GitHub search positions are approximate and lag behind repository changes.
