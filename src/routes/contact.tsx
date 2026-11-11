import { createFileRoute } from "@tanstack/react-router";
import { ContactSection } from "@/components/site/ContactSection";
import { AdSlotLeaderboard } from "@/components/ads/AdSlotLeaderboard";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      {
        title: "Contact Us — CareerPath India | Student Support, Inquiries & Corrections",
      },
      {
        name: "description",
        content:
          "Get in touch with CareerPath India for student counseling, reporting data corrections, exam updates, expired vacancies, and privacy requests.",
      },
      { property: "og:title", content: "Contact Us — CareerPath India" },
      {
        property: "og:description",
        content:
          "Reach out to our counseling desk or report an educational data update. Free support for Indian students.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-[80vh] flex flex-col justify-between">
      <div>
        <div className="container mx-auto max-w-6xl px-4 pt-4">
          <AdSlotLeaderboard slotId="ad-contact-top" />
        </div>
        <ContactSection />
      </div>
    </div>
  );
}
