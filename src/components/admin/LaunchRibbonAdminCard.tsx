import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Rocket,
  Sparkles,
  Eye,
  CheckCircle2,
  RotateCcw,
  Palette,
  ExternalLink,
  ArrowRight,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  useLaunchRibbon,
  saveLocalRibbonSettings,
  LAUNCH_RIBBON_QUERY_KEY,
  type LaunchRibbonSettings,
  type LaunchRibbonStyle,
  DEFAULT_LAUNCH_RIBBON,
} from "@/lib/launch-ribbon";

const STYLE_OPTIONS: { id: LaunchRibbonStyle; label: string; previewClass: string }[] = [
  {
    id: "coral",
    label: "Coral Sunset",
    previewClass: "bg-gradient-to-r from-orange-500 via-coral to-pink-600 text-white",
  },
  {
    id: "emerald",
    label: "Emerald Growth",
    previewClass: "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white",
  },
  {
    id: "purple",
    label: "Royal Purple",
    previewClass: "bg-gradient-to-r from-purple-700 via-indigo-600 to-violet-700 text-white",
  },
  {
    id: "amber",
    label: "Golden Amber",
    previewClass: "bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 text-white",
  },
];

const TEMPLATES = [
  {
    name: "🚀 Official Launch 2026",
    badge: "🚀 Official Launch 2026",
    message: "CareerPath India 2.0 is now live! Discover 500+ careers, national entrance exams, and verified scholarships.",
    link: "/assessment",
    linkText: "Take Free AI Assessment →",
    style: "coral" as LaunchRibbonStyle,
  },
  {
    name: "📝 2026 Entrance Exams",
    badge: "📝 2026–27 Calendar",
    message: "Major national entrance exams (JEE, NEET, UPSC, CUET) are open. Check eligibility, patterns & official portals.",
    link: "/exams",
    linkText: "View Exam Directory →",
    style: "purple" as LaunchRibbonStyle,
  },
  {
    name: "🏛️ Central Scholarships Open",
    badge: "🏛️ NSP Live Alert",
    message: "National Scholarship Portal applications are currently open for technical degrees, diplomas, and girls in STEM.",
    link: "/scholarships",
    linkText: "Find Scholarships →",
    style: "emerald" as LaunchRibbonStyle,
  },
  {
    name: "💼 Sarkari Naukri Alerts",
    badge: "⚡ Recruitment Alert",
    message: "New public recruitment openings across ISRO, DRDO, PSUs, and central universities are now active.",
    link: "/govt-jobs",
    linkText: "Explore Sarkari Naukri →",
    style: "amber" as LaunchRibbonStyle,
  },
];

export function LaunchRibbonAdminCard() {
  const queryClient = useQueryClient();
  const { data: currentSettings = DEFAULT_LAUNCH_RIBBON } = useLaunchRibbon();

  const [form, setForm] = useState<LaunchRibbonSettings>(currentSettings);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (currentSettings) {
      setForm(currentSettings);
    }
  }, [currentSettings]);

  const updateField = <K extends keyof LaunchRibbonSettings>(
    key: K,
    value: LaunchRibbonSettings[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      setHasChanges(true);
      return next;
    });
  };

  const applyTemplate = (tpl: typeof TEMPLATES[0]) => {
    setForm((prev) => ({
      ...prev,
      badge: tpl.badge,
      message: tpl.message,
      link: tpl.link,
      linkText: tpl.linkText,
      style: tpl.style,
      enabled: true,
    }));
    setHasChanges(true);
    toast.info(`Applied "${tpl.name}" template`);
  };

  const handleSave = () => {
    const updated = {
      ...form,
      updated_at: new Date().toISOString(),
    };

    saveLocalRibbonSettings(updated);
    queryClient.setQueryData(LAUNCH_RIBBON_QUERY_KEY, updated);
    setHasChanges(false);

    // Clear dismiss session so admin can see the change on homepage
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("careerpath_ribbon_dismissed");
    }

    toast.success(
      updated.enabled
        ? "Launch Ribbon is now LIVE on the homepage!"
        : "Launch Ribbon has been HIDDEN from the homepage."
    );
  };

  const handleReset = () => {
    setForm(currentSettings);
    setHasChanges(false);
  };

  const activeGradient =
    STYLE_OPTIONS.find((s) => s.id === form.style)?.previewClass ||
    STYLE_OPTIONS[0].previewClass;

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 via-coral/30 to-pink-500/20 text-primary">
            <Rocket className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-bold">Homepage Launch Ribbon</h3>
              <Badge
                variant={form.enabled ? "default" : "secondary"}
                className={
                  form.enabled
                    ? "bg-emerald-600 text-white font-medium text-[11px]"
                    : "text-[11px]"
                }
              >
                {form.enabled ? "Active on Homepage" : "Hidden"}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              A high-visibility announcement banner pinned at the top of the homepage for major releases, exam notifications, and news.
            </p>
          </div>
        </div>

        {/* Master Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-foreground">
            {form.enabled ? "Ribbon Enabled" : "Ribbon Disabled"}
          </span>
          <Switch
            checked={form.enabled}
            onCheckedChange={(checked) => updateField("enabled", checked)}
            aria-label="Toggle Launch Ribbon"
          />
        </div>
      </div>

      {/* 1-Click Fast Templates */}
      <div className="mt-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          <Sparkles className="size-3.5 text-primary" />
          <span>1-Click Preset Templates:</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.name}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="rounded-xl border border-border/70 bg-muted/30 p-2 text-left text-xs font-medium text-foreground transition hover:border-primary/50 hover:bg-muted"
            >
              {tpl.name}
            </button>
          ))}
        </div>
      </div>

      {/* Ribbon Settings Form */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {/* Badge Text */}
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Ribbon Badge Tag
          </label>
          <Input
            value={form.badge}
            onChange={(e) => updateField("badge", e.target.value)}
            placeholder="e.g. 🚀 Official Launch 2026"
            className="h-9 text-xs"
          />
        </div>

        {/* Color Theme Selector */}
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Ribbon Color Preset
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateField("style", opt.id)}
                className={`flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition ${
                  opt.previewClass
                } ${
                  form.style === opt.id
                    ? "ring-2 ring-foreground ring-offset-2 scale-102"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                {opt.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Main Message */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-foreground mb-1">
            Announcement Message
          </label>
          <Textarea
            value={form.message}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="Enter the message displayed to visitors on the homepage..."
            rows={2}
            className="text-xs resize-none"
          />
        </div>

        {/* Action Link Target */}
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Action Link URL / Path
          </label>
          <Input
            value={form.link}
            onChange={(e) => updateField("link", e.target.value)}
            placeholder="e.g. /assessment or /exams"
            className="h-9 text-xs"
          />
        </div>

        {/* Action Button Label */}
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Action Button Label
          </label>
          <Input
            value={form.linkText}
            onChange={(e) => updateField("linkText", e.target.value)}
            placeholder="e.g. Take Free AI Assessment →"
            className="h-9 text-xs"
          />
        </div>
      </div>

      {/* Live Preview Container */}
      <div className="mt-6 border-t border-border/60 pt-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Live Preview (As seen on Homepage):
          </span>
          <span className="text-[11px] text-muted-foreground">
            {form.enabled ? "Visible" : "Banner is currently hidden"}
          </span>
        </div>

        {form.enabled ? (
          <div className={`rounded-2xl p-3.5 shadow-sm transition-all duration-300 ${activeGradient}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs ring-1 ring-white/30">
                  <span className="size-1.5 animate-ping rounded-full bg-white" />
                  <Rocket className="size-3" />
                  <span>{form.badge || "ANNOUNCEMENT"}</span>
                </span>
                <span className="font-medium text-white/95">
                  {form.message || "Enter your announcement message above..."}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {form.link && form.linkText && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-foreground shadow-xs">
                    <span>{form.linkText}</span>
                    <ArrowRight className="size-3" />
                  </span>
                )}
                <span className="rounded-full p-1 text-white/80">
                  <X className="size-4" />
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4 text-center text-xs text-muted-foreground">
            Ribbon is currently disabled. Toggle the switch above to show it on the homepage.
          </div>
        )}
      </div>

      {/* Actions Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <Link to="/" target="_blank" rel="noopener noreferrer">
            <Eye className="size-3.5" />
            Open Homepage in New Tab
            <ExternalLink className="size-3" />
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="gap-1.5 text-xs"
            >
              <RotateCcw className="size-3.5" />
              Discard Changes
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            className="gap-1.5 rounded-full px-5 text-xs shadow-soft font-semibold"
          >
            <CheckCircle2 className="size-4" />
            Save Ribbon Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
