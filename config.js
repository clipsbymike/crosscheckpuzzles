// CrossCheck Puzzles — site configuration.
// Mike: prices and checkout links live here ONLY. Change a number here and it
// changes everywhere on the site. The payment processor is Stripe (decided
// 2026-12-28). Checkout links stay empty until the checkout-wiring step,
// which is done with Mike present; while a link is empty, the Buy buttons
// show the launch-list message instead of sending anyone to a dead checkout.
window.CROSSCHECK_CONFIG = {
  prices: {
    // The maker (publisher generator) — two plans, one account with Pocket.
    monthly: { amount: 10.99, currency: "USD", label: "$10.99/month", note: "Billed monthly. Cancel anytime." },
    lifetime: { amount: 99, currency: "USD", label: "$99 once", note: "One payment. Yours for good, including updates." },
    // CrossCheck Pocket (play) — its own three plans, separate subscription.
    pocketMonthly: { amount: 4.99, currency: "USD", label: "$4.99/month", note: "Billed monthly. Cancel anytime." },
    pocketYearly: { amount: 39.99, currency: "USD", label: "$39.99/year", note: "Billed once a year. Cancel anytime." },
    pocketLifetime: { amount: 59, currency: "USD", label: "$59 once", note: "One payment. Yours for good." }
  },
  checkout: {
    monthly: "",        // Stripe checkout link for the maker monthly plan — paste during the checkout-wiring step
    lifetime: "",       // Stripe checkout link for the maker lifetime plan — paste during the checkout-wiring step
    pocketMonthly: "",  // Stripe checkout link for Pocket monthly — paste during the checkout-wiring step
    pocketYearly: "",   // Stripe checkout link for Pocket yearly — paste during the checkout-wiring step
    pocketLifetime: ""  // Stripe checkout link for Pocket lifetime — paste during the checkout-wiring step
  },
  contactEmail: "spacemonkey.21.1982@gmail.com"
};
