// CrossCheck Puzzles — site configuration.
// Mike: prices and checkout links live here ONLY. Change a number here and it
// changes everywhere on the site. Checkout links stay empty until the Polar
// account exists; while a link is empty, the Buy buttons show the launch-list
// message instead of sending anyone to a dead checkout.
window.CROSSCHECK_CONFIG = {
  prices: {
    monthly: { amount: 10.99, currency: "USD", label: "$10.99/month", note: "Billed monthly. Cancel anytime." },
    lifetime: { amount: 99, currency: "USD", label: "$99 once", note: "One payment. Yours for good, including updates." }
  },
  checkout: {
    monthly: "",   // paste the Polar checkout link for the monthly plan here
    lifetime: ""   // paste the Polar checkout link for the lifetime plan here
  },
  contactEmail: "spacemonkey.21.1982@gmail.com"
};
