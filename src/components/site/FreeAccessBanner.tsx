import { Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, CheckCircle2, Gift, Sparkles } from "lucide-react";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

const UNLOCKED_HIGHLIGHTS = [
  "AI Career Assessment",
  "500+ Careers",
  "Colleges & Cutoffs",
  "Entrance Exams",
  "Scholarships & Govt Jobs",
  "Personalized Roadmaps",
  "AI Counselor Chat",
];

export function FreeAccessBanner() {
  const { data: campaign } = useFreeAccessCampaign();
  const { t, lang } = useI18n();

  if (!campaign) return null;

  if (campaign.isExpired) {
    return (
      <section
        aria-label="Free access campaign ended notice"
        className="container mx-auto max-w-7xl px-4 pt-5 sm:pt-7"
      >
        <div className="relative overflow-hidden rounded-3xl border border-amber-500/35 bg-gradient-to-r from-[#FFFCF7] via-amber-50/70 to-[#FFF5F7] dark:from-card dark:via-amber-950/20 dark:to-card p-5 sm:p-6 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <span>Campaign Ended • Previous Plans Restored</span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-[#202033] dark:text-foreground">
                {campaign.config.expiredMessage}
              </p>
              <p className="text-xs text-muted-foreground">
                Your account, saved items, and progress remain intact. No automatic charges were made.
              </p>
            </div>
            <Button
              asChild
              size="sm"
              className="shrink-0 rounded-2xl bg-[#FF8317] hover:bg-[#e0710e] text-white font-semibold px-5 h-10 shadow-soft"
            >
              <Link to="/pricing">
                View Plans <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (!campaign.isFreeAccessActive) {
    return null;
  }

  const formattedEndDate = new Date(campaign.config.endDate).toLocaleDateString(
    lang === "en" ? "en-IN" : `${lang}-IN`,
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <section
      aria-label="3 Months Free Access Campaign Announcement"
      className="container mx-auto max-w-7xl px-4 pt-5 sm:pt-7"
    >
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#FF8317]/30 bg-gradient-to-br from-[#FFFCF7] via-[#FFF3E6] to-[#FFEBF3] dark:from-card dark:via-orange-950/25 dark:to-pink-950/25 shadow-glow">
        {/* Top orange-to-pink gradient bar */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#FF8317] via-rose-500 to-pink-600"
        />

        {/* Soft ambient glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-pink-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -bottom-16 size-64 rounded-full bg-[#FF8317]/15 blur-3xl"
        />

        <div className="relative p-5 sm:p-7 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF8317] to-pink-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
                <Gift className="size-3.5" />
                <span>{t("campaign.badge")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF8317]/30 bg-white/80 dark:bg-card/80 px-3 py-1 text-[11px] font-semibold text-[#202033] dark:text-foreground">
                <Calendar className="size-3.5 text-[#FF8317]" />
                <span>
                  {formattedEndDate} ({campaign.daysRemaining}{" "}
                  {campaign.daysRemaining === 1 ? "day" : "days"} left)
                </span>
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#202033] dark:text-foreground">
              <span className="bg-gradient-to-r from-[#FF8317] via-rose-500 to-pink-600 bg-clip-text text-transparent">
                {t("campaign.title")}
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#4A4C62] dark:text-muted-foreground leading-relaxed max-w-2xl">
              {t("campaign.subtitle")}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              {UNLOCKED_HIGHLIGHTS.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full border border-[#FF8317]/20 bg-white/75 dark:bg-background/60 px-2.5 py-1 text-[11px] font-medium text-[#202033] dark:text-foreground"
                >
                  <CheckCircle2 className="size-3 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-2xl bg-gradient-to-r from-[#FF8317] via-rose-500 to-pink-600 hover:opacity-95 text-white font-bold px-7 text-sm shadow-glow border-0 transition-transform hover:scale-[1.02] active:scale-[0.99]"
            >
              <Link to="/assessment">
                <Sparkles className="mr-2 size-4" />
                {t("campaign.cta")}
              </Link>
            </Button>
            <span className="text-[11px] font-medium text-center lg:text-right text-[#70738A] dark:text-muted-foreground">
              {t("campaign.noCard")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
