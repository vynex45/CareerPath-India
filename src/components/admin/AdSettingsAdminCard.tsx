import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Megaphone,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  LayoutGrid,
  CreditCard,
  Eye,
  Sliders,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  useAdSettings,
  saveLocalAdSettings,
  AD_SETTINGS_QUERY_KEY,
  type SiteAdSettings,
  type AdProvider,
  DEFAULT_AD_SETTINGS,
} from "@/lib/ad-settings";
import { AdSlotLeaderboard } from "@/components/ads/AdSlotLeaderboard";
import { AdSlotInFeed } from "@/components/ads/AdSlotInFeed";
import { AdSlotSidebar } from "@/components/ads/AdSlotSidebar";

export function AdSettingsAdminCard() {
  const queryClient = useQueryClient();
  const { data: currentSettings = DEFAULT_AD_SETTINGS } = useAdSettings();

  const [form, setForm] = useState<SiteAdSettings>(currentSettings);
  const [hasChanges, setHasChanges] = useState(false);
  const [previewTab, setPreviewTab] = useState<"leaderboard" | "in_feed" | "sidebar">("leaderboard");

  useEffect(() => {
    if (currentSettings) {
      setForm(currentSettings);
    }
  }, [currentSettings]);

  const updateMaster = <K extends keyof SiteAdSettings>(key: K, value: SiteAdSettings[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      setHasChanges(true);
      return next;
    });
  };

  const updateSlot = <S extends keyof SiteAdSettings["slots"], K extends keyof SiteAdSettings["slots"][S]>(
    slot: S,
    key: K,
    value: SiteAdSettings["slots"][S][K]
  ) => {
    setForm((prev) => {
      const next = {
        ...prev,
        slots: {
          ...prev.slots,
          [slot]: {
            ...prev.slots[slot],
            [key]: value,
          },
        },
      };
      setHasChanges(true);
      return next;
    });
  };

  const handleSave = () => {
    const updated = {
      ...form,
      updated_at: new Date().toISOString(),
    };

    saveLocalAdSettings(updated);
    queryClient.setQueryData(AD_SETTINGS_QUERY_KEY, updated);
    setHasChanges(false);

    toast.success(
      updated.ads_enabled
        ? "Display advertising settings saved & active!"
        : "Advertising has been globally disabled across all visitor pages."
    );
  };

  const handleReset = () => {
    setForm(currentSettings);
    setHasChanges(false);
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/20 via-orange-500/20 to-primary/20 text-primary">
            <Megaphone className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-bold">Display Advertising & Sponsored Placements</h3>
              <Badge
                variant={form.ads_enabled ? "default" : "secondary"}
                className={
                  form.ads_enabled
                    ? "bg-emerald-600 text-white font-medium text-[11px]"
                    : "text-[11px]"
                }
              >
                {form.ads_enabled ? "Ads Active" : "Ads Globally Disabled"}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage future Google AdSense, direct partner placements, and educational sponsorships with CLS layout-shift protection.
            </p>
          </div>
        </div>

        {/* Global Master Switch */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-foreground">
            {form.ads_enabled ? "Master Switch: ON" : "Master Switch: OFF"}
          </span>
          <Switch
            checked={form.ads_enabled}
            onCheckedChange={(checked) => updateMaster("ads_enabled", checked)}
            aria-label="Toggle all display advertising"
          />
        </div>
      </div>

      {/* Provider Selector & AdSense Settings */}
      <div className="mt-6 rounded-2xl border border-border/60 bg-muted/20 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="text-sm font-semibold text-foreground">Ad Delivery Provider</h4>
            <p className="text-xs text-muted-foreground">
              Choose between native educational partner promotions or Google AdSense.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateMaster("provider", "placeholder")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                form.provider === "placeholder"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-background border border-border/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              Educational Partner (Default)
            </button>
            <button
              type="button"
              onClick={() => updateMaster("provider", "adsense")}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                form.provider === "adsense"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-background border border-border/70 text-muted-foreground hover:text-foreground"
              }`}
            >
              Google AdSense
            </button>
          </div>
        </div>

        {form.provider === "adsense" && (
          <div className="mt-4 border-t border-border/50 pt-4">
            <label className="block text-xs font-semibold text-foreground mb-1">
              Google AdSense Publisher ID (Client ID)
            </label>
            <Input
              value={form.adsense_client_id}
              onChange={(e) => updateMaster("adsense_client_id", e.target.value)}
              placeholder="e.g. ca-pub-1234567890123456"
              className="h-9 text-xs max-w-md"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Ensure your AdSense script is approved for your production domain. Leave blank to show styled partner placeholders.
            </p>
          </div>
        )}
      </div>

      {/* Individual Slot Toggles */}
      <div className="mt-6">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Configure Individual Ad Placements:
        </h4>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Leaderboard */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Top Leaderboard</span>
              <Switch
                checked={form.slots.leaderboard.enabled}
                onCheckedChange={(checked) => updateSlot("leaderboard", "enabled", checked)}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              728×90 / 970×90 top banner on Homepage and Directory pages.
            </p>
          </div>

          {/* 2. In-Feed Card */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">In-Feed Directory</span>
              <Switch
                checked={form.slots.in_feed.enabled}
                onCheckedChange={(checked) => updateSlot("in_feed", "enabled", checked)}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Native grid card inside Careers, Colleges, Exams, & Scholarships.
            </p>
          </div>

          {/* 3. Sidebar MPU */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Sidebar MPU Rail</span>
              <Switch
                checked={form.slots.sidebar.enabled}
                onCheckedChange={(checked) => updateSlot("sidebar", "enabled", checked)}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              300×250 / 300×600 right rail on Career & College detail pages.
            </p>
          </div>

          {/* 4. Footer Banner */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Bottom Footer Banner</span>
              <Switch
                checked={form.slots.footer.enabled}
                onCheckedChange={(checked) => updateSlot("footer", "enabled", checked)}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Non-intrusive wide horizontal unit above the global footer.
            </p>
          </div>
        </div>
      </div>

      {/* Customizable Partner Content Editor */}
      <div className="mt-6 border-t border-border/60 pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Custom Partner Content (When AdSense is not loaded):
        </h4>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              In-Feed Sponsored Card Headline
            </label>
            <Input
              value={form.slots.in_feed.customTitle || ""}
              onChange={(e) => updateSlot("in_feed", "customTitle", e.target.value)}
              placeholder="e.g. Official Mock Tests & Study Materials"
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              In-Feed Target Link
            </label>
            <Input
              value={form.slots.in_feed.customLink || ""}
              onChange={(e) => updateSlot("in_feed", "customLink", e.target.value)}
              placeholder="e.g. /exams or https://partner.com"
              className="h-9 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-foreground mb-1">
              In-Feed Subtitle / Description
            </label>
            <Input
              value={form.slots.in_feed.customSubtitle || ""}
              onChange={(e) => updateSlot("in_feed", "customSubtitle", e.target.value)}
              placeholder="e.g. Prepare for JEE Main, NEET UG, UPSC with chapter-wise tests..."
              className="h-9 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Live Previews of Ad Components */}
      <div className="mt-6 border-t border-border/60 pt-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Live Component Previews (Zero Layout Shift):
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewTab("leaderboard")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                previewTab === "leaderboard" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab("in_feed")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                previewTab === "in_feed" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              In-Feed Card
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab("sidebar")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                previewTab === "sidebar" ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              Sidebar MPU
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4">
          {previewTab === "leaderboard" && <AdSlotLeaderboard />}
          {previewTab === "in_feed" && (
            <div className="max-w-sm mx-auto">
              <AdSlotInFeed />
            </div>
          )}
          {previewTab === "sidebar" && (
            <div className="max-w-xs mx-auto">
              <AdSlotSidebar />
            </div>
          )}
        </div>
      </div>

      {/* Actions Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <p className="text-xs text-muted-foreground">
          Ad units are strictly non-intrusive. Pop-ups and floating takeovers are blocked by design.
        </p>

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
            Save Ad Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
