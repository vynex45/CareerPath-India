import { createFileRoute } from "@tanstack/react-router";
import { useSiteMaintenance } from "@/lib/site-maintenance";
import { useAdminAccess } from "@/lib/use-admin-access";
import { ComingSoonPage } from "@/components/site/ComingSoonPage";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({
    meta: [
      { title: "Coming Soon — CareerPath India" },
      {
        name: "description",
        content:
          "CareerPath India is coming soon. Stay tuned for career guidance, exam updates, and college discovery.",
      },
    ],
  }),
  component: ComingSoonRoute,
});

function ComingSoonRoute() {
  const { data: settings } = useSiteMaintenance();
  const { isAdmin } = useAdminAccess();

  return (
    <ComingSoonPage
      title={settings?.coming_soon_title}
      message={settings?.coming_soon_message}
      launchDate={settings?.coming_soon_launch_date}
      isAdmin={isAdmin}
    />
  );
}
