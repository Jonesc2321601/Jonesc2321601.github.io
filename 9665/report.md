# CryptoSwap.is — review and findings

Reviewer: solriskscan (microlancer task 9665)
Date: 2026-11-28 (UTC)
Method: opened and read 5+ pages, then crawled every internal link reachable from the home, /about/, /faq/, /fees/ and /aml-kyc/ pages (62 links, all followed), plus all 122 URLs in https://cryptoswap.is/sitemap.xml. Checked HTTP status, response size, headers, HTML meta, robots.txt and the text of /terms/, /fees/, /pay/, /about/, /faq/. No wallet was connected and no swap was executed, so nothing below is a claim about the swap engine itself — only about the interface, the copy and the contract pages.

## What the site gets right

- **Header hygiene is stronger than most swap sites.** Home returns all six of: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **No broken links.** 62 internal links from the five main pages: all 200. All 122 sitemap URLs: all 200, zero redirects, zero soft-404s. That is unusual for a site this size.
- **robots.txt + sitemap declared properly** (`Sitemap: https://cryptoswap.is/sitemap.xml` present, sitemap lists real pages).
- **Fee copy is consistent between /faq/ and /fees/**: swap = listed % + fixed payout; one-time cards = 10% gateway + issuer cost; on-ramp = 10% + provider 1.5–4.5%; off-ramp = 9%; payment link = 10% + 1.5–4.5%. No number contradicts another.
- **The FAQ refuses to oversell privacy**: "Is a CryptoSwap swap fully anonymous? No. … that is not the same as anonymity." For a no-KYC service this is the right sentence, and it is the first thing I checked.
- **Canonical, meta description, og: (10 tags) and one JSON-LD block** are all present on the home page.

## Issues found

### 1. The H1 has no accessible name (medium)
The hero headline is built as five stacked spans inside the single `<h1>`:

```html
<h1>Swap crypto without KYC —<br/>
  <span class="relative inline-grid align-baseline">
    <span class="invisible col-start-1 row-start-1 font-extrabold tracking-tight" aria-hidden="true">BTC to XMR</span>
    <span class="invisible col-start-1 row-start-1 font-extrabold tracking-tight" aria-hidden="true">XMR to BTC</span>
    <span class="invisible col-start-1 row-start-1 font-extrabold tracking-tight" aria-hidden="true">ETH to SOL</span>
    ...
```

Every rotating span carries `aria-hidden="true"`, so the accessible name of the H1 collapses to "Swap crypto without KYC —" followed by nothing. Screen-reader users lose the rotating pair, and the same markup feeds the crawler several duplicate strings that are never visible. Fix: leave the visible rotating span without `aria-hidden`, hide only the inactive ones, or put the rotation in a `<span aria-live="off">` with a single static fallback phrase.

### 2. Unknown URLs return an empty 404 body (medium)
`GET /exchange`, `/contacts`, `/reviews` → **HTTP 404 with a 0-byte body**. A user who guesses a conventional URL gets a blank white page with no navigation and no way back. Nothing on the site links to those paths (so this is not a broken-link defect), but the 404 handler itself should render the header + a "Start swap" link. Same handler is what any typo or stale inbound link will hit.

### 3. Legal entity appears in one place and nowhere else (medium-high, trust)
`/about/` states: "CryptoSwap is operated by **Crypto Swap Panama**, in Panama."

`/terms/` (14 sections, "Last reviewed 17 November 2026") contains:
- **no mention of Panama**,
- **no governing-law clause** (the word "governed" does not appear),
- **no dispute forum / arbitration clause** — section 14 is titled "Disputes and contact" but names no law and no forum,
- **no minimum age** — there is no 18+ requirement anywhere in the terms text.

For a service whose entire pitch is "no account, no KYC, sign from your wallet", the entity and the law that governs the contract are the two facts a careful user looks for before sending funds. Right now the only place they appear is a marketing page, and the contract that a user is deemed to accept says nothing about either.

### 4. robots.txt / Content-Signal contradicts the explicit AI blocks (low-medium)
robots.txt (Cloudflare-managed) declares:

```
User-agent: *
Content-Signal: search=yes,ai-train=yes,use=reference
```

but the same file then explicitly blocks `GPTBot`, `ClaudeBot` and `Google-Extended`. The signals say "AI training is fine", the user-agent blocks say "not you three". A compliant crawler has to reconcile the two; most will simply take the stricter reading and skip the site, so the `ai-train=yes` line is doing nothing except looking inconsistent to anyone who reads robots.txt for a living.

### 5. "Last reviewed" dates disagree (low)
`/about/`: "Last reviewed **26 November 2026**". `/terms/`: "Last reviewed **17 November 2026**". Every `<lastmod>` in sitemap.xml is `2026-11-17`. One of the three is wrong — either the about page carries a future/hand-edited date or the sitemap is not regenerated on deploy.

### 6. No machine-payable rail on /pay/ (opportunity, not a defect)
`/pay/` (36 KB) mentions `x402` zero times, `lightning` zero times, and there is no "connect wallet" flow on it. That is fine for a human merchant checkout, but it means an autonomous agent (or any server-side buyer) has no way to complete a payment: there is no HTTP 402 challenge and no invoice endpoint to retry with. Adding a single `402 Payment Required` route with an `accepts` array would make the same product callable by agents with no UI at all.

## Performance observations (from a Singapore datacenter, 2026-11-28)

| page | status | HTML bytes | TTFB |
|---|---|---|---|
| `/` | 200 | 63,047 | 3.25 s |
| `/about/` | 200 | 15,556 | 2.00 s |
| `/faq/` | 200 | 9,503 | 1.72 s |
| `/terms/` | 200 | 12,236 | 2.02 s |
| `/pay/` | 200 | 36,548 | — |

HTML weight is reasonable. The 3.25 s TTFB on the home page is the one number I would look at: if that is Cloudflare cache-miss behaviour it will be much better for real users, but it is worth checking `cf-cache-status` on the document request, since a swap user's first impression is a quote widget that cannot render until the document arrives.

## Bottom line

Technically this is a well-built interface: clean link graph over 122 URLs, real security headers, consistent pricing copy, and an unusually honest FAQ. The gaps are not in the plumbing — they are (a) an empty 404 body, (b) an H1 whose accessible name is empty, and (c) a trust surface where the operating entity lives on a marketing page while the terms name neither the entity, the law, nor a minimum age. Fixing (c) is a paragraph of legal copy; it is also the paragraph most likely to decide whether a cautious user swaps here or closes the tab.