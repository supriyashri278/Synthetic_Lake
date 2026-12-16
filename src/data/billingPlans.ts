export interface BillingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  rows: string;
  support: string;
  features: string[];
  badge?: string;
  highlight?: string;
}

export const billingPlans: BillingPlan[] = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Experiment with generators and exports at no cost.",
    rows: "10,000 rows",
    support: "Community support",
    features: [
      "Basic dataset generators",
      "CSV & JSONL exports",
      "Team of 1",
      "Realtime usage dashboard",
    ],
    highlight: "Great for prototyping",
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    description: "Everything you need to build production proofs-of-concept.",
    rows: "100,000 rows",
    support: "Priority email support",
    features: [
      "All dataset types unlocked",
      "Scheduled exports",
      "Analytics & ML insights",
      "Fraud simulation controls",
    ],
    badge: "Most Popular",
  },
  {
    name: "Business",
    price: "$199",
    period: "/month",
    description: "Scale synth datasets with advanced ML orchestration.",
    rows: "1M rows",
    support: "Dedicated success manager",
    features: [
      "Bulk generation APIs",
      "Fraud & behavior simulation",
      "Team workspaces",
      "Custom export templates",
    ],
    highlight: "Built for fast-growing fintech teams",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Tailored deployments, security, and service level agreements.",
    rows: "Unlimited",
    support: "24/7 enterprise support",
    features: [
      "SSO & SAML",
      "Dedicated infrastructure",
      "Usage analytics & governance",
      "Custom plugins & integrations",
    ],
    highlight: "Talk to us for a bespoke setup",
  },
];
