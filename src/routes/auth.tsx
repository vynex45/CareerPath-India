import { AuthFlipCard, type AuthMode } from "@/components/site/AuthFlipCard";
import { useAuth } from "@/lib/auth";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";

const search = z.object({ mode: z.enum(["signin", "signup"]).catch("signin") });

export const Route = createFileRoute("/auth")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Account access — CareerPath India" },
      {
        name: "description",
        content: "Sign in or create your CareerPath India account.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  function updateRouteMode(nextMode: AuthMode) {
    navigate({
      to: "/auth",
      search: { mode: nextMode },
      replace: true,
    });
  }

  return (
    <main className="container mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-8 sm:py-10">
      <div className="w-full rounded-3xl border border-border/60 bg-card p-6 shadow-soft sm:p-8">
        <AuthFlipCard initialMode={mode} onModeChange={updateRouteMode} />
      </div>
    </main>
  );
}
