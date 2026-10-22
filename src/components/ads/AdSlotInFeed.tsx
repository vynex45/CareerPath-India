import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, ExternalLink, GraduationCap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdSettings } from "@/lib/ad-settings";
import { AdLabel } from "./AdLabel";

interface AdSlotInFeedProps {
  className?: string;
  contextTitle?: string;
  contextSubtitle?: string;
}

export function AdSlotInFeed({
  className = "",
  contextTitle,
  contextSubtitle,
}: AdSlotInFeedProps) {
  const { data: settings } = useAdSettings();

  if (!settings?.ads_enabled || !settings?.slots?.in_feed?.enabled) {
    return null;
  }

  const slot = settings.slots.in_feed;
  const isAdSense = settings.provider === "adsense" && settings.adsense_client_id;
  const isExternal = slot.customLink?.startsWith("http://") || slot.customLink?.startsWith("https://");

  const title = contextTitle || slot.customTitle || "Official Mock Tests & Study Materials";
  const subtitle =
    contextSubtitle ||
    slot.customSubtitle ||
    "Prepare for JEE Main, NEET UG, UPSC & State exams with structured syllabus packs and verified test series.";

  return (
    <div
      role="complementary"
      aria-label="Sponsored recommendation"
      className={`relative flex min-h-[260px] flex-col justify-between rounded-3xl border border-primary/25 bg-gradient-to-br from-peach/25 via-card to-coral/10 p-6 shadow-soft transition hover:border-primary/40 ${className}`}
    >
      <div>
        {/* Top Sponsored Tag - Clearly distinct from organic cards */}
        <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
          <AdLabel label="Sponsored Partner" />
          <span className="text-[10px] text-muted-foreground/70">Verified Partner</span>
        </div>

        {isAdSense ? (
          <div className="mt-4 flex min-h-[140px] items-center justify-center">
            <ins
              className="adsbygoogle"
              style={{ display: "block" }}
              data-ad-client={settings.adsense_client_id}
              data-ad-slot={slot.adsenseSlotId || "in_feed"}
              data-ad-format="fluid"
            />
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Sparkles className="size-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Featured Learning Resource</span>
            </div>

            <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
              {title}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-3">
              {subtitle}
            </p>

            <div className="mt-4 rounded-xl border border-border/50 bg-background/60 p-2.5 text-[11px] text-muted-foreground">
              📚 Direct access to official syllabus blueprints, previous question papers, and cutoffs.
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      {!isAdSense && slot.customLink && slot.customLinkText && (
        <div className="mt-6 border-t border-border/40 pt-4">
          {isExternal ? (
            <Button asChild size="sm" className="w-full rounded-full shadow-soft text-xs">
              <a href={slot.customLink} target="_blank" rel="noopener noreferrer">
                <span>{slot.customLinkText}</span>
                <ExternalLink className="ml-1.5 size-3" />
              </a>
            </Button>
          ) : (
            <Button asChild size="sm" className="w-full rounded-full shadow-soft text-xs">
              <Link to={slot.customLink}>
                <span>{slot.customLinkText}</span>
                <ArrowRight className="ml-1.5 size-3" />
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
