/** Brand copy taken word for word from skkyco.com (discover + policy pages). */

export const MANIFESTO = {
  headline: "SKKY isn’t just a fragrance. it’s a fashion piece.",
  lines: [
    "worn like an accessory. remembered like a signature.",
    "SKKY was born from the idea that scent is power.",
    "sweet but bold. soft but addictive.",
    "each fragrance is designed to leave a trace – long after you’ve left the room.",
  ],
};

export const POLICIES: { id: string; title: string; body: string[] }[] = [
  {
    id: "delivery-attempts",
    title: "delivery attempts",
    body: [
      "the shipping company will try to reach you up to 3 times to deliver your order.",
      "if all attempts go unanswered, the order will be automatically cancelled.",
      "keep your phone nearby 📱",
    ],
  },
  {
    id: "order-modification",
    title: "order modification",
    body: [
      "due to operational constraints, orders cannot be modified once placed.",
      "if you need to make changes, the original order must be cancelled and a new one placed.",
      "please dm us to cancel your order. cancellations are accepted within 24 hours only.",
    ],
  },
  {
    id: "frequent-cancellation",
    title: "frequent cancellation policy",
    body: [
      "our system automatically flags accounts with repeated cancellations. in such cases, we may require online or instapay payment, depending on the number of canceled orders.",
      "customers who cancel more orders than they receive will be automatically blacklisted. to be removed from the blacklist, they must successfully receive and pay for more orders than they have canceled.",
    ],
  },
  {
    id: "packaging-handling",
    title: "packaging handling policy",
    body: [
      "as per our policy, packages cannot be opened while the courier is present. this is for your safety and ours.",
      "please check your order after receiving it and contact us within 24 hours if there are any issues.",
    ],
  },
];

export const REFUND_POLICY = [
  "due to hygiene reasons, exchanges and refunds are not available.",
  "in case of a major issue with your order, we will review and resolve it accordingly.",
];
