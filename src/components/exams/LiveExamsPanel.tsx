import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { useLiveExams } from "./useLiveExams";

const STATUS_STYLE: Record<string, string> = {
  registration_open: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
  upcoming: "bg-primary/10 text-primary border-primary/30",
  registration_closed: "bg-amber-500/15 text-amber-600 border-amber-500/30",
  ongoing: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  result_declared: "bg-violet-500/15 text-violet-600 border-violet-500/30",
};

function statusLabel(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function fmt(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function LiveExamsPanel() {
  const { user } = useAuth();
  const { data, isLoading, refetch, isFetching, error } = useLiveExams();
  const exams = data ?? [];
  const isLocalCatalog = exams.some((exam) => exam.id === exam.slug);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  const [board, setBoard] = useState<string>("All");
  const boards = ["All", "NTA", "UPSC", "SSC", "IBPS", "RRB", "Other"];
  const filtered = exams.filter((e) => board === "All" || e.board === board);

  return (
    <section className="mt-8 rounded-3xl border border-border/60 bg-card/60 p-5 shadow-soft backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold">
              Live exam updates
            </h2>
            <Badge variant="outline" className="text-[10px]">
              Refreshed daily
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Curated by our editors — UPSC, NTA (JEE / NEET / CUET), SSC, IBPS,
            RRB and State PSCs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />{" "}
            Refresh
          </Button>
          {isAdmin && (
            <Button asChild size="sm" variant="secondary">
              <Link to="/admin/exams">
                <ShieldCheck className="size-3.5" /> Manage
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {boards.map((b) => (
          <button
            key={b}
            onClick={() => setBoard(b)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              board === b
                ? "border-primary bg-primary/10 text-primary"
                : "border-border/60 hover:border-primary/40"
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {isLocalCatalog && (
        <p className="mt-4 rounded-xl border border-border/60 bg-background/60 p-3 text-sm text-muted-foreground">
          Showing the built-in exam catalog for local development. Live
          registration and exam dates appear after the database is connected.
        </p>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          Couldn't load live exams. {(error as Error).message}
        </div>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr className="border-b border-border/60">
              <th className="py-2 pr-3">Exam</th>
              <th className="py-2 pr-3">Board</th>
              <th className="py-2 pr-3">Registration</th>
              <th className="py-2 pr-3">Exam date</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Links</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-muted-foreground"
                >
                  Loading live exams…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-muted-foreground"
                >
                  No exams for this board yet.
                </td>
              </tr>
            ) : (
              filtered.map((e) => (
                <tr
                  key={e.id}
                  className="border-b border-border/40 last:border-0 align-top"
                >
                  <td className="py-3 pr-3">
                    <div className="font-medium">{e.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {e.category}
                      {e.short_name ? ` · ${e.short_name}` : ""}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge variant="outline">{e.board}</Badge>
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    {e.registration_start || e.registration_end ? (
                      <>
                        <div>Start: {fmt(e.registration_start)}</div>
                        <div>End: {fmt(e.registration_end)}</div>
                      </>
                    ) : e.schedule ? (
                      <div>Typical schedule: {e.schedule}</div>
                    ) : (
                      <div>—</div>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    <div>{fmt(e.exam_date)}</div>
                    <div className="text-muted-foreground">
                      Result: {fmt(e.result_date)}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] ${STATUS_STYLE[e.status] ?? "border-border/60"}`}
                    >
                      {statusLabel(e.status)}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-col gap-1">
                      {e.official_url && (
                        <a
                          href={e.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          Official <ExternalLink className="size-3" />
                        </a>
                      )}
                      {e.apply_url && (
                        <a
                          href={e.apply_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          Apply <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
