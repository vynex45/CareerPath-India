import { useState } from "react";
import {
  Check,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  INCOME_BRACKETS,
  INDIA_STATES_AND_UTS,
  RESERVATION_CATEGORIES,
  type IncomeBracket,
  type ReservationCategory,
} from "@/data/india";
import { LANGUAGE_META } from "@/data/translations";
import { useI18n } from "@/lib/i18n";
import { usePersonalization } from "@/lib/personalization";

function PersonalizeFields({ onDone }: { onDone?: () => void }) {
  const { t } = useI18n();
  const {
    prefs,
    setStateSlug,
    setQuota,
    setCategory,
    setPwd,
    setIncomeBracket,
    resetPrefs,
  } = usePersonalization();

  const states = INDIA_STATES_AND_UTS.filter((s) => s.kind === "state");
  const uts = INDIA_STATES_AND_UTS.filter((s) => s.kind === "ut");

  return (
    <div className="space-y-4">
      {/* State / UT Select */}
      <div>
        <label
          htmlFor="personalize-state-select"
          className="block text-xs font-semibold text-foreground mb-1.5"
        >
          {t("personalize.stateLabel")}
        </label>
        <select
          id="personalize-state-select"
          aria-label={t("personalize.stateLabel")}
          value={prefs.state}
          onChange={(e) => setStateSlug(e.target.value)}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="all">{t("personalize.allStates")}</option>
          <optgroup label="States (28)">
            {states.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Union Territories (8)">
            {uts.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.name}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Quota: Home State vs All India */}
      <div>
        <span className="block text-xs font-semibold text-foreground mb-1.5">
          {t("personalize.quotaLabel")}
        </span>
        <div
          role="group"
          aria-label={t("personalize.quotaLabel")}
          className="grid grid-cols-2 gap-2"
        >
          <button
            type="button"
            onClick={() => setQuota("home-state")}
            aria-pressed={prefs.quota === "home-state"}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              prefs.quota === "home-state"
                ? "border-[#FF8317] bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-xs"
                : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("personalize.homeState")}
          </button>
          <button
            type="button"
            onClick={() => setQuota("all-india")}
            aria-pressed={prefs.quota === "all-india"}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              prefs.quota === "all-india"
                ? "border-[#FF8317] bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-xs"
                : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("personalize.allIndia")}
          </button>
        </div>
      </div>

      {/* Category */}
      <div>
        <span className="block text-xs font-semibold text-foreground mb-1.5">
          {t("personalize.categoryLabel")}
        </span>
        <div
          role="group"
          aria-label={t("personalize.categoryLabel")}
          className="flex flex-wrap gap-1.5"
        >
          {RESERVATION_CATEGORIES.map((cat) => {
            const active = prefs.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#FF8317] bg-[#FF8317]/15 text-[#FF8317]"
                    : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* PwD Toggle */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5">
        <label
          htmlFor="personalize-pwd-switch"
          className="text-xs font-medium text-foreground cursor-pointer"
        >
          {t("personalize.pwdLabel")}
        </label>
        <Switch
          id="personalize-pwd-switch"
          checked={prefs.pwd}
          onCheckedChange={setPwd}
        />
      </div>

      {/* Income Bracket */}
      <div>
        <label
          htmlFor="personalize-income-select"
          className="block text-xs font-semibold text-foreground mb-1.5"
        >
          {t("personalize.incomeLabel")}
        </label>
        <select
          id="personalize-income-select"
          value={prefs.incomeBracket}
          onChange={(e) => setIncomeBracket(e.target.value as IncomeBracket)}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {INCOME_BRACKETS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={resetPrefs}
          className="text-xs gap-1.5 text-muted-foreground"
        >
          <RotateCcw className="size-3.5" />
          {t("personalize.reset")}
        </Button>
        {onDone && (
          <Button
            type="button"
            size="sm"
            onClick={onDone}
            className="rounded-full bg-gradient-to-r from-[#FF8317] to-pink-600 text-white px-5 text-xs font-semibold"
          >
            <Check className="size-3.5 mr-1" />
            {t("personalize.done")}
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Navbar compact selectors on desktop, collapsing into a single "Personalize"
 * bottom sheet trigger on mobile (< md).
 */
export function NavbarPersonalizeControls() {
  const { t } = useI18n();
  const {
    prefs,
    selectedStateObj,
    setStateSlug,
    setCategory,
  } = usePersonalization();
  const [sheetOpen, setSheetOpen] = useState(false);

  const states = INDIA_STATES_AND_UTS.filter((s) => s.kind === "state");
  const uts = INDIA_STATES_AND_UTS.filter((s) => s.kind === "ut");
  const catShort =
    RESERVATION_CATEGORIES.find((c) => c.id === prefs.category)?.shortLabel ??
    "General";

  return (
    <div className="flex items-center gap-1">
      {/* Desktop (XL+) compact inline selectors */}
      <div className="hidden xl:flex items-center gap-1">
        <div className="relative flex items-center">
          <MapPin
            className="pointer-events-none absolute left-2 size-3.5 text-[#FF8317]"
            aria-hidden="true"
          />
          <select
            aria-label={t("personalize.stateLabel")}
            value={prefs.state}
            onChange={(e) => setStateSlug(e.target.value)}
            className="h-8 max-w-[114px] truncate rounded-full border border-border/70 bg-muted/40 pl-6.5 pr-2 text-[11px] font-medium text-foreground transition hover:border-[#FF8317]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">All India</option>
            <optgroup label="States">
              {states.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Union Territories">
              {uts.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <select
          aria-label={t("personalize.categoryLabel")}
          value={prefs.category}
          onChange={(e) =>
            setCategory(e.target.value as ReservationCategory)
          }
          className="h-8 max-w-[88px] rounded-full border border-border/70 bg-muted/40 px-2 text-[11px] font-medium text-foreground transition hover:border-[#FF8317]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {RESERVATION_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.shortLabel}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile / Tablet / Compact Laptop Bottom Sheet Trigger */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="xl:hidden h-8 rounded-full px-2 sm:px-2.5 text-[11px] gap-1 border-[#FF8317]/35 bg-[#FF8317]/5 text-foreground"
            aria-label={t("personalize.title")}
          >
            <SlidersHorizontal className="size-3.5 text-[#FF8317] shrink-0" />
            <span className="hidden min-[410px]:inline max-w-[78px] truncate">
              {selectedStateObj ? selectedStateObj.name : t("personalize.button")}
            </span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[85dvh] overflow-y-auto px-5 pb-6 pt-5"
        >
          <SheetHeader className="text-left pb-3 border-b border-border/60">
            <SheetTitle className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="size-4 text-[#FF8317]" />
              {t("personalize.title")}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {t("personalize.subtitle")} ({catShort}
              {prefs.pwd ? " · PwD" : ""})
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4">
            <PersonalizeFields onDone={() => setSheetOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/**
 * Rich hero personalization bar + first-visit dismissible prompt + language suggestion.
 */
export function HeroPersonalizeBar() {
  const { t, setLang } = useI18n();
  const {
    prefs,
    selectedStateObj,
    setStateSlug,
    setQuota,
    setCategory,
    setPwd,
    showStatePrompt,
    dismissStatePrompt,
    suggestedLanguage,
    dismissLanguageSuggestion,
  } = usePersonalization();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const states = INDIA_STATES_AND_UTS.filter((s) => s.kind === "state");
  const uts = INDIA_STATES_AND_UTS.filter((s) => s.kind === "ut");

  return (
    <div className="mx-auto mt-3.5 sm:mt-4 max-w-4xl space-y-2">
      {/* First-visit dismissible prompt */}
      {showStatePrompt && (
        <div
          role="status"
          className="mx-auto flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FF8317]/30 bg-gradient-to-r from-[#FFFCF7] via-[#FFF4E8] to-[#FFF0F6] dark:from-card dark:via-orange-950/20 dark:to-pink-950/20 px-3 py-1.5 text-[11px] shadow-2xs"
        >
          <div className="flex items-center gap-2 text-foreground font-medium">
            <MapPin className="size-3.5 text-[#FF8317] shrink-0" />
            <span>{t("personalize.prompt")}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={dismissStatePrompt}
              aria-label={t("personalize.dismiss")}
              className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop / Tablet Hero Personalization Bar */}
      <div className="hidden md:flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card/85 p-2 sm:p-2.5 shadow-soft backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 text-[#FF8317]" aria-hidden="true" />
          <select
            aria-label={t("personalize.stateLabel")}
            value={prefs.state}
            onChange={(e) => setStateSlug(e.target.value)}
            className="h-8 rounded-xl border border-input bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">{t("personalize.allStates")}</option>
            <optgroup label="States (28)">
              {states.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Union Territories (8)">
              {uts.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Home State vs All India Quota Toggle */}
        <div
          role="group"
          aria-label={t("personalize.quotaLabel")}
          className="inline-flex rounded-xl border border-border/70 bg-muted/40 p-0.5"
        >
          <button
            type="button"
            onClick={() => setQuota("home-state")}
            aria-pressed={prefs.quota === "home-state"}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              prefs.quota === "home-state"
                ? "bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("personalize.homeState")}
          </button>
          <button
            type="button"
            onClick={() => setQuota("all-india")}
            aria-pressed={prefs.quota === "all-india"}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
              prefs.quota === "all-india"
                ? "bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("personalize.allIndia")}
          </button>
        </div>

        {/* Category Selector */}
        <div className="flex items-center gap-1.5">
          <Users className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <select
            aria-label={t("personalize.categoryLabel")}
            value={prefs.category}
            onChange={(e) =>
              setCategory(e.target.value as ReservationCategory)
            }
            className="h-8 rounded-xl border border-input bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {RESERVATION_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* PwD Toggle Pill */}
        <button
          type="button"
          onClick={() => setPwd(!prefs.pwd)}
          aria-pressed={prefs.pwd}
          className={`h-8 rounded-xl border px-2.5 text-xs font-semibold transition ${
            prefs.pwd
              ? "border-[#FF8317] bg-[#FF8317]/15 text-[#FF8317]"
              : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          PwD {prefs.pwd ? "✓" : ""}
        </button>
      </div>

      {/* Mobile single Personalize pill opening Bottom Sheet */}
      <div className="md:hidden flex justify-center">
        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full max-w-sm rounded-2xl border-[#FF8317]/35 bg-card/90 h-10 justify-between px-3.5 text-xs shadow-soft"
            >
              <span className="flex items-center gap-2 font-semibold text-foreground">
                <SlidersHorizontal className="size-4 text-[#FF8317]" />
                <span>
                  {selectedStateObj ? selectedStateObj.name : "All India"} ·{" "}
                  {
                    RESERVATION_CATEGORIES.find((c) => c.id === prefs.category)
                      ?.shortLabel
                  }
                  {prefs.pwd ? " · PwD" : ""}
                </span>
              </span>
              <Badge className="bg-gradient-to-r from-[#FF8317] to-pink-600 text-white text-[10px]">
                {t("personalize.button")}
              </Badge>
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="rounded-t-3xl max-h-[85dvh] overflow-y-auto px-5 pb-6 pt-5"
          >
            <SheetHeader className="text-left pb-3 border-b border-border/60">
              <SheetTitle className="font-display text-lg font-bold">
                {t("personalize.title")}
              </SheetTitle>
              <SheetDescription className="text-xs">
                {t("personalize.subtitle")}
              </SheetDescription>
            </SheetHeader>
            <div className="mt-4">
              <PersonalizeFields onDone={() => setMobileSheetOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Non-intrusive State -> Language Suggestion */}
      {suggestedLanguage && selectedStateObj && (
        <div
          role="status"
          className="mx-auto flex w-fit flex-wrap items-center justify-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-xs"
        >
          <span className="text-muted-foreground">
            {selectedStateObj.name}: {t("personalize.langSuggest")}{" "}
            <strong className="text-foreground">
              {LANGUAGE_META[suggestedLanguage].nativeName}
            </strong>
            ?
          </span>
          <button
            type="button"
            onClick={() => setLang(suggestedLanguage)}
            className="rounded-full bg-[#FF8317] px-2.5 py-0.5 text-[11px] font-bold text-white hover:opacity-90"
          >
            {t("personalize.langAccept")}
          </button>
          <button
            type="button"
            onClick={dismissLanguageSuggestion}
            aria-label={t("personalize.dismiss")}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
