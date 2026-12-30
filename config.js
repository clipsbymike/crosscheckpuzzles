// CrossCheck Puzzles — site configuration.
// Mike: prices and checkout links live here ONLY. Change a number here and it
// changes everywhere on the site. Prices are DECIDED (frozen 2026-12-30):
// Maker $10.99/month or $109.99/year; CrossCheck Pocket $4.99/month or
// $39.99/year; both doors together $12.99/month or $119.99/year — all CAD,
// 30-day money-back guarantee. Checkout links stay EMPTY until the
// checkout-wiring step, which is done with Mike present; while a link is
// empty, the Buy buttons show "Checkout opens soon — no payment is taken
// today" instead of sending anyone to a dead checkout.
window.CROSSCHECK_CONFIG = {
  prices: {
    // The maker (publisher generator) — one account with Pocket.
    makerMonthly: { amount: 10.99, currency: "CAD", label: "$10.99/month", note: "Billed monthly. Cancel anytime." },
    makerYearly: { amount: 109.99, currency: "CAD", label: "$109.99/year", note: "Billed once a year. Cancel anytime." },
    // CrossCheck Pocket (play) — its own subscription.
    pocketMonthly: { amount: 4.99, currency: "CAD", label: "$4.99/month", note: "Billed monthly. Cancel anytime." },
    pocketYearly: { amount: 39.99, currency: "CAD", label: "$39.99/year", note: "Billed once a year. Cancel anytime." },
    // Both doors in one bundle.
    bundleMonthly: { amount: 12.99, currency: "CAD", label: "$12.99/month", note: "Both doors. Billed monthly. Cancel anytime." },
    bundleYearly: { amount: 119.99, currency: "CAD", label: "$119.99/year", note: "Both doors. Billed once a year. Cancel anytime." }
  },
  guaranteeDays: 30,
  checkout: {
    makerMonthly: "",   // Stripe checkout link — paste during the checkout-wiring step
    makerYearly: "",    // Stripe checkout link — paste during the checkout-wiring step
    pocketMonthly: "",  // Stripe checkout link — paste during the checkout-wiring step
    pocketYearly: "",   // Stripe checkout link — paste during the checkout-wiring step
    bundleMonthly: "",  // Stripe checkout link — paste during the checkout-wiring step
    bundleYearly: ""    // Stripe checkout link — paste during the checkout-wiring step
  },
  // CrossCheck Pocket's public door. The three Daily Three doors on
  // daily.html build their links from this ONE value:
  //   baseUrl + "?daily=wordsearch"   (slot 0)
  //   baseUrl + "?daily=scramble"     (slot 1)
  //   baseUrl + "?daily=missingvowel" (slot 2)
  // LIVE (2026-12-30): Mike published Pocket's public Share link on
  // 2026-12-30 and its URL is pasted below, so the three Daily Three
  // doors now open the real Pocket app. (Before the flip, baseUrl
  // stayed EMPTY and the daily doors fell back to the Pocket plans
  // page — never a dead link.)
  pocket: {
    baseUrl: "https://muse.ai/s/crosscheck-pocket-hl72dnxsaxnxkxx/MdZZ4BCI-n7Oze0GLGkpC1IXfdWxbqJa7fQo-c8ey5U" // Pocket's published public-link URL (live 2026-12-30)
  },
  contactEmail: "spacemonkey.21.1982@gmail.com"
};
