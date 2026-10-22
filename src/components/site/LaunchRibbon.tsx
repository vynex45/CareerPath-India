import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles, ArrowRight, X, Rocket } from "lucide-react";
import { useLaunchRibbon, type LaunchRibbonStyle } from "@/lib/launch-ribbon";

const STYLE_CLASSES: Record<LaunchRibbonStyle, string> = {
  coral: "bg-gradient-to-r from-orange-500 via-coral to-pink-600 text-white shadow-md shadow-primary/10",
  emerald: "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-emerald-500/10",
  purple: "bg-gradient-to-r from-purple-700 via-indigo-600 to-violet-700 text-white shadow-md shadow-purple-500/10",
  amber: "bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 text-white shadow-md shadow-amber-500/10",
};

export function LaunchRibbon() {
  const { data: ribbon } = useLaunchRibbon();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isDismissed = sessionStorage.getItem("careerpath_ribbon_dismissed") === "true";
      setDismissed(isDismissed);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("careerpath_ribbon_dismissed", "true");
    }
  };

  if (!ribbon || !ribbon.enabled || dismissed) {
    return null;
  }

  const gradientClass = STYLE_CLASSES[ribbon.style] || STYLE_CLASSES.coral;

  return (
    <div
      role="banner"
      aria-label="Announcement banner"
      className={`relative z-40 w-full transition-all duration-300 ${gradientClass}`}
    >
      <div className="container mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
        {/* Ribbon Content */}
        <div className="flex flex-1 flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          {/* Badge with pulse dot */}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs ring-1 ring-white/30">
            <span className="size-1.5 animate-ping rounded-full bg-white" />
            <Rocket className="size-3" />
            <span>{ribbon.badge}</span>
          </span>

          {/* Message Text */}
          <span className="font-medium text-white/95 leading-snug">
            {ribbon.message}
          </span>
        </div>

        {/* Action Link & Dismiss */}
        <div className="flex items-center gap-3 shrink-0">
          {ribbon.link && ribbon.linkText && (
            <ButtonLink link={ribbon.link} linkText={ribbon.linkText} />
          )}

          {ribbon.isDismissible && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss announcement ribbon"
              className="rounded-full p-1 text-white/80 transition hover:bg-white/20 hover:text-white focus:outline-hidden focus:ring-2 focus:ring-white/50"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ButtonLink({ link, linkText }: { link: string; linkText: string }) {
  const isExternal = link.startsWith("http://") || link.startsWith("https://");

  if (isExternal) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-foreground shadow-xs transition hover:bg-white/90 hover:scale-105 active:scale-95"
      >
        <span>{linkText}</span>
        <ArrowRight className="size-3" />
      </a>
    );
  }

  return (
    <Link
      to={link}
      className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-foreground shadow-xs transition hover:bg-white/90 hover:scale-105 active:scale-95"
    >
      <span>{linkText}</span>
      <ArrowRight className="size-3" />
    </Link>
  );
}
