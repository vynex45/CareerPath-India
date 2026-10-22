import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Kind = "career" | "college" | "exam";

export function SaveButton({ kind, slug }: { kind: Kind; slug: string }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("saved_items")
      .select("id")
      .eq("user_id", user.id)
      .eq("kind", kind)
      .eq("item_slug", slug)
      .maybeSingle()
      .then(({ data }) => setSaved(!!data));
  }, [user, kind, slug]);

  const toggle = async () => {
    if (!user) {
      toast.message(t("nav.login"));
      return;
    }
    setLoading(true);
    if (saved) {
      await supabase
        .from("saved_items")
        .delete()
        .match({ user_id: user.id, kind, item_slug: slug });
      setSaved(false);
    } else {
      await supabase
        .from("saved_items")
        .insert({ user_id: user.id, kind, item_slug: slug });
      setSaved(true);
    }
    setLoading(false);
  };

  return (
    <Button
      variant={saved ? "secondary" : "outline"}
      size="sm"
      onClick={toggle}
      disabled={loading}
    >
      {saved ? (
        <BookmarkCheck className="mr-2 size-4" />
      ) : (
        <Bookmark className="mr-2 size-4" />
      )}
      {saved ? t("label.saved") : t("label.save")}
    </Button>
  );
}
