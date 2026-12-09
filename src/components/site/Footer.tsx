import { Link } from "@tanstack/react-router";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { useI18n } from "@/lib/i18n";
import { LanguageChips } from "./LanguageSwitcher";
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
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  return (
    <footer className="mt-20 border-t border-[#EEE8DF] dark:border-border/60 bg-[#FFFCF7] dark:bg-background">
      {/* Main Footer Directory */}
      <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-12 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 min-[1200px]:grid-cols-4 gap-10 md:gap-12 min-[1200px]:gap-10 xl:gap-14 items-start">
          {/* Column 1: Brand Section */}
          <div className="flex flex-col items-start space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="grid size-10 place-items-center rounded-full bg-[#FF8317] text-white shadow-sm shrink-0">
                <Compass className="size-5 text-white stroke-[2.2]" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-[#202033] dark:text-foreground">
                CareerPath <span className="text-[#FF8317]">India</span>
              </span>
            </Link>

            <p className="text-[13px] leading-relaxed text-[#70738A] dark:text-muted-foreground max-w-[350px]">
              {t("footer.about")}
            </p>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#70738A] dark:text-muted-foreground">
                {t("hero.readInLanguage")}
              </div>
              <LanguageChips compact />
            </div>
          </div>

          {/* Column 2: Explore Careers & Education */}
          <div className="flex flex-col items-start">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-wider text-[#202033] dark:text-foreground">
              Explore Careers & Education
            </h3>
            <ul className="mt-5 space-y-3.5 text-[13px] text-[#70738A] dark:text-muted-foreground">
              <li>
                <Link
                  to="/careers"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Browse 500+ Careers
                </Link>
              </li>
              <li>
                <Link
                  to="/assessment"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-flex items-center gap-1.5 group"
                >
                  <span>AI Career Match Assessment</span>
                  <Sparkles className="size-3.5 text-[#FF8317] shrink-0" />
                </Link>
              </li>
              <li>
                <Link
                  to="/colleges"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Top Colleges & Universities
                </Link>
              </li>
              <li>
                <Link
                  to="/exams"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  National Entrance Exams
                </Link>
              </li>
              <li>
                <Link
                  to="/scholarships"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Scholarships & Financial Aid
                </Link>
              </li>
              <li>
                <Link
                  to="/govt-jobs"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Government & Public Exams
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Student Tools & Guidance */}
          <div className="flex flex-col items-start">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-wider text-[#202033] dark:text-foreground">
              Student Tools & Guidance
            </h3>
            <ul className="mt-5 space-y-3.5 text-[13px] text-[#70738A] dark:text-muted-foreground">
              <li>
                <Link
                  to="/community"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Student Community & Discussions
                </Link>
              </li>
              <li>
                <Link
                  to="/chat"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-flex items-center gap-1 group"
                >
                  <span>AI Career Counselor Chat</span>
                  <ArrowUpRight className="size-3.5 text-[#70738A] group-hover:text-[#FF8317] dark:text-muted-foreground dark:group-hover:text-[#FF8317] transition-colors shrink-0" />
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Student Dashboard & Study Planner
                </Link>
              </li>
              <li>
                <Link
                  to="/careers/compare"
                  search={{ slugs: "" }}
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Career Comparison Tool
                </Link>
              </li>
              <li>
                <Link
                  to="/deadlines"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  Live Exam Alerts & Deadlines
                </Link>
              </li>
              <li>
                <Link
                  to="/alert-preferences"
                  className="hover:text-[#FF8317] dark:hover:text-[#FF8317] transition-colors inline-block"
                >
                  WhatsApp Alert Preferences
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Counseling Desk */}
          <div className="flex flex-col items-start">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-wider text-[#202033] dark:text-foreground">
              Contact & Counseling Desk
            </h3>
            <div className="mt-5 space-y-4 text-[13px] w-full">
              <div className="flex items-start gap-3">
                <Phone className="size-4 text-[#FF8317] mt-0.5 shrink-0" />
                <div>
                  <a
                    href="tel:+918001234567"
                    className="font-medium text-[#202033] hover:text-[#FF8317] dark:text-foreground dark:hover:text-[#FF8317] transition-colors block leading-snug"
                  >
                    +91 (800) 123–4567
                  </a>
                  <div className="text-xs text-[#70738A] dark:text-muted-foreground mt-0.5">
                    Toll-free student helpline
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="size-4 text-[#FF8317] mt-0.5 shrink-0" />
                <div>
                  <a
                    href="mailto:support@careerpathindia.in"
                    className="font-medium text-[#202033] hover:text-[#FF8317] dark:text-foreground dark:hover:text-[#FF8317] transition-colors block leading-snug break-all"
                  >
                    support@careerpathindia.in
                  </a>
                  <div className="text-xs text-[#70738A] dark:text-muted-foreground mt-0.5">
                    24/7 student counseling desk
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="size-4 text-[#70738A] dark:text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-[#70738A] dark:text-muted-foreground leading-snug">
                  Mon – Sat: 9:00 AM – 7:00 PM IST
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="size-4 text-[#70738A] dark:text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-[#70738A] dark:text-muted-foreground leading-snug">
                  New Delhi & Pune, India
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Rights */}
        <div className="mt-14 pt-8 border-t border-[#EEE8DF] dark:border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#70738A] dark:text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} CareerPath India.</span>
            <span>All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/about"
              className="hover:text-[#202033] dark:hover:text-foreground transition-colors"
            >
              About Us
            </Link>
            <span className="text-[#EEE8DF] dark:text-border">•</span>
            <Link
              to="/contact"
              className="hover:text-[#202033] dark:hover:text-foreground transition-colors"
            >
              Contact Us
            </Link>
            {!isFreeCampaignActive && (
              <>
                <span className="text-[#EEE8DF] dark:text-border">•</span>
                <Link
                  to="/pricing"
                  className="hover:text-[#202033] dark:hover:text-foreground transition-colors"
                >
                  Pricing
                </Link>
              </>
            )}
            <span className="text-[#EEE8DF] dark:text-border">•</span>
            <Link
              to="/privacy-policy"
              className="hover:text-[#202033] dark:hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-[#EEE8DF] dark:text-border">•</span>
            <span className="flex items-center gap-1.5">
              Made with <Heart className="size-3 text-red-500 fill-red-500" /> for Indian Students
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
