import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { AuthProvider, useAuth } from "@/lib/auth";
import { PersonalizationProvider } from "@/lib/personalization";
import {
  trackFreeCampaignUsage,
  useFreeAccessCampaign,
} from "@/lib/campaign/campaign";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/use-admin-access";
import { useSiteMaintenance } from "@/lib/site-maintenance";
import { MaintenancePage } from "@/components/site/MaintenancePage";
import { ComingSoonPage } from "@/components/site/ComingSoonPage";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "google-site-verification",
          content: "PXwatXfk6RQ7URgjMf5FGYvZeinLXqD0i8aGqTST3yM",
        },
        { title: "CareerPath India — Find your career, college and exam path" },
        {
          name: "description",
          content:
            "Discover 500+ careers, top Indian colleges and entrance exams in English, हिन्दी and मराठी. Built for students from Class 10 to graduation.",
        },
        { name: "author", content: "CareerPath India" },
        {
          property: "og:title",
          content: "CareerPath India — Find your career, college and exam path",
        },
        {
          property: "og:description",
          content:
            "Discover 500+ careers, top Indian colleges and entrance exams in English, हिन्दी and मराठी. Built for students from Class 10 to graduation.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        {
          name: "twitter:title",
          content: "CareerPath India — Find your career, college and exam path",
        },
        {
          name: "twitter:description",
          content:
            "Discover 500+ careers, top Indian colleges and entrance exams in English, हिन्दी and मराठी. Built for students from Class 10 to graduation.",
        },
        {
          property: "og:image",
          content:
            "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/e13acfe7-3ba2-4276-ab23-3f3d7f6297ce",
        },
        {
          name: "twitter:image",
          content:
            "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/e13acfe7-3ba2-4276-ab23-3f3d7f6297ce",
        },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        {
          rel: "preconnect",
          href: "https://fonts.googleapis.com",
        },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Gujarati:wght@400;500;600;700&family=Noto+Sans+Gurmukhi:wght@400;500;600;700&family=Noto+Sans+Kannada:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
        },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (
        event !== "SIGNED_IN" &&
        event !== "SIGNED_OUT" &&
        event !== "USER_UPDATED"
      )
        return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <PersonalizationProvider>
              <SiteLayout />
              <Toaster richColors position="top-center" />
            </PersonalizationProvider>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function SiteLayout() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const { user } = useAuth();
  const { isAdmin } = useAdminAccess();
  const maintenance = useSiteMaintenance();
  const campaign = useFreeAccessCampaign();

  useEffect(() => {
    if (user?.id && campaign.data?.isFreeAccessActive) {
      void trackFreeCampaignUsage(user.id);
    }
  }, [user?.id, campaign.data?.isFreeAccessActive]);

  const isAuthOrAdmin =
    pathname === "/auth" || pathname.startsWith("/admin");

  const maintenanceEnabled =
    maintenance.data?.maintenance_enabled === true &&
    !isAdmin &&
    !isAuthOrAdmin;

  const comingSoonEnabled =
    maintenance.data?.coming_soon_enabled === true &&
    !isAdmin &&
    !isAuthOrAdmin &&
    pathname !== "/coming-soon";

  const showAdminComingSoonBanner =
    isAdmin &&
    maintenance.data?.coming_soon_enabled === true &&
    !pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col w-full max-w-full overflow-x-hidden">
      {showAdminComingSoonBanner && (
        <aside
          aria-label="Admin mode announcement"
          className="bg-amber-500/15 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <span className="flex size-2 rounded-full bg-amber-500 animate-ping" />
            <span className="font-semibold">Coming Soon Mode is Active for visitors.</span>
            <span className="text-muted-foreground hidden sm:inline">
              You are viewing the site with admin bypass.
            </span>
          </div>
          <div className="flex items-center gap-3 font-medium">
            <Link
              to="/coming-soon"
              className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
            >
              Preview visitor page
              <ArrowRight className="size-3" />
            </Link>
            <span>•</span>
            <Link
              to="/admin/coming-soon"
              className="inline-flex items-center gap-1 underline underline-offset-2 hover:opacity-80"
            >
              Manage settings
            </Link>
          </div>
        </aside>
      )}

      {!maintenanceEnabled && !comingSoonEnabled && <Header />}

      <main className="flex-1 w-full max-w-full">
        {maintenanceEnabled ? (
          <MaintenancePage
            message={maintenance.data?.maintenance_message ?? ""}
          />
        ) : comingSoonEnabled ? (
          <ComingSoonPage
            title={maintenance.data?.coming_soon_title}
            message={maintenance.data?.coming_soon_message}
            launchDate={maintenance.data?.coming_soon_launch_date}
            isAdmin={isAdmin}
          />
        ) : (
          <Outlet />
        )}
      </main>

      {!maintenanceEnabled && !comingSoonEnabled && <Footer />}
    </div>
  );
}
