import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { billingPlans, type BillingPlan } from "@/data/billingPlans";

export default function Billing() {
  const navigate = useNavigate();
  const popularPlan = useMemo(() => billingPlans.find((plan) => plan.badge === "Most Popular"), []);

  const handleSelectPlan = (plan: BillingPlan) => {
    navigate("/dashboard/billing/payment", { state: { plan } });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <header className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Billing</span>
            <Badge variant="secondary">{popularPlan?.name ?? "Choose a plan"}</Badge>
          </div>
          <h1 className="text-3xl font-display font-bold">Plan & billing management</h1>
          <p className="text-muted-foreground max-w-2xl">
            Pick the subscription tier that fits your team, then continue to payment.
            We keep your usage transparent and invoices automated.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {billingPlans.map((plan) => (
            <section
              key={plan.name}
              className="glass-card flex h-full flex-col border border-border/50 p-6 shadow-none"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {plan.rows} / mo
                </p>
                <p className="text-xs font-medium text-muted-foreground">{plan.support}</p>
              </div>
              {plan.badge && (
                <Badge className="mt-3" variant="secondary">
                  {plan.badge}
                </Badge>
              )}

              <div className="mt-6 flex-1 space-y-2">
                <div>
                  <p className="text-3xl font-display font-bold">{plan.price}</p>
                  <p className="text-sm text-muted-foreground">{plan.period || "Custom timeframes"}</p>
                </div>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                {plan.highlight && (
                  <p className="text-sm font-medium text-foreground">{plan.highlight}</p>
                )}
              </div>

              <ul className="mb-6 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.badge === "Most Popular" ? "hero" : "outline"}
                className="w-full"
                onClick={() => handleSelectPlan(plan)}
              >
                Choose this plan
              </Button>
            </section>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
