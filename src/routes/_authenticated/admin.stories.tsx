import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, EyeOff, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";

export const Route = createFileRoute("/_authenticated/admin/stories")({
  head: () => ({
    meta: [
      { title: "Review Student Stories — Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminStoriesPage,
});

function AdminStoriesPage() {
  const {
    isAdmin,
    isLoading: isCheckingAdmin,
    isError: adminError,
  } = useAdminAccess();
  const queryClient = useQueryClient();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const {
    data: stories = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-student-stories"],
    enabled: isAdmin === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_stories")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function setPublished(id: string, publish: boolean) {
    setProcessingId(id);
    try {
      const { error } = await supabase
        .from("student_stories")
        .update({ is_published: publish, is_verified: publish })
        .eq("id", id);
      if (error) {
        toast.error("Could not update this story. Please try again.");
        return;
      }

      toast.success(
        publish ? "Story approved and published." : "Story unpublished.",
      );
      void queryClient.invalidateQueries({
        queryKey: ["admin-student-stories"],
      });
      void queryClient.invalidateQueries({ queryKey: ["student-stories"] });
    } catch {
      toast.error(
        "Could not update this story. Check your connection and try again.",
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function deleteStory(id: string) {
    if (!window.confirm("Delete this student story permanently?")) return;
    setProcessingId(id);
    try {
      const { error } = await supabase
        .from("student_stories")
        .delete()
        .eq("id", id);
      if (error) {
        toast.error("Could not delete this story. Please try again.");
        return;
      }

      toast.success("Story deleted.");
      void queryClient.invalidateQueries({
        queryKey: ["admin-student-stories"],
      });
      void queryClient.invalidateQueries({ queryKey: ["student-stories"] });
    } catch {
      toast.error(
        "Could not delete this story. Check your connection and try again.",
      );
    } finally {
      setProcessingId(null);
    }
  }

  if (isCheckingAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">
        Checking administrator access…
      </div>
    );
  }

  if (adminError) {
    return (
      <div
        role="alert"
        className="container mx-auto max-w-md px-4 py-16 text-center text-destructive"
      >
        Could not verify administrator access. Check the Supabase connection and
        the <code>user_roles</code> table, then try again.
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <ShieldAlert className="mx-auto size-8 text-destructive" />
        <p className="mt-3">Administrators only.</p>
      </div>
    );
  }

  return (
    <main id="admin-queue" className="container mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold">
        Review Student Stories
      </h1>
      <p className="mt-2 text-muted-foreground">
        Approve stories only when they have the student’s permission to publish.
      </p>

      {isLoading ? (
        <p className="py-10 text-muted-foreground">Loading submissions…</p>
      ) : isError ? (
        <p role="alert" className="py-10 text-destructive">
          Stories could not be loaded. Check the database setup and try again.
        </p>
      ) : stories.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border/60 bg-card p-6 text-muted-foreground">
          No student story submissions yet.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {stories.map((story) => (
            <article
              key={story.id}
              className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-semibold">
                      {story.student_name}
                    </h2>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                      {story.is_published && story.is_verified
                        ? "Published"
                        : "Pending review"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[story.journey, story.city].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-4 whitespace-pre-line leading-relaxed">
                    {story.story}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Consent to publish:{" "}
                    {story.consent_to_publish ? "Yes" : "No"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {story.is_published && story.is_verified ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={processingId !== null}
                      onClick={() => void setPublished(story.id, false)}
                    >
                      <EyeOff aria-hidden="true" /> Unpublish
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      disabled={
                        processingId !== null || !story.consent_to_publish
                      }
                      onClick={() => void setPublished(story.id, true)}
                    >
                      <Check aria-hidden="true" /> Approve & publish
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={processingId !== null}
                    onClick={() => void deleteStory(story.id)}
                    aria-label={`Delete story from ${story.student_name}`}
                  >
                    <Trash2 aria-hidden="true" /> Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
