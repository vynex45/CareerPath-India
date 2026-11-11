import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Compass,
  GraduationCap,
  BookOpen,
  Award,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Users,
  Search,
  Languages,
  ArrowRight,
  ShieldAlert,
  FileCheck2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdSlotLeaderboard } from "@/components/ads/AdSlotLeaderboard";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      {
        title: "About Us — CareerPath India | Mission, Offerings & Editorial Standards",
      },
      {
        name: "description",
        content:
          "Learn about CareerPath India, an independent educational research platform providing comprehensive career roadmaps, college information, entrance exam updates, and AI guidance for Indian students.",
      },
      {
        property: "og:title",
        content: "About Us — CareerPath India",
      },
      {
        property: "og:description",
        content:
          "Our mission, research methodology, verified sources, and commitment to accessible career guidance for students from Class 10 to graduation across India.",
      },
    ],
  }),
  component: AboutPage,
});

export function AboutPage() {
  const currentYear = new Date().getFullYear();

  const offerings = [
    {
      icon: Compass,
      title: "500+ Career Roadmaps",
      description:
        "Detailed pathways across Engineering, Medicine, Humanities, Commerce, Design, Law, Defense, and emerging tech sectors with real-world skill requirements and salary trajectories.",
    },
    {
      icon: GraduationCap,
      title: "NIRF-Ranked Colleges & Universities",
      description:
        "Comprehensive directory of premier Indian institutions, IITs, IIMs, AIIMS, NITs, Central & State Universities with fee ranges, cutoffs, and seat intake insights.",
    },
    {
      icon: BookOpen,
      title: "National & State Entrance Exams",
      description:
        "Syllabus breakdown, eligibility criteria, exam patterns, and key deadlines for JEE, NEET, CUET, CAT, GATE, CLAT, NDA, and other national examinations.",
    },
    {
      icon: Award,
      title: "Scholarships & Financial Aid",
      description:
        "Central schemes, state welfare scholarships, girls' education stipends, and merit grants to ensure financial hurdles never stop a dedicated student.",
    },
    {
      icon: ShieldCheck,
      title: "Sarkari Naukri & Public Exams",
      description:
        "Timely alerts and structured syllabus maps for UPSC Civil Services, SSC, Banking (IBPS/SBI), Railways (RRB), and State PSC recruitment cycles.",
    },
    {
      icon: Sparkles,
      title: "AI-Powered Career Matching",
      description:
        "Interactive assessments that evaluate your subject strengths, personality traits, and career aspirations to suggest tailored academic choices.",
    },
  ];

  const editorialSteps = [
    {
      title: "1. Official Source Verification",
      description:
        "Exam schedules, syllabus notices, and eligibility criteria are sourced directly from official conducting authorities (NTA, UPSC, UGC, AICTE, state boards, and official gazettes).",
    },
    {
      title: "2. Structured for Student Clarity",
      description:
        "Official notifications are frequently 100+ pages of bureaucratic text. We extract key dates, minimum eligibility, and syllabus breakdowns into easy-to-read cards.",
    },
    {
      title: "3. Regular Periodic Review",
      description:
        "Our educational database is routinely audited against newly published admission notifications, revised NIRF rankings, and updated exam patterns.",
    },
    {
      title: "4. Rapid Community Error Reporting",
      description:
        "If a notification date shifts or an institutional fee structure changes, students and educators can submit an update report directly via our Contact portal.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-background">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -left-48 top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-48 top-80 size-96 rounded-full bg-amber-500/10 blur-3xl" />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24 border-b border-border/60">
        <div className="container mx-auto max-w-5xl px-4 text-center">
          <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary gap-1.5"
          >
            <Compass className="size-3.5" />
            About CareerPath India
          </Badge>

          <h1 className="mt-5 font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
            Empowering Every Indian Student to Choose with{" "}
            <span className="text-gradient-primary">Confidence</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            CareerPath India is an independent educational research platform dedicated to bridging the information gap for students, parents, and educators from Class 10 to graduation.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="gap-2 font-medium shadow-glow">
              <Link to="/assessment">
                <Sparkles className="size-4" />
                Take AI Career Assessment
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2 font-medium">
              <Link to="/contact">
                <Mail className="size-4" />
                Contact Our Team
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Optional Top Leaderboard Ad Slot */}
      <div className="container mx-auto max-w-6xl px-4 py-4">
        <AdSlotLeaderboard slotId="ad-about-top" />
      </div>

      {/* Mission & Purpose */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <Badge variant="secondary" className="text-xs font-semibold text-primary">
                Our Mission
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Democratizing Quality Career Guidance Across Bharat
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                For millions of students across tier-1, tier-2, and rural India, career decisions are often constrained by limited local awareness, hearsay, or high counseling fees.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                CareerPath India was created to provide unbiased, structured, and free information about India's evolving job market, colleges, entrance exams, and government recruitments. Whether a student is deciding between PCM, PCB, Commerce, or Arts in Class 10, or targeting UPSC after graduation, we offer clear, step-by-step guidance.
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  <span>Free & accessible for all students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Languages className="size-4 text-primary" />
                  <span>Available in English, हिन्दी & मराठी</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-4">
                <div className="flex items-center gap-3">
                  <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <Users className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-base">Who We Serve</h3>
                    <p className="text-xs text-muted-foreground">Every step of your learning path</p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span><strong className="text-foreground">Class 10th Students:</strong> Selecting streams (Science, Commerce, Arts/Humanities, Polytechnic/ITI).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span><strong className="text-foreground">Class 12th Aspirants:</strong> Preparing for entrance exams, counseling rounds, and degree cutoffs.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span><strong className="text-foreground">College Graduates:</strong> Exploring Master's degrees, campus placements, and government exams.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    <span><strong className="text-foreground">Parents & Teachers:</strong> Seeking accurate, up-to-date data to mentor their children.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer (Real Features Only) */}
      <section className="py-12 md:py-16 bg-muted/30 border-y border-border/60">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="text-xs text-primary border-primary/30 bg-primary/5">
              Platform Features
            </Badge>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              What You Can Explore on CareerPath India
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
              Real tools and verified databases built specifically for the Indian education ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {offerings.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs hover:border-primary/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary mb-4">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link to="/careers">
                Explore All 500+ Career Profiles
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Editorial Standards & Source Verification */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="max-w-2xl mb-10">
            <Badge variant="secondary" className="text-xs font-semibold text-primary">
              Integrity & Standards
            </Badge>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              How We Verify Educational Information
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
              We know academic and career decisions carry lifelong impacts. Here is how we ensure data reliability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {editorialSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs"
              >
                <h3 className="font-semibold text-foreground text-sm sm:text-base">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Report an Error Banner */}
          <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileCheck2 className="size-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm text-foreground">
                  Spotted an error, outdated cutoff, or expired vacancy?
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Help us keep information accurate for all students. We review reported updates within 24–48 hours.
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="shrink-0 gap-1.5">
              <Link to="/contact">
                Report an Error
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Independence Statement & Disclaimer */}
      <section className="py-12 md:py-16 bg-muted/40 border-t border-border/60">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 sm:p-8">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="size-6 text-amber-600 shrink-0 mt-1" />
              <div className="space-y-3">
                <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
                  Independence & Official Disclaimer
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  <strong>CareerPath India is an independent educational guidance platform.</strong> We are not affiliated with, authorized by, sponsored by, or in any way officially connected with the Government of India, state governments, Union Public Service Commission (UPSC), National Testing Agency (NTA), University Grants Commission (UGC), All India Council for Technical Education (AICTE), or any official examination board or university.
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  All trademarks, logos, examination names, and university emblems referenced on this platform remain the property of their respective official bodies. References to them are strictly for editorial, informational, and student guidance purposes under fair-use principles. Students are always advised to confirm final dates and eligibility on official government and university portals before submitting applications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 border-t border-border/60">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Have Questions or Want to Suggest an Addition?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs sm:text-sm text-muted-foreground">
            We welcome feedback from students, educators, and counselors across India.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="default" className="gap-2">
              <Link to="/contact">
                <Mail className="size-4" />
                Contact Our Helpdesk
              </Link>
            </Button>
            <Button asChild variant="outline" size="default" className="gap-2">
              <Link to="/privacy-policy">
                Read Privacy Policy
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
