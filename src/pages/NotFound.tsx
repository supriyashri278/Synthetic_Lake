import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const fallbackLinks = [
  { label: "Landing page", to: "/" },
  { label: "Dashboard overview", to: "/dashboard" },
  { label: "Create datasets", to: "/dashboard/generate" },
  { label: "Analytics workspace", to: "/dashboard/analytics" },
  { label: "Billing & subscriptions", to: "/dashboard/billing" },
  { label: "Settings & profile", to: "/dashboard/settings" },
];

const NotFound = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith("/dashboard");

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center px-4 py-10">
      <div className="glass-card w-full max-w-3xl space-y-6 border border-border/50 p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.5em] text-muted-foreground">
          404
        </p>
        <h1 className="text-5xl font-display font-bold">
          We couldn&apos;t find that page
        </h1>
        <p className="text-lg text-muted-foreground">
          The route <span className="font-mono text-foreground">{location.pathname}</span>{" "}
          doesn&apos;t exist (or might be temporarily unavailable). Try one of the
          suggestions below.
        </p>

        <div className="grid gap-3 text-sm md:grid-cols-2">
          {fallbackLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-lg border border-border/60 px-4 py-3 text-left text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Button variant="hero" className="mx-auto" asChild>
          <Link to={isDashboardRoute ? "/dashboard" : "/"}>
            Return to {isDashboardRoute ? "dashboard" : "home"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
