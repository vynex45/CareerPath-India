import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { chatReply } from "@/lib/ai/career.functions";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import {
  trackFreeCampaignUsage,
  useFreeAccessCampaign,
} from "@/lib/campaign/campaign";
import {
  getSubscription,
  recordUsage,
} from "@/lib/subscriptions/subscription-store";
import { getPlan } from "@/lib/subscriptions/plans";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  Sparkles,
  Loader2,
  Bot,
  Crown,
  Zap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      {
        title: "AI Career Counselor — CareerPath India",
      },
      {
        name: "description",
        content:
          "24/7 interactive career guidance for Indian students. Ask about stream selection, JEE/NEET/CUET cutoffs, scholarships, and career paths.",
      },
    ],
  }),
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
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const bolded = line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    if (/^###\s+/.test(line)) {
      return (
        <h4
          key={i}
          className="font-display font-bold text-sm text-foreground mt-3 mb-1.5"
        >
          {line.replace(/^###\s+/, "")}
        </h4>
      );
    }
    if (/^\s*[-*]\s+/.test(line)) {
      return (
        <li
          key={i}
          className="ml-4 list-disc text-xs sm:text-sm my-0.5 leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: bolded.replace(/^\s*[-*]\s+/, ""),
          }}
        />
      );
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      return (
        <li
          key={i}
          className="ml-4 list-decimal text-xs sm:text-sm my-1 leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: bolded.replace(/^\s*\d+\.\s+/, ""),
          }}
        />
      );
    }
    if (!line.trim()) return <div key={i} className="h-2" />;
    return (
      <p
        key={i}
        className="mb-2 text-xs sm:text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: bolded }}
      />
    );
  });
}

function ChatPage() {
  const { lang } = useI18n();
  const { user } = useAuth();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  const chat = useServerFn(chatReply);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sub, setSub] = useState(() => getSubscription(user?.id));
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSub(getSubscription(user?.id));
  }, [user?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const currentPlan = getPlan(sub.planId);
  const remainingMessages = Math.max(
    0,
    sub.usage.counselorMessagesLimit - sub.usage.counselorMessagesUsed
  );

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    // Check subscription message usage limit (automatically bypassed during free campaign)
    const usageCheck = recordUsage(
      user?.id || "guest",
      "counselor",
      isFreeCampaignActive,
    );
    if (!usageCheck.allowed) {
      toast.error(
        `You have reached your monthly message allowance on the ${currentPlan.name} plan.`,
        {
          action: {
            label: "Upgrade Plan",
            onClick: () => {
              window.location.href = "/pricing";
            },
          },
        }
      );
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `You have reached your monthly limit of **${sub.usage.counselorMessagesLimit} messages** on the **${currentPlan.name} plan**. To continue asking unlimited questions and unlock personalized academic roadmaps, please [Upgrade to Plus or Pro](/pricing).`,
        },
      ]);
      return;
    }

    // Refresh local sub state
    setSub(getSubscription(user?.id));
    if (isFreeCampaignActive && user?.id) {
      void trackFreeCampaignUsage(user.id);
    }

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
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm here to help with your career path! For complete stream planning, explore our [500+ Careers Catalog](/careers) and [Top Colleges](/colleges). Feel free to ask another question about specific degrees, cutoff trends, or entrance exam strategies.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="container mx-auto flex max-w-4xl flex-col px-4 py-6"
      style={{ minHeight: "calc(100vh - 8rem)" }}
    >
      {/* Header Banner */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> CareerPath AI
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live AI Counselor
            </span>
          </div>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            Ask anything about your career
          </h1>

          <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
            Instant guidance on streams, JEE/NEET/CUET cutoffs, college admissions, and scholarships.
          </p>
        </div>

        {/* Plan Quota Pill (Hidden/unlocked during Free Access Campaign) */}
        {isFreeCampaignActive ? (
          <div className="rounded-2xl border border-[#FF8317]/30 bg-gradient-to-r from-[#FFFCF7] to-[#FFF0F6] dark:from-card dark:to-pink-950/20 p-3 shadow-2xs sm:text-right shrink-0">
            <div className="flex sm:justify-end items-center gap-1.5 text-xs font-semibold text-[#FF8317]">
              <Sparkles className="size-3.5" />
              <span>Unlimited Free Access</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              All AI Counselor features unlocked free
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border/70 bg-card p-3 shadow-2xs sm:text-right shrink-0">
            <div className="flex sm:justify-end items-center gap-1.5 text-xs font-semibold text-foreground">
              <Crown className="size-3.5 text-primary" />
              <span>{currentPlan.name} Plan</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {remainingMessages} of {sub.usage.counselorMessagesLimit} messages left this cycle
            </p>
            {sub.planId === "free" && (
              <Link
                to="/pricing"
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
              >
                <Zap className="size-3" />
                Upgrade for 250+ msgs
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 space-y-4 overflow-y-auto rounded-3xl border border-border/60 bg-card p-5 shadow-soft">
        {messages.length === 0 && (
          <div className="py-6 text-center max-w-lg mx-auto">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary mb-3 shadow-2xs">
              <Bot className="size-6" />
            </div>
            <h3 className="font-display text-base font-bold text-foreground">
              Welcome to CareerPath Counselor
            </h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Ask anything about stream selection, JEE/NEET prep, university cutoffs, or high-paying careers in India.
            </p>

            <div className="mt-6 text-left">
              <p className="mb-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Try one of these prompts:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-xl border border-border/70 bg-muted/20 p-2.5 text-xs font-medium text-left text-foreground transition hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-2xs"
                  >
                    "{s}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-xs sm:text-sm text-primary-foreground shadow-xs"
                  : "max-w-[90%] sm:max-w-[85%] rounded-2xl border border-border/60 bg-muted/30 p-4 sm:p-5 text-foreground shadow-xs"
              }
            >
              {m.role === "assistant" ? (
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary mb-2">
                    <Bot className="size-3.5" />
                    <span>CareerPath Counselor</span>
                  </div>
                  <div>{renderMarkdown(m.content)}</div>
                </div>
              ) : (
                m.content
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground w-fit">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>CareerPath AI is researching the best advice…</span>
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
          placeholder="Ask about streams, entrance exams, careers, skills, or colleges..."
          rows={1}
          className="min-h-[44px] flex-1 resize-none border-0 bg-transparent px-3 py-2.5 text-sm shadow-none focus-visible:ring-0"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || loading}
          className="h-10 w-10 shrink-0 rounded-xl shadow-soft bg-primary hover:bg-primary/90 text-primary-foreground"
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
