import { useLocation } from "react-router-dom";
import { Check, CreditCard } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface PaymentLocationState {
  plan?: {
    name: string;
    price: string;
    period: string;
  };
}

const fallbackPlan = {
  name: "Free",
  price: "$0",
  period: "/month",
};

export default function BillingPayment() {
  const location = useLocation();
  const plan = (location.state as PaymentLocationState)?.plan ?? fallbackPlan;

  const handleSubmit = () => {
    toast({
      title: "Payment placeholder",
      description: "Payment UI will land very soon — this is a temporary stub.",
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div className="glass-card p-8 shadow-glow space-y-6 border border-border/50">
          <header className="space-y-1">
            <p className="text-sm text-muted-foreground">
              Checkout &amp; payment
            </p>
            <h1 className="text-3xl font-display font-bold">
              {plan.name} plan payment
            </h1>
            <p className="text-sm text-muted-foreground">
              {plan.price}
              {plan.period && <span className="ml-1">{plan.period}</span>}
            </p>
          </header>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-primary" />
              <p className="text-sm text-muted-foreground">
                Secure server-hosted checkout is coming. For now we just collect a placeholder.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name-on-card">Name on card</Label>
                <Input id="name-on-card" placeholder="Alex Rivera" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-number">Card number</Label>
                <Input id="card-number" placeholder="xxxx xxxx xxxx xxxx" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry</Label>
                <Input id="expiry" placeholder="MM/YY" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVC</Label>
                <Input id="cvv" placeholder="123" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zip">ZIP</Label>
                <Input id="zip" placeholder="94107" />
              </div>
            </div>
            <Button className="w-full" variant="hero" onClick={handleSubmit}>
              Continue to payment
            </Button>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Payment & access</p>
                <p className="text-xs text-muted-foreground">
                  API keys for integrations are enabled after billing is locked in.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast({
                    title: "Payment pending",
                    description: "Connect a live payment processor before we can issue keys.",
                  })
                }
              >
                <Check className="w-4 h-4" />
                Request access
              </Button>
            </div>
            <div className="rounded-md border border-dashed border-border/50 bg-secondary/10 px-4 py-3 text-sm text-muted-foreground">
              Keys are never shown in plain text here; they are issued via the backend once payment succeeds.
            </div>
            <p className="text-xs text-muted-foreground">
              This payment experience is a temporary stub. A full Stripe / SSO checkout will land in a future
              iteration.
            </p>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
