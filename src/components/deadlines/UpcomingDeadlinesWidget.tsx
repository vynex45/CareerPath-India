import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  Calendar,
  Download,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { filterDeadlines, getAllDeadlines } from "@/data/deadlines";
import { downloadICS, getGoogleCalendarUrl } from "@/lib/deadlines/calendar";
import { usePersonalization } from "@/lib/personalization";
import { useI18n } from "@/lib/i18n";

export function UpcomingDeadlinesWidget() {
  const { t } = useI18n();
  const { prefs, selectedStateObj } = usePersonalization();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const items = useMemo(() => {
    const all = getAllDeadlines(today);
    return filterDeadlines(all, {
      stateSlug: prefs.state,
      category: prefs.category,
      pwd: prefs.pwd,
    }).slice(0, 4);
  }, [today, prefs.state, prefs.category, prefs.pwd]);

  if (items.length === 0) return null;

  return (
    <section className="container mx-auto max-w-7xl px-3 sm:px-4 py-6 sm:py-8">
      <div className="rounded-2xl sm:rounded-3xl border border-[#FF8317]/25 bg-gradient-to-br from-[#FFFCF7] via-card to-[#FFF0F6]/50 dark:from-card dark:via-card dark:to-pink-950/15 p-4 sm:p-6 lg:p-7 shadow-soft">
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF8317]/25 bg-[#FF8317]/10 px-3 py-0.5 text-xs font-semibold text-[#FF8317] mb-2">
              <BellRing className="size-3.5" />
              <span>
                {selectedStateObj ? `${selectedStateObj.name} + All India` : "All India"}
              </span>
            </div>
            <h2 className="font-display text-[clamp(1.25rem,2.3vw,1.75rem)] font-bold tracking-tight text-foreground">
              {t("deadlines.widgetTitle")}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              {t("deadlines.subtitle")}
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-[#FF8317]/40 text-xs font-semibold"
          >
            <Link to="/deadlines">
              {t("deadlines.viewAll")}
            </Link>
          </Button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const daysLeft = Math.ceil(
              (new Date(item.dueDate).getTime() - Date.now()) / 86_400_000,
            );
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-4 shadow-2xs transition hover:border-[#FF8317]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {item.kind.replace("-", " ")}
                    </Badge>
                    <span className="text-[11px] font-semibold text-[#FF8317]">
                      {daysLeft > 0 ? `${daysLeft}d left` : "Due"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-foreground line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted-foreground truncate">
                    {item.conductingBody}
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Calendar className="size-3.5 text-primary shrink-0" />
                    <span>
                      {new Date(item.dueDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between gap-2 text-[11px]">
                  <a
                    href={getGoogleCalendarUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    + Calendar <ExternalLink className="size-2.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadICS(item)}
                    className="font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                  >
                    <Download className="size-3" /> .ics
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>
            {t("cutoff.sampleBadge")}: {t("cutoff.disclaimer")}
          </span>
          <Link
            to="/alert-preferences"
            className="font-semibold text-[#FF8317] hover:underline inline-flex items-center gap-1"
          >
            Manage WhatsApp Alerts <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
