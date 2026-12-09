import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sparkles,
  MapPin,
  Building2,
  ExternalLink,
  AlertTriangle,
  BarChart3,
  Clock,
  RotateCcw,
} from "lucide-react";
import { colleges as localColleges } from "@/data/colleges";
import { SAMPLE_CUTOFFS } from "@/data/cutoffs";
import {
  INDIA_STATES_AND_UTS,
  RESERVATION_CATEGORIES,
  findIndiaState,
  type ReservationCategory,
} from "@/data/india";
import { usePersonalization } from "@/lib/personalization";
import { useI18n } from "@/lib/i18n";
import {
  filterColleges,
  getCutoffComparisonRows,
  getCutoffForCollege,
} from "@/lib/filters";

export const Route = createFileRoute("/colleges")({
  validateSearch: (search: Record<string, unknown>) => ({
    state: typeof search.state === "string" ? search.state : undefined,
  }),
  head: () => ({
    meta: [
      { title: "College Finder & Cutoffs — Top Indian Colleges | CareerPath India" },
      {
        name: "description",
        content:
          "Search 500+ Indian colleges — IITs, NITs, AIIMS, IIMs, private and government. Filter by state, quota, and category-wise cutoffs.",
      },
    ],
  }),
  component: CollegesPage,
});

type Row = {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  city: string | null;
  state: string | null;
  type: string;
  category: string | null;
  branches: string[] | null;
  fees_inr: string | null;
  nirf_rank: number | null;
  nirf_category: string | null;
  avg_package_inr: string | null;
  website?: string | null;
  description: string | null;
};

const EMPTY_COLLEGES: Row[] = [];

function CollegesPage() {
  const { state: searchState } = Route.useSearch();
  const { t } = useI18n();
  const {
    prefs,
    selectedStateObj,
    setStateSlug,
    setQuota,
    setCategory,
    setPwd,
  } = usePersonalization();

  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("all");
  const [streamFilter, setStreamFilter] = useState<string>("all");

  // Apply URL ?state= when navigating with a shared link
  useEffect(() => {
    if (searchState) {
      const matched = findIndiaState(searchState);
      if (matched && matched.slug !== prefs.state) {
        setStateSlug(matched.slug);
      }
    }
  }, [searchState, prefs.state, setStateSlug]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["colleges"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("colleges")
          .select("*")
          .eq("is_active", true)
          .order("nirf_rank", { ascending: true, nullsFirst: false })
          .limit(300);
        if (error) throw error;
        if (data?.length) {
          const builtInRows: Row[] = localColleges.map((college) => ({
            id: college.slug,
            slug: college.slug,
            name: college.name.en,
            short_name: college.name.en,
            city: college.city,
            state: college.state,
            type: college.type === "Private" ? "private" : "government",
            category: college.type,
            branches: college.courses,
            fees_inr: college.feesPerYearINR,
            avg_package_inr: college.placement,
            nirf_rank: college.nirfRank ?? null,
            nirf_category: college.nirfCategory ?? null,
            website: college.website,
            description: college.description.en,
          }));
          const merged = new Map(builtInRows.map((row) => [row.slug, row]));
          for (const databaseRow of data as Row[]) {
            const builtIn = merged.get(databaseRow.slug);
            merged.set(databaseRow.slug, {
              ...builtIn,
              ...databaseRow,
              website: databaseRow.website ?? builtIn?.website ?? null,
              nirf_category:
                databaseRow.nirf_category ?? builtIn?.nirf_category ?? null,
            });
          }
          return { rows: [...merged.values()], source: "database" as const };
        }
      } catch (error) {
        console.warn("Using the built-in college catalog:", error);
      }

      return {
        rows: localColleges.map((college) => ({
          id: college.slug,
          slug: college.slug,
          name: college.name.en,
          short_name: college.name.en,
          city: college.city,
          state: college.state,
          type: college.type === "Private" ? "private" : "government",
          category: college.type,
          branches: college.courses,
          fees_inr: college.feesPerYearINR,
          avg_package_inr: college.placement,
          nirf_rank: college.nirfRank ?? null,
          nirf_category: college.nirfCategory ?? null,
          website: college.website,
          description: college.description.en,
        })),
        source: "local" as const,
      };
    },
  });

  const rows = data?.rows ?? EMPTY_COLLEGES;
  const categories = useMemo(() => {
    const c = new Set<string>();
    rows.forEach((r) => {
      if (r.category) c.add(r.category);
    });
    return [...c].sort();
  }, [rows]);

  const filtered = useMemo(
    () =>
      filterColleges(rows, {
        q,
        type,
        category: streamFilter,
        stateSlug: prefs.state,
      }),
    [rows, q, type, streamFilter, prefs.state],
  );

  const collegesByState = filtered.reduce<Record<string, Row[]>>(
    (groups, row) => {
      const stateName = row.state || "Other locations";
      (groups[stateName] ??= []).push(row);
      return groups;
    },
    {},
  );
  const stateGroups = Object.entries(collegesByState).sort(([a], [b]) =>
    a.localeCompare(b),
  );

  const activeCategoryLabel =
    RESERVATION_CATEGORIES.find((c) => c.id === prefs.category)?.shortLabel ??
    "General";

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            College Finder & Category Cutoffs
          </div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            Discover your college
            {selectedStateObj ? ` in ${selectedStateObj.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} colleges · {activeCategoryLabel}
            {prefs.pwd ? " (PwD)" : ""} ·{" "}
            {prefs.quota === "home-state" ? t("personalize.homeState") : t("personalize.allIndia")}{" "}
            quota ·{" "}
            {data?.source === "local"
              ? "built-in catalog"
              : "database + curated catalog"}
          </p>
        </div>
        <Button asChild className="shadow-glow">
          <Link to="/tools/predictor">
            <Sparkles className="size-4 mr-1.5" /> AI College Predictor
          </Link>
        </Button>
      </div>

      {/* Filters & Category/Quota Bar */}
      <div className="mt-6 space-y-3 rounded-2xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <Input
            placeholder="Search colleges, city, branch"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search colleges"
          />
          <Sel
            ariaLabel="College type"
            value={type}
            onChange={setType}
            options={[
              ["all", "All types"],
              ["government", "Government"],
              ["private", "Private"],
            ]}
          />
          <Sel
            ariaLabel="Institution stream"
            value={streamFilter}
            onChange={setStreamFilter}
            options={[
              ["all", "All institutions"],
              ...categories.map((c) => [c, c] as [string, string]),
            ]}
          />
          <Sel
            ariaLabel={t("personalize.stateLabel")}
            value={prefs.state}
            onChange={setStateSlug}
            options={[
              ["all", t("personalize.allStates")],
              ...INDIA_STATES_AND_UTS.map((s) => [s.slug, s.name] as [string, string]),
            ]}
          />
          <Sel
            ariaLabel={t("personalize.categoryLabel")}
            value={prefs.category}
            onChange={(v) => setCategory(v as ReservationCategory)}
            options={RESERVATION_CATEGORIES.map((c) => [c.id, c.label])}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-muted-foreground">
              {t("personalize.quotaLabel")}:
            </span>
            <div className="inline-flex rounded-full border border-border/70 bg-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setQuota("home-state")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  prefs.quota === "home-state"
                    ? "bg-gradient-to-r from-[#FF8317] to-pink-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("personalize.homeState")}
              </button>
              <button
                type="button"
                onClick={() => setQuota("all-india")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  prefs.quota === "all-india"
                    ? "bg-gradient-to-r from-[#FF8317] to-pink-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("personalize.allIndia")}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPwd(!prefs.pwd)}
              aria-pressed={prefs.pwd}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                prefs.pwd
                  ? "border-[#FF8317] bg-[#FF8317]/15 text-[#FF8317]"
                  : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              PwD {prefs.pwd ? "✓" : ""}
            </button>
          </div>

          {(q || type !== "all" || streamFilter !== "all" || prefs.state !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setType("all");
                setStreamFilter("all");
                setStateSlug("all");
              }}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <RotateCcw className="size-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Cutoff Disclaimer Banner */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <AlertTriangle className="size-4 text-amber-600 shrink-0" />
          <span>
            <strong className="text-foreground">{t("cutoff.sampleBadge")}:</strong>{" "}
            Category-wise closing ranks/percentiles below are sample reference data for layout preview.{" "}
            <strong className="text-foreground">{t("cutoff.disclaimer")}</strong>
          </span>
        </span>
      </div>

      {isError && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          <span>Could not refresh live database; showing built-in catalog.</span>
          <Button size="sm" variant="outline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl border border-border/60 bg-card/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {stateGroups.map(([stateName, stateColleges]) => (
            <section key={stateName} aria-labelledby={`state-${stateName}`}>
              <div className="mb-4 flex items-baseline gap-3">
                <h2
                  id={`state-${stateName}`}
                  className="font-display text-xl font-semibold"
                >
                  {stateName}
                </h2>
                <span className="text-sm text-muted-foreground">
                  {stateColleges.length}{" "}
                  {stateColleges.length === 1 ? "college" : "colleges"}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stateColleges.map((c) => {
                  const cutoffRecord = getCutoffForCollege(c.slug, {
                    category: prefs.category,
                    pwd: prefs.pwd,
                    quota: prefs.quota,
                    cutoffs: SAMPLE_CUTOFFS,
                  });
                  const comparisonRows = cutoffRecord
                    ? getCutoffComparisonRows(
                        c.slug,
                        prefs.quota,
                        SAMPLE_CUTOFFS,
                      )
                    : [];

                  return (
                    <div
                      key={c.id}
                      className="group flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="outline" className="capitalize">
                            {c.type}
                          </Badge>
                          {c.nirf_category && (
                            <Badge variant="outline" className="text-[10px]">
                              NIRF {c.nirf_category}
                              {c.nirf_rank ? ` #${c.nirf_rank}` : ""}
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-lg font-semibold">
                          {c.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3" /> {c.city}, {c.state}
                        </p>
                        {c.description && (
                          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                            {c.description}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-1">
                          {(c.branches ?? []).slice(0, 4).map((b) => (
                            <Badge
                              key={b}
                              variant="secondary"
                              className="text-[10px]"
                            >
                              {b}
                            </Badge>
                          ))}
                        </div>

                        {/* Category-wise Cutoff Box */}
                        {cutoffRecord ? (
                          <div className="mt-4 rounded-xl border border-[#FF8317]/25 bg-gradient-to-br from-[#FFFCF7] to-[#FFF4E8] dark:from-muted/40 dark:to-orange-950/15 p-3 text-xs space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-foreground">
                                {cutoffRecord.exam} ({cutoffRecord.year})
                              </span>
                              <Badge
                                variant="outline"
                                className="text-[10px] border-amber-500/40 text-amber-700 dark:text-amber-300"
                              >
                                {cutoffRecord.isSample
                                  ? t("cutoff.sampleBadge")
                                  : "Verified"}
                              </Badge>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-muted-foreground">
                                {activeCategoryLabel}
                                {cutoffRecord.pwd ? " · PwD" : ""} (
                                {cutoffRecord.quota === "home-state"
                                  ? "Home State"
                                  : "All India"}
                                ):
                              </span>
                              <span className="font-bold text-[#FF8317]">
                                {cutoffRecord.closingValue}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {cutoffRecord.program} • {cutoffRecord.round}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border/50 text-[10px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="size-3" />
                                {t("cutoff.lastUpdated")}: {cutoffRecord.lastUpdated}
                              </span>
                              <a
                                href={cutoffRecord.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                              >
                                Official Source
                                <ExternalLink className="size-2.5" />
                              </a>
                            </div>
                            <p className="text-[10px] text-amber-700 dark:text-amber-300">
                              {t("cutoff.disclaimer")}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-4 rounded-xl border border-border/50 bg-muted/20 p-2.5 text-[11px] text-muted-foreground">
                            <div>
                              Category cutoffs vary by branch & counselling round ({activeCategoryLabel}).
                            </div>
                            {c.website && (
                              <a
                                href={c.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                              >
                                Check official admissions portal
                                <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <span className="truncate">
                            <Building2 className="mr-1 inline size-3" />
                            {c.fees_inr ?? "—"}
                          </span>
                          <span className="truncate text-right">
                            Avg: {c.avg_package_inr ?? "—"}
                          </span>
                        </div>

                        {comparisonRows.length > 0 && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="w-full h-8 rounded-xl text-xs gap-1.5"
                              >
                                <BarChart3 className="size-3.5 text-[#FF8317]" />
                                {t("cutoff.compareAll")}
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-lg max-h-[85dvh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="font-display text-xl font-bold">
                                  {c.name} — Category Cutoff Comparison
                                </DialogTitle>
                                <DialogDescription className="text-xs">
                                  {cutoffRecord?.program} ({cutoffRecord?.exam}{" "}
                                  {cutoffRecord?.year}) •{" "}
                                  {prefs.quota === "home-state"
                                    ? "Home State Quota"
                                    : "All India Quota"}
                                </DialogDescription>
                              </DialogHeader>

                              <div className="mt-3 overflow-x-auto rounded-xl border border-border/70">
                                <table className="w-full text-xs text-left">
                                  <thead className="bg-muted/40 border-b border-border/70">
                                    <tr>
                                      <th className="p-2.5 font-semibold">Category</th>
                                      <th className="p-2.5 font-semibold">Quota</th>
                                      <th className="p-2.5 font-semibold">Round</th>
                                      <th className="p-2.5 font-semibold text-right">
                                        {cutoffRecord?.metricLabel || "Cutoff"}
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border/60">
                                    {comparisonRows.map((row) => (
                                      <tr
                                        key={row.category}
                                        className={
                                          row.category === prefs.category
                                            ? "bg-[#FF8317]/10 font-semibold"
                                            : ""
                                        }
                                      >
                                        <td className="p-2.5">{row.label}</td>
                                        <td className="p-2.5 capitalize">
                                          {row.record?.quota === "home-state"
                                            ? "Home State"
                                            : "All India"}
                                        </td>
                                        <td className="p-2.5 text-muted-foreground">
                                          {row.record?.round ?? "—"}
                                        </td>
                                        <td className="p-2.5 text-right text-[#FF8317] font-bold">
                                          {row.record?.closingValue ?? "See portal"}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                <span>
                                  {t("cutoff.lastUpdated")}:{" "}
                                  {cutoffRecord?.lastUpdated} •{" "}
                                  {t("cutoff.disclaimer")}
                                </span>
                                {cutoffRecord?.sourceUrl && (
                                  <a
                                    href={cutoffRecord.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                                  >
                                    Official Portal
                                    <ExternalLink className="size-3" />
                                  </a>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
          {stateGroups.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border/80 bg-card/60 py-16 text-center text-sm text-muted-foreground">
              <p>No colleges match your selected state and filters.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 rounded-full"
                onClick={() => {
                  setQ("");
                  setType("all");
                  setStreamFilter("all");
                  setStateSlug("all");
                }}
              >
                Show All India Colleges
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Sel({
  ariaLabel,
  value,
  onChange,
  options,
}: {
  ariaLabel: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
    >
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
