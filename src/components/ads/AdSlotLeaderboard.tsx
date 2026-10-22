import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Building2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdSettings } from "@/lib/ad-settings";
import { AdLabel } from "./AdLabel";

interface AdSlotLeaderboardProps {
  className?: string;
}

export function AdSlotLeaderboard({ className = "" }: AdSlotLeaderboardProps) {
  const { data: settings } = useAdSettings();

  // If master ads or this specific slot is disabled, return null
  if (!settings?.ads_enabled || !settings?.slots?.leaderboard?.enabled) {
    return null;
  }

  const slot = settings.slots.leaderboard;
  const isAdSense = settings.provider === "adsense" && settings.adsense_client_id;
  const isExternal = slot.customLink?.startsWith("http://") || slot.customLink?.startsWith("https://");

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 ${className}`}
    >
      {/* Reserved container to prevent Cumulative Layout Shift (CLS) */}
      <div className="relative min-h-[90px] sm:min-h-[105px] w-full overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-r from-card via-muted/20 to-card p-3 sm:p-4 shadow-xs">
        {/* Ad Header Label */}
        <div className="mb-2 flex items-center justify-between">
          <AdLabel label="Sponsored Partner" />
          <span className="text-[10px] text-muted-foreground/60">Verified Educational Partner</span>
        </div>

        {isAdSense ? (
          /* Google AdSense Responsive Unit */
          <div className="flex h-full min-h-[60px] w-full items-center justify-center">
            <ins
              className="adsbygoogle"
              style={{ display: "block" }}
              data-ad-client={settings.adsense_client_id}
              data-ad-slot={slot.adsenseSlotId || "leaderboard"}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          /* Custom / Partner Banner Unit */
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
                  {slot.customTitle || "Top Indian Universities & Entrance Exam Prep 2026"}
                </h4>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {slot.customSubtitle || "Explore NIRF ranked colleges, accredited degree programs, and guaranteed scholarship opportunities."}
                </p>
              </div>
            </div>

            {/* Action CTA */}
            {slot.customLink && slot.customLinkText && (
              <div className="shrink-0">
                {isExternal ? (
                  <Button asChild size="sm" variant="outline" className="h-8 rounded-full border-primary/30 px-3 text-xs font-semibold text-primary hover:bg-primary/10">
                    <a href={slot.customLink} target="_blank" rel="noopener noreferrer">
                      <span>{slot.customLinkText}</span>
                      <ExternalLink className="ml-1.5 size-3" />
                    </a>
                  </Button>
                ) : (
                  <Button asChild size="sm" variant="outline" className="h-8 rounded-full border-primary/30 px-3 text-xs font-semibold text-primary hover:bg-primary/10">
                    <Link to={slot.customLink}>
                      <span>{slot.customLinkText}</span>
                      <ArrowRight className="ml-1.5 size-3" />
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
