import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, MapPin, Building2 } from "lucide-react";
import { colleges as localColleges } from "@/data/colleges";

export const Route = createFileRoute("/colleges")({
  head: () => ({
    meta: [
      { title: "College Finder — Top Indian Colleges | CareerPath India" },
      {
        name: "description",
        content:
          "Search 500+ Indian colleges — IITs, NITs, AIIMS, IIMs, private and government. Filter by state, branch and fees.",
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
  description: string | null;
};

const EMPTY_COLLEGES: Row[] = [];

function CollegesPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [state, setState] = useState<string>("all");

  const { data, isLoading } = useQuery({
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
            description: college.description.en,
          }));
          const merged = new Map(builtInRows.map((row) => [row.slug, row]));
          for (const databaseRow of data as Row[]) {
            const builtIn = merged.get(databaseRow.slug);
            merged.set(databaseRow.slug, {
              ...builtIn,
              ...databaseRow,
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
          description: college.description.en,
        })),
        source: "local" as const,
      };
    },
  });

  const rows = data?.rows ?? EMPTY_COLLEGES;
  const { categories, states } = useMemo(() => {
    const c = new Set<string>(),
      s = new Set<string>();
    rows.forEach((r) => {
      if (r.category) c.add(r.category);
      if (r.state) s.add(r.state);
    });
    return { categories: [...c].sort(), states: [...s].sort() };
  }, [rows]);

  const filtered = rows.filter((r) => {
    if (type !== "all" && r.type !== type) return false;
    if (category !== "all" && r.category !== category) return false;
    if (state !== "all" && r.state !== state) return false;
    if (
      q &&
      !`${r.name} ${r.city} ${r.state} ${(r.branches || []).join(" ")}`
        .toLowerCase()
        .includes(q.toLowerCase())
    )
      return false;
    return true;
  });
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

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            College Finder
          </div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            Discover your college
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} colleges · government & private ·{" "}
            {data?.source === "local"
              ? "built-in catalog (local mode)"
              : "database + curated catalog"}
          </p>
        </div>
        <Button asChild className="shadow-glow">
          <Link to="/tools/predictor">
            <Sparkles className="size-4" /> AI College Predictor
          </Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-3 rounded-2xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur sm:grid-cols-2 xl:grid-cols-5">
        <Input
          placeholder="Search colleges, city, branch"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Sel
          value={type}
          onChange={setType}
          options={[
            ["all", "All types"],
            ["government", "Government"],
            ["private", "Private"],
          ]}
        />
        <Sel
          value={category}
          onChange={setCategory}
          options={[
            ["all", "All streams"],
            ...categories.map((c) => [c, c] as [string, string]),
          ]}
        />
        <Sel
          value={state}
          onChange={setState}
          options={[
            ["all", "All states"],
            ...states.map((s) => [s, s] as [string, string]),
          ]}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Colleges are grouped by state. NIRF ranks are category-specific, and
        fees and admission cutoffs can change; check each college’s official
        site.
      </p>

      {isLoading ? (
        <div className="mt-10 text-center text-muted-foreground">
          Loading colleges…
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
                {stateColleges.map((c) => (
                  <div
                    key={c.id}
                    className="group rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
                  >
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
                      <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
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
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                      <span>
                        <Building2 className="mr-1 inline size-3" />{" "}
                        {c.fees_inr ?? "—"}
                      </span>
                      <span>Avg pkg: {c.avg_package_inr ?? "—"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {stateGroups.length === 0 && (
            <div className="py-16 text-center text-sm text-muted-foreground">
              No colleges match your filters.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Sel({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
    >
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
