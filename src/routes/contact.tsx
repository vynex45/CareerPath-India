import { createFileRoute } from "@tanstack/react-router";
import { ContactSection } from "@/components/site/ContactSection";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      {
        title: "Contact Us & Student Counseling Support — CareerPath India",
      },
      {
        name: "description",
        content:
          "Get in touch with CareerPath India for career counseling, college admission guidance, exam inquiries, and platform support.",
      },
      { property: "og:title", content: "Contact Us — CareerPath India" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="min-h-[80vh]">
      <ContactSection />
    </div>
  );
}
