# CrossCheck Puzzles — deployable site bundle

Built 2026-12-28 at Mike's direction ("Just fucking get it done").

## What's in here
- `index.html` — public landing page: pitch, the three differentiators
  (Publish-Gate check, catalogue-wide no-repeat guard, calibrated difficulty
  curves), proper large print, pricing section, FAQ.
- `generator.html` — **the exact generator Mike blessed (v14), byte-identical**
  to the Puzzle Book Generator space export (md5 ceba7e10d5f39eeecc43a0ef06208b55).
  Do not hand-edit it. Any generator change goes through the space, gets
  re-QA'd under Mike's QA-loop rule, and is re-exported over this file.
- `config.js` — the ONLY place prices and checkout links live.
  Current values are the research-backed candidates, **pending Mike's pricing
  decision**: monthly $19, lifetime $149. Checkout links are EMPTY until the
  Polar account exists; while empty, Buy buttons show a launch-list message
  instead of a dead checkout.

## To go live (in order)
1. Mike picks final pricing → set amounts in `config.js`.
2. Host this folder on any static host (GitHub Pages via Mike's GitHub is the
   free route) and point crosscheckpuzzles.com DNS at it in Porkbun
   (account: crosscheckpuzzles; login in Secure Vault).
3. Mike creates the Polar account himself (ID + bank details are his hands
   only) AFTER the trustee heads-up — consumer proposal: revenue is reported.
   Paste the two Polar checkout links into `config.js`.
4. Paywall enforcement: with checkout links live, gate generator.html behind
   purchase (Polar customer portal / license check). Until then the generator
   page is reachable by direct link — acceptable for a soft launch to a
   launch list, NOT for public promotion.
5. Formal trademark agent search (~$450 CAD) before any branding spend or
   CIPO filing (first-class fee $491.06).

## Domain
crosscheckpuzzles.com — Porkbun order 13265549, registered 2026-12-28,
paid through 2027-12-29, US$11.81. Owner: Michael Reid.
