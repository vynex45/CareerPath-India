import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/community/$id")({
  head: () => ({
    meta: [
      { title: "Discussion — CareerPath India" },
      { name: "description", content: "Community discussion thread" },
    ],
  }),
  component: ThreadPage,
});

type Post = {
  id: string;
  title: string;
  body: string;
  category: string | null;
  tags: string[] | null;
  created_at: string;
  user_id: string;
};
type Reply = { id: string; body: string; created_at: string; user_id: string };

function ThreadPage() {
  const { id } = useParams({ from: "/community/$id" });
  const { user } = useAuth();
  const qc = useQueryClient();
  const [body, setBody] = useState("");

  const post = useQuery({
    queryKey: ["community_post", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_posts")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Post | null;
    },
  });

  const replies = useQuery({
    queryKey: ["community_replies", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("community_replies")
        .select("*")
        .eq("post_id", id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Reply[];
    },
  });

  const reply = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to reply");
      if (!body.trim()) throw new Error("Reply cannot be empty");
      const { error } = await supabase
        .from("community_replies")
        .insert({ post_id: id, user_id: user.id, body });
      if (error) throw error;
      const newCount = (replies.data?.length ?? 0) + 1;
      await supabase
        .from("community_posts")
        .update({ reply_count: newCount })
        .eq("id", id);
    },
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: ["community_replies", id] });
      qc.invalidateQueries({ queryKey: ["community_post", id] });
      qc.invalidateQueries({ queryKey: ["community_posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (post.isLoading)
    return (
      <div className="container mx-auto max-w-3xl px-4 py-20 text-center text-muted-foreground">
        Loading…
      </div>
    );
  if (!post.data)
    return (
      <div className="container mx-auto max-w-3xl px-4 py-20 text-center">
        <p>Post not found.</p>
        <Link
          to="/community"
          className="mt-4 inline-block text-primary underline"
        >
          Back
        </Link>
      </div>
    );

  const p = post.data;
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <Link
        to="/community"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to community
      </Link>
      <div className="mt-4 rounded-3xl border border-border/60 bg-card/60 p-6 shadow-soft backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          {p.category && (
            <Badge variant="outline" className="capitalize">
              {p.category}
            </Badge>
          )}
          {(p.tags ?? []).map((t) => (
            <Badge key={t} variant="secondary" className="text-[10px]">
              #{t}
            </Badge>
          ))}
        </div>
        <h1 className="mt-3 font-display text-2xl font-semibold">{p.title}</h1>
        <p className="mt-3 whitespace-pre-wrap text-sm">{p.body}</p>
        <div className="mt-3 text-xs text-muted-foreground">
          {new Date(p.created_at).toLocaleString()}
        </div>
      </div>

      <h2 className="mt-8 font-display text-lg font-semibold">
        {replies.data?.length ?? 0} replies
      </h2>
      <div className="mt-3 space-y-3">
        {(replies.data ?? []).map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-border/60 bg-card p-4 shadow-soft"
          >
            <p className="whitespace-pre-wrap text-sm">{r.body}</p>
            <div className="mt-2 text-xs text-muted-foreground">
              {new Date(r.created_at).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          reply.mutate();
        }}
        className="mt-6 space-y-2 rounded-3xl border border-border/60 bg-card/60 p-4 shadow-soft backdrop-blur"
      >
        <Textarea
          rows={3}
          placeholder={user ? "Write a helpful reply…" : "Sign in to reply"}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={!user}
        />
        <Button type="submit" disabled={reply.isPending || !user}>
          {reply.isPending ? <Loader2 className="size-4 animate-spin" /> : null}{" "}
          Post reply
        </Button>
      </form>
    </div>
  );
}
