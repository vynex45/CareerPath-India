import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Plus,
  Loader2,
  Search,
  Sparkles,
  ShieldCheck,
  Bot,
  ArrowRight,
  Filter,
  Tag,
  BookOpen,
  HelpCircle,
  X,
  MessageCircleQuestion,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community Q&A — CareerPath India" },
      {
        name: "description",
        content:
          "Ask questions, share experiences, and get guidance from students, peers, and mentors across India.",
      },
    ],
  }),
  component: CommunityPage,
});

type Post = {
  id: string;
  title: string;
  body: string;
  category: string | null;
  tags: string[] | null;
  reply_count: number;
  upvotes: number;
  user_id: string;
  created_at: string;
};

const CATEGORIES = [
  { id: "all", label: "All Topics" },
  { id: "careers", label: "Careers & Jobs", color: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20" },
  { id: "exams", label: "Exams (JEE, NEET, CUET)", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { id: "colleges", label: "Colleges & Admissions", color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { id: "scholarships", label: "Scholarships & Aid", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { id: "general", label: "General Advice", color: "text-slate-600 dark:text-slate-400 bg-slate-500/10 border-slate-500/20" },
] as const;

const SUGGESTED_TAGS = [
  "jee-mains",
  "neet-ug",
  "cuet",
  "engineering",
  "medical",
  "scholarships",
  "career-switch",
  "upsc",
];

function CommunityPage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "replies">("latest");

  const [draft, setDraft] = useState({
    title: "",
    body: "",
    category: "general",
    tags: "",
  });

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["community_posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as Post[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("Please sign in to publish a discussion.");
      }
      if (!draft.title.trim()) {
        throw new Error("Please enter a question or title.");
      }
      if (!draft.body.trim()) {
        throw new Error("Please provide details for your question.");
      }

      const cleanTags = draft.tags
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/^#/, ""))
        .filter(Boolean);

      const { error } = await supabase.from("community_posts").insert({
        user_id: user.id,
        title: draft.title.trim(),
        body: draft.body.trim(),
        category: draft.category || "general",
        tags: cleanTags,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Discussion published successfully!");
      setDraft({ title: "", body: "", category: "general", tags: "" });
      setIsDialogOpen(false);
      qc.invalidateQueries({ queryKey: ["community_posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Filter & Sort
  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        // Category filter
        if (selectedCategory !== "all") {
          const cat = (post.category || "general").toLowerCase();
          if (cat !== selectedCategory.toLowerCase()) return false;
        }

        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = post.title.toLowerCase().includes(q);
          const matchBody = post.body.toLowerCase().includes(q);
          const matchTags = (post.tags || []).some((t) => t.toLowerCase().includes(q));
          return matchTitle || matchBody || matchTags;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "replies") {
          return (b.reply_count || 0) - (a.reply_count || 0);
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [posts, selectedCategory, searchQuery, sortBy]);

  const handleOpenDialog = () => {
    if (!user) {
      toast.error("Please sign in to create a discussion.");
      return;
    }
    setIsDialogOpen(true);
  };

  const addSuggestedTag = (tag: string) => {
    const existing = draft.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!existing.includes(tag)) {
      setDraft({
        ...draft,
        tags: existing.length > 0 ? `${draft.tags}, ${tag}` : tag,
      });
    }
  };

  const getCategoryColor = (category: string | null) => {
    const found = CATEGORIES.find(
      (c) => c.id === (category || "general").toLowerCase()
    );
    return (
      found?.color ||
      "text-slate-600 dark:text-slate-400 bg-slate-500/10 border-slate-500/20"
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pb-16">
      {/* Header Banner */}
      <section className="border-b border-border/60 bg-card/60 backdrop-blur-md">
        <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="size-3.5" />
                <span>CareerPath Community</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Ask. Answer. Grow together.
              </h1>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">
                Connect with Indian students, exam toppers, and verified mentors. Get transparent advice on entrance tests, college admissions, and career paths.
              </p>
              <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  {posts.length} discussions active
                </span>
                <span>•</span>
                <span>Peer & Mentor Verified</span>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <Button
                onClick={handleOpenDialog}
                size="lg"
                className="gap-2 rounded-xl shadow-sm px-6 h-12 font-medium"
              >
                <Plus className="size-4" />
                Ask a Question
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Feed: 8 columns on desktop */}
          <main className="lg:col-span-8 space-y-6">
            {/* Search and Sort Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions, topics, or keywords..."
                  className="pl-10 h-11 rounded-xl bg-card border-border/80 text-sm shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant={sortBy === "latest" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setSortBy("latest")}
                  className="h-10 text-xs rounded-xl"
                >
                  Latest
                </Button>
                <Button
                  variant={sortBy === "replies" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setSortBy("replies")}
                  className="h-10 text-xs rounded-xl"
                >
                  Most Discussed
                </Button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card border border-border/70 text-muted-foreground hover:text-foreground hover:border-border"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Discussions List */}
            {isLoading ? (
              <div className="py-20 text-center text-muted-foreground">
                <Loader2 className="mx-auto size-6 animate-spin text-primary" />
                <p className="mt-3 text-sm">Loading discussions…</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center shadow-soft">
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary mb-4">
                  <MessageCircleQuestion className="size-7" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {searchQuery || selectedCategory !== "all"
                    ? "No discussions match your filter"
                    : "No discussions yet"}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
                  {searchQuery || selectedCategory !== "all"
                    ? "Try searching for different keywords or select a different category above."
                    : "Be the pioneer in the community! Ask your first career or exam question and get peer answers."}
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  {searchQuery || selectedCategory !== "all" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("all");
                      }}
                      className="rounded-xl"
                    >
                      Reset Filters
                    </Button>
                  ) : null}
                  <Button
                    onClick={handleOpenDialog}
                    size="sm"
                    className="gap-2 rounded-xl"
                  >
                    <Plus className="size-4" />
                    Ask a Question
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredPosts.map((post) => (
                  <Link
                    key={post.id}
                    to="/community/$id"
                    params={{ id: post.id }}
                    className="group block rounded-2xl border border-border/70 bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${getCategoryColor(
                          post.category
                        )}`}
                      >
                        {post.category || "General"}
                      </span>
                      {(post.tags ?? []).slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md"
                        >
                          <Tag className="size-2.5 text-muted-foreground/70" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h2 className="font-display text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">
                      {post.title}
                    </h2>

                    <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                      {post.body}
                    </p>

                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                          <MessageSquare className="size-3.5 text-primary" />
                          {post.reply_count} {post.reply_count === 1 ? "reply" : "replies"}
                        </span>
                        <span>
                          {new Date(post.created_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-primary font-medium group-hover:translate-x-0.5 transition-transform">
                        Join Discussion
                        <ArrowRight className="size-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </main>

          {/* Right Sidebar: 4 columns on desktop */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Guidelines Card */}
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-soft">
              <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground mb-3">
                <ShieldCheck className="size-4 text-primary" />
                Community Guidelines
              </h2>
              <ul className="space-y-2.5 text-xs text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>
                    <strong>Be constructive & supportive</strong>: Help juniors and peers navigate career anxiety and exam pressure.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>
                    <strong>Share verified sources</strong>: Reference official exam links (NTA, UPSC, JoSAA) whenever applicable.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>
                    <strong>Respect privacy</strong>: Do not post phone numbers, private email addresses, or unverified claims.
                  </span>
                </li>
              </ul>
            </div>

            {/* AI Assistant Callout */}
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 shadow-soft">
              <div className="flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-wider mb-2">
                <Bot className="size-4" />
                <span>Instant AI Advisor</span>
              </div>
              <h2 className="text-sm font-semibold text-foreground">
                Need immediate answers?
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Chat with our AI Career Advisor for instant college recommendations, exam cutoff predictions, and career roadmaps.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4 w-full gap-2 rounded-xl border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground">
                <Link to="/chat">
                  Open AI Career Chat
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            {/* Popular Topics */}
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-soft">
              <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground mb-3">
                <Tag className="size-4 text-primary" />
                Popular Topics
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* New Post Modal Dialog (Clean, properly arranged & structured) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-xl rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Start a Community Discussion
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Ask a question, share admission tips, or discuss career options with mentors and peers.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              create.mutate();
            }}
            className="space-y-4 mt-2"
          >
            {/* Title Input */}
            <div>
              <label htmlFor="post-title" className="block text-xs font-semibold text-foreground mb-1.5">
                Question / Discussion Title <span className="text-destructive">*</span>
              </label>
              <Input
                id="post-title"
                required
                placeholder="e.g. How to prepare for JEE Mains along with Class 12 Boards?"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="h-11 rounded-xl text-sm"
              />
            </div>

            {/* Category Selector */}
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">
                Topic Category <span className="text-destructive">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.filter((c) => c.id !== "all").map((cat) => {
                  const isSelected = draft.category === cat.id;
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => setDraft({ ...draft, category: cat.id })}
                      className={`text-left p-2.5 rounded-xl border text-xs font-medium transition-all ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary shadow-sm"
                          : "border-border/70 bg-card text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Textarea */}
            <div>
              <label htmlFor="post-body" className="block text-xs font-semibold text-foreground mb-1.5">
                Details & Context <span className="text-destructive">*</span>
              </label>
              <Textarea
                id="post-body"
                required
                rows={5}
                placeholder="Share your current preparation status, background, what specific advice you need, or what you've tried so far..."
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="rounded-xl text-sm leading-relaxed resize-y min-h-28"
              />
              <span className="block text-right text-[11px] text-muted-foreground mt-1">
                Be detailed to receive better answers from mentors.
              </span>
            </div>

            {/* Tags Input with Suggestions */}
            <div>
              <label htmlFor="post-tags" className="block text-xs font-semibold text-foreground mb-1.5">
                Tags (comma-separated)
              </label>
              <Input
                id="post-tags"
                placeholder="e.g. jee, class12, physics, coaching"
                value={draft.tags}
                onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                className="h-10 rounded-xl text-sm"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="text-[11px]">Quick add:</span>
                {SUGGESTED_TAGS.slice(0, 5).map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => addSuggestedTag(t)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  >
                    +{t}
                  </button>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-border/60 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={create.isPending}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={create.isPending}
                className="gap-2 rounded-xl"
              >
                {create.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                Publish Discussion
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
