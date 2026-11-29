# Task 8883 - Lightning News, feedback from the actual pages

Measured with plain HTTP requests, 2026-11-28. Numbers first, opinions second.

## What works
- Article pages are clean: 1 H1, 13 H2, 53 paragraphs, 1,038 words.
- 36 images, **all 36 have non-empty alt text**.
- The category structure is sensible and "Start Here" is a real entry point rather
  than a dead link.
- The BTC/USD ticker in the header is a good idea for this audience.

## What does not
1. **Home page HTML is 924,757 bytes**, 92 images (70 lazy), 18 inline `<style>`
   blocks, 28 `<script>` tags, TTFB 6.3 s. That is a slow page by any measure.
2. **The same navigation is repeated roughly 12 times in the DOM.** A screen
   reader or keyboard user has to walk it again and again.
3. **Only one security header is present** (`strict-transport-security`). No CSP, no
   X-Content-Type-Options, no Referrer-Policy.
4. **Category URLs are inconsistent**: `/category/events/` with a trailing slash,
   `/category/leaders` without. Both return 200, so it never shows up as an error,
   but it splits the canonical URL.
5. **The BTC ticker has no timestamp**, so a cached value is indistinguishable from
   a live one.

Note: the footer "Jobs" link points at the external `bitcoinerjobs.com`, so the
`/jobs/` 404 is not a broken internal link.
