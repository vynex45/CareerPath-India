import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  Bell,
  BellRing,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  List,
  MessageCircle,
  Search,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { WhatsAppOptInDialog } from "@/components/deadlines/WhatsAppOptInDialog";
import {
  filterDeadlines,
  getAllDeadlines,
  type DeadlineItem,
  type DeadlineKind,
} from "@/data/deadlines";
import {
  INDIA_STATES_AND_UTS,
  RESERVATION_CATEGORIES,
  findIndiaState,
  type ReservationCategory,
} from "@/data/india";
import { downloadICS, getGoogleCalendarUrl } from "@/lib/deadlines/calendar";
import { useI18n } from "@/lib/i18n";
import {
  REMINDER_OFFSET_OPTIONS,
  buildReminderSchedules,
  getLocalReminders,
  getLocalWhatsAppState,
  saveLocalReminders,
  type ReminderOffsetDays,
  type ScheduledReminderRecord,
} from "@/lib/notifications/reminders";
import { scheduleDeadlineRemindersServer } from "@/lib/notifications/whatsapp.server";
import { usePersonalization } from "@/lib/personalization";

export const Route = createFileRoute("/deadlines")({
  validateSearch: (search: Record<string, unknown>) => ({
    state: typeof search.state === "string" ? search.state : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Deadlines & Exam Dates — CareerPath India" },
      {
        name: "description",
        content:
          "Upcoming entrance exams, application windows, and scholarship deadlines filtered by state and category, with calendar export and WhatsApp reminders.",
      },
    ],
  }),
  component: DeadlinesPage,
});

function DeadlinesPage() {
  const { state: searchState } = Route.useSearch();
  const { t } = useI18n();
  const { prefs, selectedStateObj, setStateSlug, setCategory } =
    usePersonalization();
  const scheduleServer = useServerFn(scheduleDeadlineRemindersServer);

  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<DeadlineKind | "all">("all");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [reminders, setReminders] = useState<ScheduledReminderRecord[]>([]);
  const [whatsAppState, setWhatsAppState] = useState(() =>
    getLocalWhatsAppState(),
  );
  const [optInOpen, setOptInOpen] = useState(false);

  useEffect(() => {
    if (searchState) {
      const matched = findIndiaState(searchState);
      if (matched && matched.slug !== prefs.state) {
        setStateSlug(matched.slug);
      }
    }
  }, [searchState, prefs.state, setStateSlug]);

  useEffect(() => {
    setReminders(getLocalReminders());
    setWhatsAppState(getLocalWhatsAppState());
    const sync = () => {
      setReminders(getLocalReminders());
      setWhatsAppState(getLocalWhatsAppState());
    };
    window.addEventListener("cp:reminders-updated", sync);
    window.addEventListener("cp:whatsapp-updated", sync);
    return () => {
      window.removeEventListener("cp:reminders-updated", sync);
      window.removeEventListener("cp:whatsapp-updated", sync);
    };
  }, []);

  const allItems = useMemo(() => getAllDeadlines(today), [today]);
  const filtered = useMemo(
    () =>
      filterDeadlines(allItems, {
        stateSlug: prefs.state,
        category: prefs.category,
        pwd: prefs.pwd,
        kind,
        q,
      }),
    [allItems, prefs.state, prefs.category, prefs.pwd, kind, q],
  );

  function getItemOffsets(itemId: string): ReminderOffsetDays[] {
    return reminders
      .filter((r) => r.itemId === itemId && r.status !== "cancelled")
      .map((r) => r.offsetDays);
  }

  async function toggleReminderOffset(
    item: DeadlineItem,
    offset: ReminderOffsetDays,
    checked: boolean,
  ) {
    const current = getLocalReminders();
    const existingKeys = new Set(current.map((r) => r.dedupeKey));
    const recipient = whatsAppState.phoneE164 || "local-browser";

    if (checked) {
      const created = buildReminderSchedules(item, [offset], recipient, {
        phoneE164: whatsAppState.phoneE164 || undefined,
        existingKeys,
      });
      if (created.length === 0) {
        toast.info("That reminder window has already passed for this deadline.");
        return;
      }
      const next = [...current, ...created];
      saveLocalReminders(next);
      setReminders(next);

      if (whatsAppState.verified && whatsAppState.subscribed && whatsAppState.phoneE164) {
        try {
          await scheduleServer({
            data: {
              phone: whatsAppState.phoneE164,
              itemId: item.id,
              itemTitle: item.title,
              itemKind: item.kind,
              dueDate: item.dueDate,
              officialUrl: item.officialUrl,
              offsets: [offset],
            },
          });
          toast.success(`WhatsApp reminder scheduled (${offset}d before).`);
        } catch {
          toast.success(`Browser reminder saved (${offset}d before).`);
        }
      } else {
        toast.success(`Reminder saved (${offset}d before).`);
      }
    } else {
      const next = current.filter(
        (r) => !(r.itemId === item.id && r.offsetDays === offset),
      );
      saveLocalReminders(next);
      setReminders(next);
      toast.info(`Removed ${offset}-day reminder.`);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-20">
      {/* Header */}
      <section className="border-b border-border/60 bg-gradient-to-br from-peach/25 via-background to-pink-500/10 py-10 sm:py-14">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF8317]/30 bg-[#FF8317]/10 px-3.5 py-1 text-xs font-semibold text-[#FF8317] mb-3">
                <BellRing className="size-3.5" />
                <span>
                  {selectedStateObj ? selectedStateObj.name : "All India"} •{" "}
                  {
                    RESERVATION_CATEGORIES.find((c) => c.id === prefs.category)
                      ?.shortLabel
                  }
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
                {t("deadlines.title")}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t("deadlines.subtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                onClick={() => setOptInOpen(true)}
                className="rounded-full bg-gradient-to-r from-[#FF8317] to-pink-600 text-white shadow-soft gap-2 text-xs font-semibold"
              >
                <MessageCircle className="size-4" />
                {whatsAppState.verified && whatsAppState.subscribed
                  ? "WhatsApp Alerts Active"
                  : t("deadlines.whatsappAlerts")}
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full gap-1.5 text-xs">
                <Link to="/alert-preferences">
                  <Settings className="size-3.5" />
                  {t("deadlines.preferences")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl px-4 py-8">
        {/* Filter & View Bar */}
        <div className="rounded-3xl border border-border/60 bg-card/85 p-4 sm:p-5 shadow-soft backdrop-blur space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search exam, scholarship, or board..."
                className="h-10 rounded-xl pl-9 text-xs"
              />
            </div>

            <select
              aria-label={t("personalize.stateLabel")}
              value={prefs.state}
              onChange={(e) => setStateSlug(e.target.value)}
              className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              <option value="all">{t("personalize.allStates")}</option>
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label={t("personalize.categoryLabel")}
              value={prefs.category}
              onChange={(e) =>
                setCategory(e.target.value as ReservationCategory)
              }
              className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              {RESERVATION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <div className="flex items-center justify-end gap-1.5">
              <Button
                type="button"
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="flex-1 h-10 rounded-xl text-xs gap-1.5"
              >
                <List className="size-3.5" />
                {t("deadlines.listView")}
              </Button>
              <Button
                type="button"
                variant={viewMode === "calendar" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("calendar")}
                className="flex-1 h-10 rounded-xl text-xs gap-1.5"
              >
                <CalendarIcon className="size-3.5" />
                {t("deadlines.calendarView")}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "All"],
                  ["exam", "Exams"],
                  ["application", "Applications"],
                  ["scholarship", "Scholarships"],
                  ["govt-job", "Govt Jobs"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setKind(val)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    kind === val
                      ? "bg-gradient-to-r from-[#FF8317] to-pink-600 text-white"
                      : "bg-muted/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              Showing <strong className="text-foreground">{filtered.length}</strong>{" "}
              upcoming deadlines
            </span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-xs text-muted-foreground">
          <AlertTriangle className="size-4 text-amber-600 shrink-0" />
          <span>
            <strong className="text-foreground">{t("cutoff.sampleBadge")}:</strong>{" "}
            Dates marked as Sample are placeholders for planning.{" "}
            <strong className="text-foreground">{t("cutoff.disclaimer")}</strong>
          </span>
        </div>

        {viewMode === "calendar" ? (
          <DeadlinesCalendarView
            monthDate={calendarMonth}
            onChangeMonth={setCalendarMonth}
            items={filtered}
          />
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center">
            <CalendarIcon className="mx-auto size-10 text-muted-foreground/60" />
            <h2 className="mt-3 font-display text-lg font-semibold">
              No matching deadlines
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Try switching to All India or clearing your search filter.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 rounded-full"
              onClick={() => {
                setQ("");
                setKind("all");
                setStateSlug("all");
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const selectedOffsets = getItemOffsets(item.id);
              const daysLeft = Math.ceil(
                (new Date(item.dueDate).getTime() - Date.now()) / 86_400_000,
              );

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-5 shadow-soft transition hover:border-[#FF8317]/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {item.kind.replace("-", " ")}
                        </Badge>
                        {item.isSample && (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-amber-500/40 text-amber-700 dark:text-amber-300"
                          >
                            {t("cutoff.sampleBadge")}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#FF8317]">
                        {daysLeft > 0 ? `${daysLeft}d left` : "Today"}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold leading-snug text-foreground">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.conductingBody} • {item.stateScope.join(", ")}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                      {item.description}
                    </p>

                    <div className="mt-3 rounded-xl border border-[#FF8317]/20 bg-[#FF8317]/5 px-3 py-2 text-xs font-semibold text-foreground flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarIcon className="size-3.5 text-[#FF8317]" />
                        {new Date(item.dueDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-[10px] font-normal text-muted-foreground">
                        {t("cutoff.lastUpdated")}: {item.lastUpdated}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* Remind me Popover */}
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            size="sm"
                            variant={selectedOffsets.length > 0 ? "default" : "outline"}
                            className="h-8 rounded-full text-xs gap-1.5"
                          >
                            <Bell className="size-3.5" />
                            {selectedOffsets.length > 0
                              ? `${t("deadlines.reminderSaved")} (${selectedOffsets.join(",")}d)`
                              : t("deadlines.remindMe")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-64 p-3 space-y-2.5">
                          <div className="text-xs font-semibold text-foreground">
                            Notify me before deadline:
                          </div>
                          {REMINDER_OFFSET_OPTIONS.map((offset) => {
                            const checked = selectedOffsets.includes(offset);
                            return (
                              <label
                                key={offset}
                                className="flex items-center gap-2 text-xs cursor-pointer"
                              >
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={(v) =>
                                    void toggleReminderOffset(item, offset, v === true)
                                  }
                                />
                                <span>
                                  {offset} {offset === 1 ? "day" : "days"} before
                                </span>
                              </label>
                            );
                          })}
                          <div className="pt-2 border-t border-border/50">
                            <button
                              type="button"
                              onClick={() => setOptInOpen(true)}
                              className="text-[11px] font-semibold text-[#FF8317] hover:underline"
                            >
                              {whatsAppState.verified
                                ? "✓ Connected to WhatsApp alerts"
                                : "Enable WhatsApp alerts →"}
                            </button>
                          </div>
                        </PopoverContent>
                      </Popover>

                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        Official Portal <ExternalLink className="size-3" />
                      </a>
                    </div>

                    {/* Calendar Export Row */}
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <a
                        href={getGoogleCalendarUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-foreground inline-flex items-center gap-1"
                      >
                        <CalendarIcon className="size-3" />
                        {t("deadlines.addToGoogle")}
                      </a>
                      <button
                        type="button"
                        onClick={() => downloadICS(item)}
                        className="hover:text-foreground inline-flex items-center gap-1"
                      >
                        <Download className="size-3" />
                        {t("deadlines.downloadIcs")}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <WhatsAppOptInDialog open={optInOpen} onOpenChange={setOptInOpen} />
    </div>
  );
}

function DeadlinesCalendarView({
  monthDate,
  onChangeMonth,
  items,
}: {
  monthDate: Date;
  onChangeMonth: (next: Date) => void;
  items: DeadlineItem[];
}) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const byDay = new Map<number, DeadlineItem[]>();
  for (const item of items) {
    const [iy, im, id] = item.dueDate.split("-").map(Number);
    if (iy === year && im - 1 === month) {
      const list = byDay.get(id) ?? [];
      list.push(item);
      byDay.set(id, list);
    }
  }

  return (
    <div className="mt-6 rounded-3xl border border-border/70 bg-card p-4 sm:p-6 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-bold">
          {monthDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8 rounded-full"
            aria-label="Previous month"
            onClick={() => onChangeMonth(new Date(year, month - 1, 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8 rounded-full"
            aria-label="Next month"
            onClick={() => onChangeMonth(new Date(year, month + 1, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted-foreground mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          const dayItems = day ? byDay.get(day) ?? [] : [];
          return (
            <div
              key={idx}
              className={`min-h-20 rounded-xl border p-1.5 text-left text-xs ${
                day
                  ? dayItems.length > 0
                    ? "border-[#FF8317]/40 bg-[#FF8317]/5"
                    : "border-border/50 bg-background/50"
                  : "border-transparent"
              }`}
            >
              {day && (
                <>
                  <div className="font-semibold text-[11px] text-foreground">
                    {day}
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayItems.slice(0, 2).map((it) => (
                      <a
                        key={it.id}
                        href={it.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={it.title}
                        className="block truncate rounded bg-gradient-to-r from-[#FF8317] to-pink-600 px-1.5 py-0.5 text-[10px] font-medium text-white"
                      >
                        {it.title}
                      </a>
                    ))}
                    {dayItems.length > 2 && (
                      <div className="text-[10px] text-primary font-semibold">
                        +{dayItems.length - 2} more
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
