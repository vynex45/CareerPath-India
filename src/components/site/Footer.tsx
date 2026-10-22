import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  Compass,
  Mail,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  Heart,
  ArrowUpRight,
} from "lucide-react";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-20 border-t border-border/70 bg-card/60 backdrop-blur-sm">
      {/* Main Footer Directory */}
      <div className="container mx-auto max-w-7xl px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:gap-12">
          {/* Column 1: Brand & Overview */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Compass className="size-5" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                CareerPath <span className="text-primary">India</span>
              </span>
            </Link>

            <p className="text-xs leading-relaxed text-muted-foreground">
              India's comprehensive career roadmap, college discovery, and entrance exam platform. Built for students from Class 10 to graduation.
            </p>

            <div className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1 text-[11px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Languages: English · हिन्दी · मराठी</span>
            </div>
          </div>

          {/* Column 2: Exploration Pathways */}
          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">
              Explore Careers & Education
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link to="/careers" className="hover:text-primary transition flex items-center gap-1">
                  Browse 500+ Careers
                </Link>
              </li>
              <li>
                <Link to="/assessment" className="hover:text-primary transition flex items-center gap-1">
                  AI Career Match Assessment
                  <Sparkles className="size-3 text-primary" />
                </Link>
              </li>
              <li>
                <Link to="/colleges" className="hover:text-primary transition">
                  Top Colleges & Universities
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-primary transition">
                  National Entrance Exams
                </Link>
              </li>
              <li>
                <Link to="/scholarships" className="hover:text-primary transition">
                  Scholarships & Financial Aid
                </Link>
              </li>
              <li>
                <Link to="/govt-jobs" className="hover:text-primary transition">
                  Government & Public Exams
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Student Tools & Community */}
          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">
              Student Tools & Guidance
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link to="/community" className="hover:text-primary transition">
                  Student Community & Discussions
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-primary transition flex items-center gap-1">
                  AI Career Counselor Chat
                  <ArrowUpRight className="size-3 text-muted-foreground" />
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary transition">
                  Student Dashboard & Study Planner
                </Link>
              </li>
              <li>
                <Link to="/careers/compare" className="hover:text-primary transition">
                  Career Comparison Tool
                </Link>
              </li>
              <li>
                <Link to="/exam-updates" className="hover:text-primary transition">
                  Live Exam Alerts & Deadlines
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Support Desk */}
          <div>
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">
              Contact & Counseling Desk
            </h4>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Phone className="size-3.5 text-primary mt-0.5 shrink-0" />
                <div>
                  <a href="tel:+918001234567" className="font-medium text-foreground hover:text-primary transition">
                    +91 (800) 123-4567
                  </a>
                  <div className="text-[11px] text-muted-foreground">
                    Toll-free student helpline
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="size-3.5 text-primary mt-0.5 shrink-0" />
                <div>
                  <a href="mailto:support@careerpathindia.in" className="font-medium text-foreground hover:text-primary transition">
                    support@careerpathindia.in
                  </a>
                  <div className="text-[11px] text-muted-foreground">
                    24/7 student counseling desk
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="size-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-muted-foreground">
                  Mon – Sat: 9:00 AM – 7:00 PM IST
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="size-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-muted-foreground">
                  New Delhi & Pune, India
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Rights */}
        <div className="mt-12 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} CareerPath India.</span>
            <span>All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <a href="#contact" className="hover:text-foreground transition">
              Contact Us
            </a>
            <span>•</span>
            <Link to="/community" className="hover:text-foreground transition">
              Guidelines
            </Link>
            <span>•</span>
            <span className="flex items-center gap-1">
              Made with <Heart className="size-3 text-red-500 fill-red-500" /> for Indian Students
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
