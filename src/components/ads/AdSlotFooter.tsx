import { Link } from "@tanstack/react-router";
import { ArrowRight, Brain, ExternalLink, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdSettings } from "@/lib/ad-settings";
import { AdLabel } from "./AdLabel";

interface AdSlotFooterProps {
  className?: string;
}

export function AdSlotFooter({ className = "" }: AdSlotFooterProps) {
  const { data: settings } = useAdSettings();

  if (!settings?.ads_enabled || !settings?.slots?.footer?.enabled) {
    return null;
  }

  const slot = settings.slots.footer;
  const isAdSense = settings.provider === "adsense" && settings.adsense_client_id;
  const isExternal = slot.customLink?.startsWith("http://") || slot.customLink?.startsWith("https://");

  return (
    <aside
      aria-label="Partner advertisement"
      className={`mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 ${className}`}
    >
      <div className="relative min-h-[90px] w-full overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-r from-card via-peach/10 to-card p-4 shadow-xs">
        <div className="mb-2 flex items-center justify-between">
          <AdLabel label="Sponsored Partner" />
          <span className="text-[10px] text-muted-foreground/60">Career & Assessment Partner</span>
        </div>

        {isAdSense ? (
          <div className="flex h-full min-h-[60px] w-full items-center justify-center">
            <ins
              className="adsbygoogle"
              style={{ display: "block" }}
              data-ad-client={settings.adsense_client_id}
              data-ad-slot={slot.adsenseSlotId || "footer_anchor"}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Brain className="size-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  {slot.customTitle || "Free AI Career Guidance For All Indian Students"}
                </h4>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {slot.customSubtitle || "Discover your ideal career, calculate college cutoffs, and track admission deadlines."}
                </p>
              </div>
            </div>

            {slot.customLink && slot.customLinkText && (
              <div className="shrink-0">
                {isExternal ? (
                  <Button asChild size="sm" variant="outline" className="h-8 rounded-full text-xs font-semibold">
                    <a href={slot.customLink} target="_blank" rel="noopener noreferrer">
                      <span>{slot.customLinkText}</span>
                      <ExternalLink className="ml-1.5 size-3" />
                    </a>
                  </Button>
                ) : (
                  <Button asChild size="sm" variant="outline" className="h-8 rounded-full text-xs font-semibold">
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
