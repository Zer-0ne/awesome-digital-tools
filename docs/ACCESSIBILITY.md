# Accessibility review

Automated checks plus a keyboard and no-JavaScript pass on the last local build (2026-12-28, after
the remediation). This is not a screen-reader audit; the limits are listed at the end.

## axe-core (WCAG 2.2 A/AA + best-practice rules)

`python3 scripts/a11y_check.py` — axe-core 4.14.1, Chromium, 17 pages × 2 colour schemes (34 renders).

- **Result: 0 violations on all 34 renders.**
- Raw: `reports/a11y-axe.json` (regenerate; not committed).

## Layout and interaction checks

`python3 scripts/screenshot_site.py` — 15 screenshots (written to a git-ignored `assets/screenshots/`; not published) (Chromium, light/dark, 390/1280/2560 px):
0 console errors, one H1 per page, parseable JSON-LD, **no document-level horizontal overflow**.

Independent audit script (11 widths 320 → 2560 × 13 pages = 143 combinations): **document
`scrollWidth` never exceeds the viewport**; elements that extend past the viewport are the off-screen
skip link and code blocks/captions inside their own scroll containers. CLS after client-side filter
render: 0.0004.

## What was fixed in the remediation

| Audit finding | Fix | Verified by |
|---|---|---|
| No theme control on mobile (toggle was inside the desktop-only nav) | the mobile panel now contains its own `js-theme-toggle` button, same behaviour and label | 390 px Playwright: one visible toggle, clicking sets `data-theme="dark"` |
| Mobile menu required JavaScript | the menu is now a native `<details>`/`<summary>` disclosure; JS only adds Escape-to-close and click-outside-to-close | JS-disabled Chromium: click "Menu" → `#mobile-nav` visible |
| Touch targets under 24 px (`.more` links 21 px, home category links 20 px) | `.more`, category links, panel title links and mobile nav rows are now ≥44 px; pagination controls 40 px | touch-target probe at 390 px: **0 undersized targets** on home, tools, tool page and category page |
| `docs/ACCESSIBILITY.md` claimed filters work without JavaScript | corrected: the listing and pagination are HTML-only, **search and filters need JavaScript**; the page copy says so | no-JS `/tools/?q=pdf` shows 204 tools / page 1 |

## What is implemented

- Skip link, landmarks, `aria-current` on nav/breadcrumb/pagination; visible `:focus-visible`
  box-shadow ring on every interactive element.
- `<details>` menu with 44 px summary, `aria-controls`, Escape closes and returns focus.
- Theme: system preference by default, toggle with `aria-pressed`, label updates; the choice is
  stored in `localStorage`. Both desktop and mobile expose a control.
- Forms: labels on every input; result count and empty state announced with `aria-live="polite"`;
  the empty state names the next action; a failed `fetch` shows an inline error and the server-rendered
  list stays usable.
- Tables: caption and header cells; scroll inside the page at narrow widths rather than forcing
  page-level scrolling.
- Motion: only a 0.12 s hover colour transition; `prefers-reduced-motion` respected.
- No-JavaScript: every page's content (204 listings across 3 pages, categories, collections,
  comparisons, docs, data files), the mobile menu, and pagination are HTML. **Search/filter are the
  only JS-dependent interaction** and the page states that.

## Browser matrix (2026-12-28)

| Engine | Result |
|---|---|
| Chromium | PASS — overflow 0, theme toggle, menu open/Escape, search results, empty state |
| Firefox | PASS — overflow 0 at 375/768/1280, theme toggle, menu, search |
| WebKit | **NOT TESTED** — Playwright's WebKit refuses to launch here: "Host system is missing dependencies to run browsers"; installing them needs root. See `BLOCKERS.md` B-14. |

## Known gaps

- No screen-reader walkthrough (VoiceOver/NVDA/Orca). axe covers roughly a third of real barriers.
- The embeddable widget (`assets/widget.js`) renders its own input with `aria-label` only; not
  covered by axe (it lives on `/embed.html`, which is covered).
- The details-based menu's placement at very short viewports was not tested.
