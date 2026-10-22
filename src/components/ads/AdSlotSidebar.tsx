import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, ExternalLink, GraduationCap, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdSettings } from "@/lib/ad-settings";
import { AdLabel } from "./AdLabel";

interface AdSlotSidebarProps {
  className?: string;
}

export function AdSlotSidebar({ className = "" }: AdSlotSidebarProps) {
  const { data: settings } = useAdSettings();

  if (!settings?.ads_enabled || !settings?.slots?.sidebar?.enabled) {
    return null;
  }

  const slot = settings.slots.sidebar;
  const isAdSense = settings.provider === "adsense" && settings.adsense_client_id;
  const isExternal = slot.customLink?.startsWith("http://") || slot.customLink?.startsWith("https://");

  return (
    <aside
      aria-label="Advertisement"
      className={`relative w-full overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-b from-card via-muted/15 to-card p-5 shadow-soft ${className}`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <AdLabel label="Sponsored Partner" />
        <span className="text-[10px] text-muted-foreground/60">Mentorship & Prep</span>
      </div>

      {isAdSense ? (
        <div className="mt-4 flex min-h-[250px] w-full items-center justify-center">
          <ins
            className="adsbygoogle"
            style={{ display: "inline-block", width: "300px", height: "250px" }}
            data-ad-client={settings.adsense_client_id}
            data-ad-slot={slot.adsenseSlotId || "sidebar_mpu"}
          />
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 mb-3">
            <Users className="size-5" />
          </div>

          <h4 className="font-display text-base font-bold text-foreground">
            {slot.customTitle || "Need 1-on-1 Career Mentorship?"}
          </h4>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {slot.customSubtitle ||
              "Connect with verified Indian alumni from IITs, IIMs, and AIIMS to review your stream selection and college roadmap."}
          </p>

          <div className="mt-4 space-y-2 rounded-2xl border border-border/50 bg-background/60 p-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <GraduationCap className="size-3.5 text-primary" />
              <span>Verified Alumni Network</span>
            </div>
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Compass className="size-3.5 text-blue-600" />
              <span>Personalized 30-min Roadmaps</span>
            </div>
          </div>

          {slot.customLink && slot.customLinkText && (
            <div className="mt-5">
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
      )}
    </aside>
  );
}
