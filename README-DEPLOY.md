# CrossCheck Puzzles — deployable site bundle

Built 2026-12-28 at Mike's direction ("Just fucking get it done").

## Rebuild — 2026-12-29 (gate homepage)
- `index.html` — rebuilt as a gate homepage from the wave-6 look/flow
  research: first screen is brand + mascot + exactly two doors ("I just
  want to play" / "I want to make my own books"), each door carrying its
  anchor price and one proof chip; below the doors, per-door sections run
  use it → proof → how it works → one pricing section with two
  neighbourhoods (`#maker` / `#pocket`) → questions. All Phase 1 content
  and claims preserved, including the Publish-Gate record and proof
  report CC-CBA02DCA-027. Checkout links still empty (see below).
- `index-previous.html` — the pre-rebuild homepage, byte-identical to
  commit 84b48beedd3d53fdd6fa905cfc26043a9b82fcae, kept in the repo so
  the old homepage can be restored in minutes (copy it over index.html).
- `generator.html` — swapped to the Pocket-skinned generator export with
  the bundle pop-up, sample-book banner and Make Volume 2
  (md5 9fb274c2943ea3b68627c440c929e425).

## What's in here
- `index.html` — public landing page: pitch, the three differentiators
  (Publish-Gate check, catalogue-wide no-repeat guard, calibrated difficulty
  curves), proper large print, pricing section, FAQ.
- `generator.html` — **the generator's Pocket-skin restyle build (Dec 29, 2026),
  byte-identical** to the Puzzle Book Generator space export
  (md5 9fb274c2943ea3b68627c440c929e425).
  Do not hand-edit it. Any generator change goes through the space, gets
  re-QA'd under Mike's QA-loop rule, and is re-exported over this file.
- `config.js` — the ONLY place prices and checkout links live.
  Prices are DECIDED: maker $10.99/month and $99 lifetime; CrossCheck Pocket
  $4.99/month, $39.99/year, $59 lifetime. The payment processor is Stripe
  (decided 2026-12-28). Checkout links are EMPTY until the checkout-wiring
  step, which is done with Mike present; while empty, Buy buttons show a
  launch-list message instead of a dead checkout.

## To go live (in order)
1. Prices are set in `config.js` (decided — see above).
2. Host this folder on any static host (GitHub Pages via Mike's GitHub is the
   free route) and point crosscheckpuzzles.com DNS at it in Porkbun
   (account: crosscheckpuzzles; login in Secure Vault).
3. Checkout wiring (a separate step, done with Mike present): create the
   Stripe checkout links for all five plans and paste them into `config.js`.
   Stripe is the decided processor; Mike is seller of record.
4. Paywall enforcement: with checkout links live, gate generator.html behind
   purchase (verified Stripe entitlement). Until then the generator
   page is reachable by direct link — acceptable for a soft launch to a
   launch list, NOT for public promotion.
5. Formal trademark agent search (~$450 CAD) before any branding spend or
   CIPO filing (first-class fee $491.06).

## Domain
crosscheckpuzzles.com — Porkbun order 13265549, registered 2026-12-28,
paid through 2027-12-29, US$11.81. Owner: Michael Reid.
