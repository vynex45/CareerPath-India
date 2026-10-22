import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Send, Sparkles, RotateCcw } from "lucide-react";
import { interviewTurn } from "@/lib/ai/tools.functions";

export const Route = createFileRoute("/tools/interview")({
  head: () => ({
    meta: [
      { title: "AI Interview Prep — CareerPath India" },
      {
        name: "description",
        content:
          "Practice HR, technical and coding interviews with AI feedback.",
      },
    ],
  }),
  component: InterviewPage,
});

type Msg = { role: "user" | "assistant"; content: string };

function InterviewPage() {
  const call = useServerFn(interviewTurn);
  const [role, setRole] = useState("Software Engineer");
  const [type, setType] = useState<"hr" | "technical" | "coding">("hr");
  const [started, setStarted] = useState(false);
  const [history, setHistory] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function begin() {
    setLoading(true);
    try {
      const res = await call({ data: { role, type, history: [] } });
      setHistory([{ role: "assistant", content: res.reply }]);
      setStarted(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function send() {
    if (!input.trim() || loading) return;
    const next: Msg[] = [...history, { role: "user", content: input.trim() }];
    setHistory(next);
    setInput("");
    setLoading(true);
    try {
      const res = await call({ data: { role, type, history: next } });
      setHistory([...next, { role: "assistant", content: res.reply }]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStarted(false);
    setHistory([]);
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold md:text-4xl">
        AI Interview Prep
      </h1>
      <p className="mt-2 text-muted-foreground">
        Mock HR, technical or coding interview — instant scoring & feedback.
      </p>

      {!started ? (
        <div className="mt-8 rounded-2xl border border-border/60 bg-card p-6 shadow-soft space-y-4">
          <div>
            <Label>Target role</Label>
            <Input value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div>
            <Label>Interview type</Label>
            <div className="mt-2 flex gap-2">
              {(["hr", "technical", "coding"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`rounded-lg border px-3 py-1.5 text-sm capitalize ${type === t ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <Button
            onClick={begin}
            disabled={loading || !role.trim()}
            className="w-full shadow-glow"
          >
            <Sparkles className="mr-2 size-4" />{" "}
            {loading ? "Starting…" : "Start Interview"}
          </Button>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-border/60 bg-card p-4 shadow-soft">
          <div className="mb-3 flex items-center justify-between text-sm">
            <div className="text-muted-foreground">
              {role} · <span className="capitalize">{type}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="mr-1 size-3.5" /> Reset
            </Button>
          </div>
          <div className="max-h-[55vh] space-y-3 overflow-auto pr-1">
            {history.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                >
                  <pre className="whitespace-pre-wrap font-sans">
                    {m.content}
                  </pre>
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-muted-foreground">Thinking…</div>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <Input
              placeholder="Type your answer…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button onClick={send} disabled={loading}>
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
