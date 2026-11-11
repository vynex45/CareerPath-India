import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Lock,
  Database,
  Eye,
  Server,
  Cpu,
  Trash2,
  Mail,
  AlertCircle,
  FileText,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      {
        title: "Privacy Policy — CareerPath India | Data Protection & User Privacy",
      },
      {
        name: "description",
        content:
          "Read CareerPath India's Privacy Policy. Understand what data we collect, how it is secured via Supabase and Google Gemini API, local storage usage, and how to exercise your privacy rights.",
      },
      {
        property: "og:title",
        content: "Privacy Policy — CareerPath India",
      },
      {
        property: "og:description",
        content:
          "Transparent details on student data protection, cookies, AI processing, and account controls on CareerPath India.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

export function PrivacyPolicyPage() {
  const lastUpdated = "October 24, 2026";

  return (
    <div className="relative min-h-screen bg-background">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -left-48 top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-48 top-80 size-96 rounded-full bg-amber-500/10 blur-3xl" />

      {/* Hero Header */}
      <section className="relative overflow-hidden py-14 md:py-20 border-b border-border/60">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary gap-1.5"
          >
            <ShieldCheck className="size-3.5" />
            Student Privacy Commitment
          </Badge>

          <h1 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
            CareerPath India is committed to safeguarding student data and ensuring complete transparency regarding how your information is collected, processed, and safeguarded.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Clock className="size-3.5 text-primary" />
            <span>Effective & Last Updated: <strong>{lastUpdated}</strong></span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="space-y-12 text-foreground/90">

            {/* Quick Summary Card */}
            <div className="rounded-3xl border border-primary/25 bg-primary/5 p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                <Lock className="size-5 text-primary" />
                Key Privacy Highlights at a Glance
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Zero Sale of Data:</strong> We never sell, rent, or trade student contact information or assessment results to third-party marketing brokers or tuition coaching institutes.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Minimal Collection:</strong> You can explore 500+ careers, colleges, exams, and scholarships without creating an account.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>Secure Infrastructure:</strong> User accounts and data are secured with Supabase PostgreSQL using TLS encryption and Row-Level Security policies.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span><strong>User Control:</strong> You have the right to request deletion or correction of your profile and submitted messages at any time.</span>
                </li>
              </ul>
            </div>

            {/* Section 1: Information Collected */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Database className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  1. Information We Collect
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We only collect information necessary to operate CareerPath India and provide you with relevant career counseling, roadmaps, and tools. This includes:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-2">
                  <h3 className="font-semibold text-foreground">A. Account & Profile Data</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When you register via Supabase Auth, we collect your email address and authentication credentials (hashed passwords; we never see your plain text password). You may voluntarily provide your name and student status (e.g., Class 10, Class 12, or College student).
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-2">
                  <h3 className="font-semibold text-foreground">B. Assessment & Quiz Inputs</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When taking our AI Career Match Assessment or subject quizzes, we process your submitted answers (interests, academic stream, skill preferences) to generate personalized career recommendations.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-2">
                  <h3 className="font-semibold text-foreground">C. Inquiries & Contact Submissions</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When you send a message through our Contact Us page, we collect your name, email address, optional phone/WhatsApp number, selected topic category, and message text to respond to your inquiry.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-2">
                  <h3 className="font-semibold text-foreground">D. Technical & Routing Logs</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When accessing the website, standard web server logs (including truncated IP address, browser type, operating system, and request timestamps) are automatically generated by our hosting provider (Netlify) to maintain uptime and mitigate DDoS attacks.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: How We Use Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Eye className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  2. How We Use Your Information
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                The information collected is used strictly for the following purposes:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc pl-5 leading-relaxed">
                <li>To generate tailored career roadmaps, college suggestions, and exam deadlines relevant to your academic background.</li>
                <li>To synchronize your bookmarked careers, saved scholarships, and study tasks across your logged-in devices.</li>
                <li>To investigate and respond to error reports, outdated cutoff notices, and student support inquiries.</li>
                <li>To maintain the stability, performance, and security of the CareerPath India platform.</li>
                <li>To remember your chosen language (English, हिन्दी, मराठी) and visual theme (light or dark mode).</li>
              </ul>
            </div>

            {/* Section 3: Cookies & Local Storage */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <FileText className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  3. Cookies & Local Browser Storage
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                CareerPath India uses modern browser storage (`localStorage` and `sessionStorage`) rather than intrusive tracking cookies to remember your interface preferences:
              </p>
              <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3 text-xs sm:text-sm">
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/50 pb-2">
                    <span className="font-mono text-primary font-semibold">cp.lang</span>
                    <span className="text-muted-foreground text-xs">Stores your selected language (en, hi, mr).</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/50 pb-2">
                    <span className="font-mono text-primary font-semibold">theme</span>
                    <span className="text-muted-foreground text-xs">Stores light or dark appearance preference.</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/50 pb-2">
                    <span className="font-mono text-primary font-semibold">cpi_ad_settings</span>
                    <span className="text-muted-foreground text-xs">Caches display advertising placement preferences.</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/50 pb-2">
                    <span className="font-mono text-primary font-semibold">cpi_launch_ribbon_dismissed_v1</span>
                    <span className="text-muted-foreground text-xs">Remembers if you dismissed the top notification ribbon.</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                    <span className="font-mono text-primary font-semibold">sb-*-auth-token</span>
                    <span className="text-muted-foreground text-xs">Supabase authentication session token (when signed in).</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                You can clear your local storage at any time via your browser settings without affecting your ability to view public career pages.
              </p>
            </div>

            {/* Section 4: Third-Party Services */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Server className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  4. Third-Party Integrations & Processing
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                CareerPath India relies on vetted technical infrastructure providers to deliver its services:
              </p>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="font-semibold text-foreground">Supabase (Database & Authentication)</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">
                    User authentication, session tokens, and relational database records are hosted on Supabase infrastructure. Data is protected with encrypted database connections and Row-Level Security.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="font-semibold text-foreground">Google Gemini API (AI Career Guidance)</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">
                    When you use our AI Career Match or chat advisor, your prompt/query is transmitted over encrypted HTTPS to Google's Gemini API to generate responses. We do not transmit your personal account credentials or passwords to Google's API.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="font-semibold text-foreground">Netlify (Hosting & Global CDN)</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">
                    Our web application and static assets are served globally via Netlify's content delivery network, providing TLS/SSL encryption and DDoS defense.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="font-semibold text-foreground">External Educational Links</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">
                    Our website contains links to external institutional portals (such as nta.ac.in, upsc.gov.in, nirfindia.org). We do not control and are not responsible for the privacy practices or contents of these independent government or college websites.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5: Data Security & Retention */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Lock className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  5. Data Storage, Security & Retention
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We take industry-standard technical measures to safeguard your information:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc pl-5 leading-relaxed">
                <li>All website communications are secured using Transport Layer Security (TLS 1.3 / HTTPS).</li>
                <li>Authentication utilizes modern cryptographically hashed credentials managed through Supabase Auth.</li>
                <li>We retain account data for as long as your account remains active. If you choose to delete your account, your profile and associated saved records are permanently removed from our active database.</li>
              </ul>
            </div>

            {/* Section 6: Data Sharing & Disclosure */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  6. When Information May Be Disclosed
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We do not sell student data. Information is only disclosed in the following limited circumstances:
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground list-disc pl-5 leading-relaxed">
                <li><strong>Service Providers:</strong> To technical infrastructure vendors (Supabase, Netlify) strictly to the extent required to keep the website operating.</li>
                <li><strong>Legal Requirements:</strong> If required to do so by applicable Indian law, court order, or formal request from a competent law enforcement authority.</li>
                <li><strong>Protection of Rights:</strong> To enforce platform terms, investigate security breaches, or protect the safety and rights of students and the public.</li>
              </ul>
            </div>

            {/* Section 7: User Rights (Access, Correction & Deletion) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Trash2 className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  7. Your Privacy Rights & Choices
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                As a user of CareerPath India, you have clear rights regarding your personal information:
              </p>
              <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3 text-xs sm:text-sm">
                <div className="space-y-2 text-muted-foreground">
                  <p><strong className="text-foreground">Right of Access:</strong> You can review your account profile and saved bookmarks anytime within your student dashboard.</p>
                  <p><strong className="text-foreground">Right of Correction:</strong> You may update inaccurate personal details directly in your profile settings or by sending an enquiry.</p>
                  <p><strong className="text-foreground">Right of Deletion:</strong> You may request complete erasure of your account, saved preferences, and contact inquiry records.</p>
                </div>

                <div className="pt-2 border-t border-border/60">
                  <p className="text-xs text-muted-foreground">
                    To exercise any of these rights, please submit a request via our Contact page and select <strong>"Privacy & Data Request"</strong> as the inquiry topic. We will verify and process your request within 7 business days.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 8: Contact Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Mail className="size-5 text-primary" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  8. Contact Information for Privacy Matters
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                If you have questions, concerns, or requests regarding this Privacy Policy or our data handling practices, please contact our administrative team:
              </p>
              <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-medium text-foreground">
                  <span>CareerPath India — Privacy Desk</span>
                </div>
                <div className="space-y-1 text-muted-foreground">
                  <p>Email: <a href="mailto:privacy@careerpathindia.in" className="text-primary hover:underline font-medium">privacy@careerpathindia.in</a> (or <a href="mailto:support@careerpathindia.in" className="text-primary hover:underline font-medium">support@careerpathindia.in</a>)</p>
                  <p>Alternative contact: Use our <Link to="/contact" className="text-primary hover:underline font-medium">Contact Helpdesk</Link> with topic "Privacy & Data Request".</p>
                </div>
              </div>
            </div>

            {/* Section 9: Updates to Policy */}
            <div className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                9. Changes to this Privacy Policy
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time to reflect changes in our features, legal standards, or operational infrastructure. When changes are made, the "Effective & Last Updated" date at the top of this page will be revised. We encourage you to review this page periodically.
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-border/60 flex flex-wrap items-center justify-between gap-4">
              <Button asChild variant="outline" size="sm" className="gap-2">
                <Link to="/about">
                  Learn About CareerPath India
                </Link>
              </Button>
              <Button asChild size="sm" className="gap-2">
                <Link to="/contact">
                  Have a Question? Contact Us
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
