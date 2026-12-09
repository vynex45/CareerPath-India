import { useI18n } from "@/lib/i18n";
import {
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  type Lang,
} from "@/data/translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  const current = LANGUAGE_META[lang];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 rounded-lg px-2 text-xs"
          aria-label={`Select language (current: ${current.nativeName})`}
        >
          <Globe className="size-4 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline max-w-[78px] truncate">
            {current.nativeName}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-52 max-h-80 overflow-y-auto"
        aria-label="Language options"
      >
        {SUPPORTED_LANGUAGES.map((item) => {
          const active = item.code === lang;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => setLang(item.code)}
              className="flex items-center justify-between gap-2 text-xs cursor-pointer"
              aria-selected={active}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-foreground">
                  {item.nativeName}
                </span>
                {item.code !== "en" && (
                  <span className="text-[11px] text-muted-foreground">
                    {item.englishName}
                  </span>
                )}
              </span>
              {active && <Check className="size-3.5 text-primary shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LanguageChips({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang, setLang } = useI18n();

  return (
    <div
      role="group"
      aria-label="Choose display language"
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
    >
      {SUPPORTED_LANGUAGES.map((item) => {
        const active = item.code === lang;
        return (
          <button
            key={item.code}
            type="button"
            lang={item.code}
            onClick={() => setLang(item.code)}
            aria-pressed={active}
            className={`inline-flex items-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              compact ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
            } ${
              active
                ? "border-[#FF8317] bg-gradient-to-r from-[#FF8317] to-pink-600 text-white font-semibold shadow-xs"
                : "border-border/70 bg-card/80 text-foreground/85 hover:border-[#FF8317]/60 hover:text-primary"
            }`}
          >
            {item.nativeName}
          </button>
        );
      })}
    </div>
  );
}
