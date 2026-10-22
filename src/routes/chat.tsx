import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { chatReply } from "@/lib/ai/career.functions";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Send, Sparkles, Loader2, Clock, Info, Bot } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "AI Career Counselor (Coming Soon) — CareerPath India" }] }),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Which stream should I choose after Class 10?",
  "What career suits me best?",
  "How can I become a software engineer?",
  "What should I do in Class 11 and 12 for IIT?",
];

function renderMarkdown(text: string) {
  // very small markdown: **bold**, lists, paragraphs
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const bolded = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    if (/^\s*[-*]\s+/.test(line)) {
      return (
        <li
          key={i}
          dangerouslySetInnerHTML={{
            __html: bolded.replace(/^\s*[-*]\s+/, ""),
          }}
        />
      );
    }
    if (!line.trim()) return <br key={i} />;
    return (
      <p
        key={i}
        className="mb-2"
        dangerouslySetInnerHTML={{ __html: bolded }}
      />
    );
  });
}

function ChatPage() {
  const { lang } = useI18n();
  const chat = useServerFn(chatReply);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const profileRaw =
        typeof window !== "undefined"
          ? sessionStorage.getItem("cp.profile")
          : null;
      const profile = profileRaw ? JSON.parse(profileRaw) : undefined;
      const res = await chat({
        data: { profile, messages: next, language: lang },
      });
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to get reply";
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "**Note:** Our AI career counselor is currently under active fine-tuning and development. The full personalized AI guidance feature is **coming soon**! In the meantime, you can explore our [Careers Directory](/careers), [College Explorer](/colleges), and [Entrance Exams](/exams).",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="container mx-auto flex max-w-3xl flex-col px-4 py-6"
      style={{ minHeight: "calc(100vh - 8rem)" }}
    >
      {/* Header Banner */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" /> CareerPath AI
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <Clock className="size-3.5" /> Coming Soon • Active Development
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Ask anything about your career
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          <strong>Notice:</strong> We are actively working on training our dedicated AI career counselor. Full AI counseling is <strong>coming soon</strong>! Feel free to test the preview below.
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-3xl border border-border/60 bg-card p-5 shadow-soft">
        {/* Prominent Coming Soon Note Box */}
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-peach/30 via-card to-coral/15 p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Bot className="size-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-foreground text-sm">AI Career Counselor — Work in Progress</h3>
                <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px]">
                  Coming Soon
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Our team is currently training and fine-tuning the CareerPath AI engine on Indian school curricula, stream selections, college cutoffs, and competitive entrance exams. The full interactive counselor will launch shortly!
              </p>
            </div>
          </div>
        </div>

        {messages.length === 0 && (
          <div className="py-4">
            <p className="mb-3 text-sm font-medium text-foreground/80">
              Try one of these preview prompts:
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-border/70 bg-background px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-primary hover:shadow-xs"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-xs"
                  : "max-w-[85%] rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm text-foreground shadow-xs"
              }
            >
              {m.role === "assistant" ? (
                <div className="prose-sm leading-relaxed">{renderMarkdown(m.content)}</div>
              ) : (
                m.content
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>CareerPath AI is thinking…</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Chat Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-4 flex items-center gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-soft"
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Ask about streams, exams, careers, skills..."
          rows={1}
          className="min-h-[44px] flex-1 resize-none border-0 bg-transparent px-3 py-2.5 text-sm shadow-none focus-visible:ring-0"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || loading}
          className="h-10 w-10 shrink-0 rounded-xl shadow-soft"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
