import { useState, useEffect } from "react";
import {
  Sparkles,
  Mail,
  CheckCircle2,
  Calendar,
  Compass,
  Award,
  BellRing,
  Loader2,
  Users,
  Shield,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ComingSoonPageProps {
  title?: string;
  message?: string;
  launchDate?: string | null;
  isAdmin?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function ComingSoonPage({
  title = "Something Exciting Is Coming Soon",
  message = "CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India. Stay tuned!",
  launchDate,
}: ComingSoonPageProps) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  // Real subscriber counter (strictly real count, starts from 0)
  const [subscriberCount, setSubscriberCount] = useState<number>(0);
  const [userSpot, setUserSpot] = useState<number | null>(null);

  // Load actual subscriber count from database / local storage
  useEffect(() => {
    async function loadSubscriberCount() {
      let realCount = 0;

      // 1. Fetch exact count from Supabase
      try {
        const { count, error } = await supabase
          .from("coming_soon_subscribers")
          .select("id", { count: "exact", head: true });

        if (!error && typeof count === "number") {
          realCount = count;
        }
      } catch {
        // Fallback to local storage
      }

      // 2. Check local storage
      try {
        const localList = JSON.parse(
          localStorage.getItem("careerpath_coming_soon_subscribers") || "[]"
        );
        if (Array.isArray(localList)) {
          realCount = Math.max(realCount, localList.length);
        }
      } catch {
        // Ignore
      }

      setSubscriberCount(realCount);

      // Check if this visitor already signed up on this device
      const savedSpot = localStorage.getItem("careerpath_user_waitlist_spot");
      if (savedSpot) {
        setIsSubscribed(true);
        setUserSpot(parseInt(savedSpot, 10));
      }
    }

    loadSubscriberCount();
  }, []);

  // Live countdown timer calculation
  useEffect(() => {
    if (!launchDate) {
      setTimeLeft(null);
      return;
    }

    const targetTime = new Date(launchDate).getTime();
    if (isNaN(targetTime)) {
      setTimeLeft(null);
      return;
    }

    const calculateTime = () => {
      const now = Date.now();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [launchDate]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      // Save locally
      try {
        const stored = JSON.parse(
          localStorage.getItem("careerpath_coming_soon_subscribers") || "[]"
        );
        if (!stored.includes(trimmed)) {
          stored.push(trimmed);
          localStorage.setItem(
            "careerpath_coming_soon_subscribers",
            JSON.stringify(stored)
          );
        }
      } catch {
        // Ignore local storage error
      }

      // Save to Supabase table
      const { error } = await supabase
        .from("coming_soon_subscribers")
        .insert({ email: trimmed });

      if (error && error.code !== "23505") {
        console.warn("Could not insert subscriber to supabase:", error.message);
      }

      // Increment the real count live
      const newCount = subscriberCount + 1;
      setSubscriberCount(newCount);
      setUserSpot(newCount);
      setIsSubscribed(true);

      try {
        localStorage.setItem("careerpath_user_waitlist_spot", String(newCount));
      } catch {
        // Ignore
      }

      toast.success(`You are #${newCount} on the early access list!`);
    } catch (err) {
      console.error(err);
      const newCount = subscriberCount + 1;
      setSubscriberCount(newCount);
      setUserSpot(newCount);
      setIsSubscribed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Milestone target based on actual registrations
  const nextMilestone =
    subscriberCount < 10
      ? 10
      : subscriberCount < 50
        ? 50
        : subscriberCount < 100
          ? 100
          : subscriberCount < 500
            ? 500
            : 1000;
  const progressPercent = Math.min(
    Math.round((subscriberCount / nextMilestone) * 100),
    100
  );

  // Generate spots to display (strictly based on real subscriber count, up to 4 previous spots)
  const previousSpots: number[] = [];
  const startSpot = isSubscribed && userSpot ? userSpot - 1 : subscriberCount;
  for (let s = startSpot; s >= 1 && previousSpots.length < 4; s--) {
    previousSpots.push(s);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-background via-muted/30 to-background flex flex-col justify-between">
      {/* Decorative background glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-primary/10 blur-[130px] -z-10" />
      <div className="pointer-events-none absolute top-1/2 -left-32 size-[400px] rounded-full bg-indigo-500/10 blur-[110px] -z-10" />
      <div className="pointer-events-none absolute bottom-0 -right-32 size-[400px] rounded-full bg-amber-500/10 blur-[110px] -z-10" />

      {/* Top Navbar / Brand */}
      <header className="w-full max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold shadow-sm">
            CP
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight">
              CareerPath <span className="text-primary">India</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs text-muted-foreground border-l border-border/80 pl-2">
              Next-Gen Career Discovery
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
          <span className="size-2 rounded-full bg-primary animate-pulse" />
          <span>Launch Soon</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headline, Message, Countdown & Notification Form */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            {/* Pulsing Launch Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
              <Sparkles className="size-3.5" />
              <span>Under Active Development</span>
            </div>

            {/* Dynamic Title */}
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
              {title || "Something Exciting Is Coming Soon"}
            </h1>

            {/* Dynamic Message */}
            <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap max-w-2xl">
              {message ||
                "CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India. Stay tuned!"}
            </p>

            {/* Countdown Timer */}
            {timeLeft && (
              <div className="mt-8 grid grid-cols-4 gap-2.5 sm:gap-4 w-full max-w-md">
                {[
                  { label: "Days", value: timeLeft.days },
                  { label: "Hours", value: timeLeft.hours },
                  { label: "Mins", value: timeLeft.minutes },
                  { label: "Secs", value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-card border border-border/80 shadow-soft"
                  >
                    <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                      {String(unit.value).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground mt-0.5">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Newsletter / Get Notified Form */}
            <div className="mt-8 w-full max-w-md">
              {isSubscribed ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-sm font-medium animate-in fade-in zoom-in-95">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-semibold">
                      You are #{userSpot || subscriberCount} on the early access list!
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground pl-7">
                    Your spot is secured. We will notify you directly when we go live.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email to get notified"
                      className="pl-10 h-11 rounded-xl bg-card border-border/80 text-sm shadow-sm"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-11 rounded-xl px-5 font-medium gap-2 shadow-sm"
                  >
                    {isSubmitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        <BellRing className="size-4" />
                        Notify Me
                      </>
                    )}
                  </Button>
                </form>
              )}
              <div className="mt-2.5 flex items-center justify-center lg:justify-start gap-1.5 text-xs text-muted-foreground">
                <Shield className="size-3 text-primary" />
                <span>Zero spam. Your email address stays 100% confidential.</span>
              </div>
            </div>
          </div>

          {/* Right Column: Early Access List Panel (REAL count, NO emails shown) */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
            <div className="rounded-3xl border border-border/80 bg-card/85 p-6 sm:p-7 shadow-soft backdrop-blur-sm">
              {/* Card Header with Live Indicator */}
              <div className="flex items-center justify-between pb-4 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Early Access List
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                  <TrendingUp className="size-3" />
                  Live Counter
                </span>
              </div>

              {/* Real Subscriber Count Display */}
              <div className="mt-6">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground transition-all duration-300">
                    {subscriberCount}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {subscriberCount === 1 ? "person registered" : "people registered"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  {subscriberCount === 0
                    ? "Be the first person to join the early access waitlist!"
                    : "People currently registered for launch notification. Count updates live when people click Notify Me."}
                </p>
              </div>

              {/* Progress towards Next Milestone */}
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground font-medium">
                  <span>Milestone Target</span>
                  <span>{subscriberCount} / {nextMilestone}</span>
                </div>
                <Progress value={progressPercent} className="h-2 rounded-full" />
              </div>

              {/* Anonymized Queue Activity (STRICTLY NO EMAILS SHOWN) */}
              <div className="mt-6 pt-5 border-t border-border/60">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                  <Users className="size-3.5 text-primary" />
                  Waitlist Positions
                </p>

                <div className="space-y-2">
                  {/* Highlight current visitor's spot if subscribed */}
                  {isSubscribed && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-xs animate-in fade-in slide-in-from-top-1">
                      <div className="flex items-center gap-2 font-semibold text-primary">
                        <CheckCircle2 className="size-4" />
                        <span>You (Spot #{userSpot || subscriberCount})</span>
                      </div>
                      <span className="text-[11px] font-medium text-primary bg-primary/20 px-2 py-0.5 rounded-full">
                        Spot Reserved
                      </span>
                    </div>
                  )}

                  {/* Real spots list if any exist */}
                  {previousSpots.map((spotNum) => (
                    <div
                      key={spotNum}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px]">
                          #{spotNum}
                        </div>
                        <span className="font-medium text-foreground">
                          Early Access Spot #{spotNum}
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground">Reserved</span>
                    </div>
                  ))}

                  {/* Empty state when 0 people have registered */}
                  {subscriberCount === 0 && !isSubscribed && (
                    <div className="p-4 rounded-xl border border-dashed border-border/80 text-center">
                      <p className="text-xs text-muted-foreground">
                        No registrations yet. Enter your email to claim Spot #1!
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <Shield className="size-3 text-emerald-600" />
                  <span>Confidential waitlist • Emails are never shown publicly</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Feature Teasers */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-left">
          <div className="p-5 rounded-2xl bg-card/60 border border-border/70 backdrop-blur-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary mb-3">
              <Compass className="size-5" />
            </span>
            <h3 className="font-semibold text-sm">500+ Career Roadmaps</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-5">
              Explore step-by-step career journeys across engineering, civil services, commerce, and creative arts.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-card/60 border border-border/70 backdrop-blur-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-500/10 text-amber-600 mb-3">
              <Calendar className="size-5" />
            </span>
            <h3 className="font-semibold text-sm">Live Exam Alerts</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-5">
              Never miss deadlines for JEE, NEET, CUET, CAT, UPSC, and state-level entrance exams.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-card/60 border border-border/70 backdrop-blur-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 mb-3">
              <Award className="size-5" />
            </span>
            <h3 className="font-semibold text-sm">Verified Scholarships</h3>
            <p className="mt-1 text-xs text-muted-foreground leading-5">
              Discover national and state financial support schemes matching your academic profile.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 py-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} CareerPath India. All rights reserved.</p>
        <p>Designed for Indian Students & Aspirants</p>
      </footer>
    </div>
  );
}
