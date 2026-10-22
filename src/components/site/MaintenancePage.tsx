import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  Wrench,
  Sparkles,
  ShieldCheck,
  Zap,
  RefreshCw,
  ArrowRight,
  GraduationCap,
  Compass,
  BookOpen,
  Mail,
  Clock,
  Activity,
  CheckCircle2,
  Shield,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function MaintenancePage({ message }: { message: string }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await router.invalidate();
    setTimeout(() => {
      setRefreshing(false);
      window.location.reload();
    }, 600);
  };

  return (
    <section className="relative mx-auto flex min-h-[85vh] w-full max-w-4xl items-center justify-center px-4 py-12">
      {/* Decorative background blur glow */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative w-full rounded-3xl border border-border/70 bg-card/95 p-6 text-center shadow-soft backdrop-blur-md sm:p-12">
        {/* Floating Icon Composition */}
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
          {/* Main Center Wrench & Sparkles */}
          <span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 via-peach/30 to-coral/20 text-primary shadow-xs ring-1 ring-primary/20">
            <Wrench className="size-8 animate-pulse text-primary" aria-hidden="true" />
          </span>

          {/* Orbiting Satellite Icons */}
          <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full border border-border/80 bg-background text-amber-600 shadow-xs">
            <Sparkles className="size-3.5" />
          </span>
          <span className="absolute -bottom-1 -left-1 flex size-7 items-center justify-center rounded-full border border-border/80 bg-background text-blue-600 shadow-xs">
            <Zap className="size-3.5" />
          </span>
          <span className="absolute -bottom-1 -right-2 flex size-6 items-center justify-center rounded-full border border-border/80 bg-background text-emerald-600 shadow-xs">
            <ShieldCheck className="size-3.5" />
          </span>
        </div>

        {/* Brand Tag & Realtime Status Indicator */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            CareerPath India
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            <span className="size-1.5 animate-ping rounded-full bg-amber-500" />
            Scheduled Maintenance
          </span>
        </div>

        {/* Headline */}
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          We’ll be back soon
        </h1>

        {/* Message */}
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {message.trim() ||
            "We are making essential performance enhancements and database improvements to CareerPath India. All student services will be restored shortly."}
        </p>

        {/* 3 Icon Feature Highlights */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col items-center rounded-2xl border border-border/60 bg-muted/20 p-4 text-center transition hover:border-primary/30">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="size-5" />
            </div>
            <h4 className="mt-2.5 text-xs font-semibold text-foreground">AI Engine Upgrades</h4>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Fine-tuning stream matching and cutoff algorithms.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-border/60 bg-muted/20 p-4 text-center transition hover:border-primary/30">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <ShieldCheck className="size-5" />
            </div>
            <h4 className="mt-2.5 text-xs font-semibold text-foreground">Verified Portals</h4>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Syncing 2026–2027 entrance exam & scholarship databases.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-border/60 bg-muted/20 p-4 text-center transition hover:border-primary/30">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <Zap className="size-5" />
            </div>
            <h4 className="mt-2.5 text-xs font-semibold text-foreground">Speed & Reliability</h4>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Optimizing page responsiveness and server response times.
            </p>
          </div>
        </div>

        {/* Floating Category Icons Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-border/40 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-3.5 text-primary" />
            500+ Careers
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5 text-blue-600" />
            National Entrance Exams
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1.5">
            <Compass className="size-3.5 text-purple-600" />
            Top Colleges
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="size-3.5 text-emerald-600" />
            Govt Schemes
          </span>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="default"
            onClick={handleRefresh}
            disabled={refreshing}
            className="gap-2 rounded-full px-5 shadow-soft"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Checking status…" : "Refresh Page"}
          </Button>

          <Button asChild variant="outline" className="gap-2 rounded-full border-border/70 bg-background px-5">
            <Link to="/auth" search={{ mode: "signin" }}>
              <Shield className="size-4 text-muted-foreground" aria-hidden="true" />
              Admin sign in
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {/* Support Help Footer */}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Mail className="size-3.5 text-primary" />
          Urgent query? Reach us at{" "}
          <a
            href="mailto:support@careerpathindia.com"
            className="font-medium text-foreground underline hover:text-primary"
          >
            support@careerpathindia.com
          </a>
        </p>
      </div>
    </section>
  );
}
