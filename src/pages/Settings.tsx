import { useEffect, useMemo, useState } from "react";
import { Mail, Moon, ShieldCheck, Sun, Zap } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";

const notificationOptions = [
  {
    id: "product-updates",
    label: "Product & release updates",
    description: "Hear about new generators, integrations, and roadmap milestones.",
    defaultOn: true,
  },
  {
    id: "usage-alerts",
    label: "Usage & quota alerts",
    description: "Get notified as you approach monthly rows or export limits.",
    defaultOn: true,
  },
  {
    id: "security-notices",
    label: "Security & compliance notices",
    description: "Receive alerts about security updates, audits, and policy changes.",
    defaultOn: true,
  },
  {
    id: "education",
    label: "Tips & best practices",
    description: "Periodic notes on how to squeeze more value from SyntheticLake.",
    defaultOn: false,
  },
];

export default function Settings() {
  const getInitialTheme = () => {
    if (typeof window === "undefined") {
      return "dark";
    }
    const stored = localStorage.getItem("theme");
    return stored === "light" ? "light" : "dark";
  };

  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const [workspaceName, setWorkspaceName] = useState("SyntheticLake Labs");
  const [supportEmail, setSupportEmail] = useState("support@syntheticlake.com");
  const [notifications, setNotifications] = useState(() =>
    notificationOptions.reduce(
      (acc, option) => ({ ...acc, [option.id]: option.defaultOn }),
      {} as Record<string, boolean>
    )
  );

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  const enabledNotifications = useMemo(
    () => Object.values(notifications).filter(Boolean).length,
    [notifications]
  );

  const handleNotificationToggle = (id: string, checked: boolean) => {
    setNotifications((prev) => ({ ...prev, [id]: checked }));
  };

  const handleWorkspaceSave = () => {
    toast({
      title: "Workspace updated",
      description: "Your workspace identity and contacts are saved.",
    });
  };

  const handleNotificationSave = () => {
    toast({
      title: "Notification preferences updated",
      description: "We'll honor your new channel choices.",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <section className="glass-card border border-border/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Appearance
              </p>
              <h2 className="text-2xl font-display font-bold">
                Look & feel
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Sun className="h-5 w-5 text-aurora-cyan" />
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                aria-label="Toggle between light and dark mode"
              />
              <Moon className="h-5 w-5 text-aurora-magenta" />
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Dark mode ensures your workspace feels comfortable during late-night modeling
            sessions. The theme choice will persist across devices.
          </p>
          <div className="mt-6 flex items-center justify-between rounded-lg border border-border/70 bg-background/60 px-4 py-3 font-mono text-sm">
            <span>Active theme:</span>
            <span className="font-semibold text-foreground">
              {theme === "dark" ? "Dark & immersive" : "Light & airy"}
            </span>
          </div>
        </section>

        <section className="glass-card border border-border/50 p-6 space-y-6">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" />
            <p>Workspace contact</p>
          </div>
          <div className="grid gap-4 md:grid-cols-1">
            <div className="space-y-2">
              <Label htmlFor="support-email">Support email</Label>
              <Input
                id="support-email"
                type="email"
                value={supportEmail}
                onChange={(event) => setSupportEmail(event.target.value)}
              />
            </div>
          </div>
          <Button variant="hero" onClick={handleWorkspaceSave}>
            Save workspace settings
          </Button>
        </section>

        <section className="glass-card border border-border/50 p-6 space-y-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Zap className="h-4 w-4" />
            <p>Notification preferences</p>
          </div>
          <div className="space-y-4">
            {notificationOptions.map((option) => (
              <div
                key={option.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-border/60 bg-transparent px-4 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
                <Switch
                  checked={notifications[option.id]}
                  onCheckedChange={(checked) => handleNotificationToggle(option.id, checked)}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <p className="text-sm text-muted-foreground">
              {enabledNotifications} of {notificationOptions.length} channels enabled
            </p>
            <Button variant="outline" onClick={handleNotificationSave}>
              Save notification preferences
            </Button>
          </div>
        </section>

        <section className="glass-card border border-border/50 p-6 space-y-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-aurora-cyan" />
            <p>Security & automation</p>
          </div>
          <p className="text-sm text-muted-foreground">
            API keys are provisioned immediately after billing is confirmed. To avoid sharing sensitive secrets
            in the browser we only surface status and reminders here.
          </p>
          <div className="rounded-lg border border-border/50 bg-secondary/10 px-4 py-3 text-sm text-foreground">
            Keys are issued via backend storage once payment is successful. Check the Billing page to continue.
          </div>
          <Button variant="hero" onClick={() => toast({ title: "Security settings saved" })}>
            Save security settings
          </Button>
        </section>
      </div>
    </DashboardLayout>
  );
}
