import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useFreeAccessCampaign } from "@/lib/campaign/campaign";
import { supabase } from "@/integrations/supabase/client";
import { PRICING_PLANS } from "@/lib/subscriptions/plans";
import {
  BillingCycle,
  PricingPlan,
  PlanTier,
} from "@/lib/subscriptions/types";
import {
  getSubscription,
  upgradeSubscription,
} from "@/lib/subscriptions/subscription-store";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "@/lib/subscriptions/razorpay.server";
import { openRazorpayModal } from "@/lib/subscriptions/razorpay-client";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  X,
  Sparkles,
  Zap,
  ShieldCheck,
  Crown,
  HelpCircle,
  ArrowRight,
  Lock,
  RefreshCw,
  Loader2,
  Compass,
  GraduationCap,
  Calendar,
  CreditCard,
  Smartphone,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      {
        title: "Access & Plans — CareerPath India | Career & College Guidance",
      },
      {
        name: "description",
        content:
          "Explore AI career assessments, 500+ career roadmaps, Indian colleges, entrance exams, and scholarships on CareerPath India.",
      },
    ],
  }),
  component: PricingPage,
});

export function PricingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: campaign } = useFreeAccessCampaign();
  const isFreeCampaignActive = campaign?.isFreeAccessActive === true;
  const isCampaignExpired = campaign?.isExpired === true;
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [currentPlanId, setCurrentPlanId] = useState<PlanTier>("free");
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [processing, setProcessing] = useState(false);
  const [profile, setProfile] = useState<{ full_name?: string | null }>({});

  const createOrder = useServerFn(createRazorpayOrder);
  const verifyPayment = useServerFn(verifyRazorpayPayment);

  useEffect(() => {
    const sub = getSubscription(user?.id);
    setCurrentPlanId(sub.planId);

    if (user?.id) {
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) setProfile(data);
        });
    }
  }, [user]);

  function handleSelectPlan(plan: PricingPlan) {
    if (plan.id === "free") {
      if (!user) {
        navigate({ to: "/auth", search: { mode: "signup" } });
      } else {
        toast.info("You already have access to the Free Explorer tier.");
      }
      return;
    }

    if (!user) {
      toast.info("Please sign in or create a free student account to subscribe.");
      navigate({ to: "/auth", search: { mode: "signin" } });
      return;
    }

    if (currentPlanId === plan.id) {
      toast.info(`You are currently on the ${plan.name} plan.`);
      return;
    }

    setSelectedPlan(plan);
    setCheckoutModalOpen(true);
  }

  async function handleCheckoutConfirm() {
    if (!selectedPlan || !user) return;
    setProcessing(true);

    try {
      // 1. Create server-side order
      const order = await createOrder({
        data: {
          planId: selectedPlan.id,
          billingCycle,
          userId: user.id,
          userEmail: user.email,
        },
      });

      // 2. Launch the official Razorpay Checkout Page/Modal
      await openRazorpayModal({
        keyId: order.keyId,
        orderId: order.orderId,
        amountInPaise: order.amount,
        currency: order.currency,
        planName: selectedPlan.name,
        billingCycle,
        userName: profile?.full_name || user.email?.split("@")[0] || "Student",
        userEmail: user.email || "",
        onSuccess: async (response) => {
          // Official Razorpay payment succeeded!
          // 3. Verify payment on the server before activating the subscription
          setProcessing(true);
          try {
            const verification = await verifyPayment({
              data: {
                razorpayOrderId: response.razorpay_order_id || order.orderId || "",
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature || "",
                planId: selectedPlan.id,
                billingCycle,
                userId: user.id,
              },
            });

            if (verification.verified) {
              // 4. Activate subscription and create tax invoice record
              const res = upgradeSubscription(user.id, selectedPlan.id, billingCycle, {
                orderId: verification.orderId,
                paymentId: verification.paymentId,
                amount: verification.amount,
                paymentMethod: "Razorpay Official Gateway (UPI/Card/Netbanking)",
              });

              setCurrentPlanId(selectedPlan.id);
              setCheckoutModalOpen(false);
              toast.success(`Payment verified! Welcome to CareerPath ${selectedPlan.name}!`, {
                description: `Payment ID: ${verification.paymentId}. Tax invoice ${res.payment.invoiceNumber} has been generated.`,
              });

              navigate({ to: "/dashboard" });
            }
          } catch (verifyErr) {
            console.error(verifyErr);
            toast.error(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Payment verification failed. Please contact support if your account was debited."
            );
          } finally {
            setProcessing(false);
          }
        },
        onError: (err: any) => {
          setProcessing(false);
          toast.error(
            `Payment declined: ${err?.description || err?.message || "Transaction could not be completed."}`
          );
        },
        onDismiss: () => {
          setProcessing(false);
          toast.info("Razorpay payment window closed. No charges were made.");
        },
      });
    } catch (err: unknown) {
      console.error(err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to open official Razorpay checkout. Please check your connection and try again."
      );
      setProcessing(false);
    }
  }

  if (isFreeCampaignActive && campaign) {
    const formattedEnd = new Date(campaign.config.endDate).toLocaleDateString(
      "en-IN",
      { day: "numeric", month: "long", year: "numeric" },
    );
    const unlockedFeatures = [
      "Unlimited AI Career Assessments",
      "500+ Career Explorer & Side-by-Side Comparison",
      "College Directory & AI Rank Predictor",
      "Entrance Exams & Live Updates",
      "Scholarships & Government Jobs",
      "Mentorship Resources & Student Community",
      "Aptitude, RIASEC & Skills Quizzes",
      "Personalized Career Roadmaps & Study Planner",
      "Unlimited AI Career Counselor Chat",
      "Dashboard & Progress Tracking",
    ];

    return (
      <div className="min-h-screen bg-[#FFFCF7] dark:bg-background text-[#202033] dark:text-foreground py-12 sm:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#FF8317]/30 bg-gradient-to-br from-[#FFFCF7] via-[#FFF3E6] to-[#FFEBF3] dark:from-card dark:via-orange-950/25 dark:to-pink-950/25 p-7 sm:p-12 shadow-glow text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF8317] to-pink-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs mb-5">
              <Sparkles className="size-3.5" />
              <span>No Payment Required • Free Until {formattedEnd}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-[#FF8317] via-rose-500 to-pink-600 bg-clip-text text-transparent">
                🎉 3 MONTHS OF FREE ACCESS!
              </span>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#4A4C62] dark:text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Explore your future without limits. All CareerPath India features are FREE for everyone for the next 3 months — no paid plans, no credit card, and no hidden charges.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
              {unlockedFeatures.map((feat) => (
                <div
                  key={feat}
                  className="flex items-center gap-2.5 rounded-2xl border border-[#FF8317]/20 bg-white/80 dark:bg-card/80 px-4 py-3 text-xs sm:text-sm font-medium shadow-2xs"
                >
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-2xl bg-gradient-to-r from-[#FF8317] via-rose-500 to-pink-600 hover:opacity-95 text-white font-bold px-7 text-sm shadow-glow"
              >
                <Link to="/assessment">
                  Explore for Free →
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-2xl px-6 text-sm bg-white/80 dark:bg-card"
              >
                <Link to="/careers">
                  Browse 500+ Careers
                </Link>
              </Button>
              {user && (
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="h-12 rounded-2xl px-6 text-sm"
                >
                  <Link to="/dashboard">
                    Go to Dashboard
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF7] dark:bg-background text-[#202033] dark:text-foreground">
      {isCampaignExpired && campaign && (
        <div className="border-b border-amber-500/30 bg-amber-50/90 dark:bg-amber-950/30 px-4 py-4">
          <div className="container mx-auto max-w-5xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
            <div>
              <span className="font-bold text-amber-900 dark:text-amber-200">
                Free Access Campaign Ended:{" "}
              </span>
              <span className="text-amber-800 dark:text-amber-300">
                {campaign.config.expiredMessage}
              </span>
            </div>
            <Badge variant="outline" className="w-fit border-amber-600/40 text-amber-800 dark:text-amber-200 shrink-0">
              No automatic charges
            </Badge>
          </div>
        </div>
      )}

      {/* Hero Header Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-20 border-b border-[#EEE8DF] dark:border-border/60">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(255,131,23,0.12),rgba(255,252,247,0))] dark:bg-none" />

        <div className="container mx-auto max-w-5xl px-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF8317]/30 bg-[#FF8317]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FF8317] mb-4">
            <Sparkles className="size-3.5" />
            <span>Fair & Transparent Pricing for Indian Students</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl text-[#202033] dark:text-foreground">
            Invest in Your Future.{" "}
            <span className="text-[#FF8317]">Starting at just ₹79.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#70738A] dark:text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Get personalized career roadmaps, college cut-offs, scholarship matching, and 24/7 AI guidance tailored specifically to the Indian education system from Class 10 to graduation.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-8 inline-flex items-center rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-[#F7F3EB]/70 dark:bg-card p-1.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                billingCycle === "monthly"
                  ? "bg-[#202033] text-white shadow-xs dark:bg-primary dark:text-primary-foreground"
                  : "text-[#70738A] hover:text-[#202033] dark:hover:text-foreground"
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                billingCycle === "yearly"
                  ? "bg-[#202033] text-white shadow-xs dark:bg-primary dark:text-primary-foreground"
                  : "text-[#70738A] hover:text-[#202033] dark:hover:text-foreground"
              }`}
            >
              <span>Annual Billing</span>
              <span className="rounded-full bg-[#FF8317] px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                Save up to 20%
              </span>
            </button>
          </div>

          <p className="mt-2 text-xs text-[#70738A] dark:text-muted-foreground">
            {billingCycle === "yearly"
              ? "Annual plans are billed upfront once per year. Transparent cancellation anytime."
              : "Flexible month-to-month subscription. Cancel or change plans anytime with zero penalty."}
          </p>
        </div>
      </section>

      {/* Pricing Cards Grid */}
      <section className="py-14 sm:py-20">
        <div className="container mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 min-[1200px]:grid-cols-4 gap-6 lg:gap-8 items-stretch">
            {PRICING_PLANS.map((plan) => {
              const isCurrent = currentPlanId === plan.id;
              const isPopular = plan.popular;

              // Price display calculations
              const priceDisplay =
                plan.id === "free"
                  ? "₹0"
                  : billingCycle === "yearly"
                    ? `₹${plan.yearlyMonthlyEquivalent}`
                    : `₹${plan.monthlyPrice}`;

              const billingSubtext =
                plan.id === "free"
                  ? "Free forever. No credit card required."
                  : billingCycle === "yearly"
                    ? `Billed annually at ₹${plan.yearlyTotalPrice}/year`
                    : "Billed monthly. Cancel anytime.";

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all duration-300 ${
                    isPopular
                      ? "border-2 border-[#FF8317] bg-[#FFFCF7] dark:bg-card shadow-glow scale-[1.02] z-10"
                      : "border border-[#EEE8DF] dark:border-border/70 bg-card hover:border-[#FF8317]/50 shadow-soft hover:shadow-md"
                  }`}
                >
                  {/* Popular or Tier Badge */}
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${
                          isPopular
                            ? "bg-[#FF8317] text-white"
                            : "bg-[#202033] text-white dark:bg-secondary dark:text-foreground"
                        }`}
                      >
                        {isPopular && <Crown className="size-3" />}
                        {plan.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <h3 className="font-display text-xl font-bold text-[#202033] dark:text-foreground">
                        {plan.name}
                      </h3>
                      {isCurrent && (
                        <Badge
                          variant="outline"
                          className="border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-[10px]"
                        >
                          Current Plan
                        </Badge>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-[#70738A] dark:text-muted-foreground min-h-[34px] leading-relaxed">
                      {plan.tagline}
                    </p>

                    {/* Price Block */}
                    <div className="mt-5 pb-5 border-b border-[#EEE8DF] dark:border-border/60">
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#202033] dark:text-foreground">
                          {priceDisplay}
                        </span>
                        {plan.id !== "free" && (
                          <span className="text-xs font-semibold text-[#70738A] dark:text-muted-foreground">
                            / month
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-[11px] text-[#70738A] dark:text-muted-foreground">
                        {billingSubtext}
                      </p>

                      {billingCycle === "yearly" && plan.savingsPercentage > 0 && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#FF8317]/10 px-2 py-0.5 text-[11px] font-medium text-[#FF8317]">
                          <Zap className="size-3" />
                          <span>Save {plan.savingsPercentage}% with annual plan</span>
                        </div>
                      )}
                    </div>

                    {/* Features List */}
                    <div className="mt-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#202033] dark:text-foreground mb-3">
                        What's Included:
                      </p>
                      <ul className="space-y-2.5 text-xs">
                        {plan.features.map((feature, idx) => (
                          <li
                            key={idx}
                            className={`flex items-start gap-2.5 ${
                              feature.included
                                ? "text-[#202033] dark:text-foreground"
                                : "text-[#70738A]/60 dark:text-muted-foreground/50"
                            }`}
                          >
                            {feature.included ? (
                              <Check className="size-4 text-[#FF8317] shrink-0 mt-0.5" />
                            ) : (
                              <X className="size-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                            )}
                            <span className={feature.highlight ? "font-semibold" : ""}>
                              {feature.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* CTA Action */}
                  <div className="mt-8 pt-4 border-t border-[#EEE8DF] dark:border-border/60">
                    <Button
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isCurrent}
                      className={`w-full rounded-2xl h-11 text-xs font-bold transition-all ${
                        isPopular
                          ? "bg-[#FF8317] hover:bg-[#e0710e] text-white shadow-soft"
                          : isCurrent
                            ? "bg-muted text-muted-foreground cursor-not-allowed"
                            : "bg-[#202033] hover:bg-[#151522] text-white dark:bg-card dark:text-foreground dark:hover:bg-muted"
                      }`}
                    >
                      {isCurrent ? "Active Plan" : plan.ctaText}
                    </Button>

                    <p className="mt-2 text-[10px] text-center text-[#70738A] dark:text-muted-foreground">
                      {plan.id === "free"
                        ? "No card required"
                        : "Secured by Razorpay • Instant access"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="py-14 bg-[#F7F3EB]/40 dark:bg-card/40 border-y border-[#EEE8DF] dark:border-border/60">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] dark:text-foreground">
              Compare All Plan Features Side-by-Side
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#70738A] dark:text-muted-foreground">
              Choose the tier that matches your academic goals and upcoming entrance exam milestones.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#EEE8DF] dark:border-border/70 bg-card shadow-soft">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#EEE8DF] dark:border-border/70 bg-[#FFFCF7] dark:bg-muted/40">
                  <th className="p-4 sm:p-5 font-bold uppercase tracking-wider text-[#202033] dark:text-foreground w-1/3">
                    Feature
                  </th>
                  <th className="p-4 sm:p-5 font-bold text-center text-[#202033] dark:text-foreground">
                    Free
                  </th>
                  <th className="p-4 sm:p-5 font-bold text-center text-[#202033] dark:text-foreground">
                    Starter (₹79)
                  </th>
                  <th className="p-4 sm:p-5 font-bold text-center text-[#FF8317]">
                    Plus (₹199)
                  </th>
                  <th className="p-4 sm:p-5 font-bold text-center text-[#202033] dark:text-foreground">
                    Pro (₹499)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE8DF] dark:divide-border/60">
                <tr>
                  <td className="p-4 sm:p-5 font-medium">500+ Careers Catalog & Pay Scales</td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">Top Colleges & Universities Explorer</td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">AI Career Assessments</td>
                  <td className="p-4 text-center text-muted-foreground">1 preview</td>
                  <td className="p-4 text-center font-semibold">3 / month</td>
                  <td className="p-4 text-center font-bold text-[#FF8317]">15 / month</td>
                  <td className="p-4 text-center font-bold">50 / month</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">Personalized Career Roadmaps</td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center">Basic</td>
                  <td className="p-4 text-center font-bold text-[#FF8317]">Detailed Multi-Year</td>
                  <td className="p-4 text-center font-bold">Comprehensive Dossier</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">AI Career Counselor Messages</td>
                  <td className="p-4 text-center text-muted-foreground">5 preview</td>
                  <td className="p-4 text-center font-semibold">50 / month</td>
                  <td className="p-4 text-center font-bold text-[#FF8317]">250 / month</td>
                  <td className="p-4 text-center font-bold">1,000 / month</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">College Recommendation Engine</td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">Exam Deadline SMS/Email Alerts</td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                  <td className="p-4 text-center"><Check className="size-4 text-emerald-600 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">Downloadable PDF Dossiers</td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center"><X className="size-4 text-muted-foreground/40 mx-auto" /></td>
                  <td className="p-4 text-center font-semibold text-[#FF8317]">Summary PDFs</td>
                  <td className="p-4 text-center font-bold">Unlimited Full PDFs</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-medium">Support Level</td>
                  <td className="p-4 text-center text-muted-foreground">Community</td>
                  <td className="p-4 text-center">Standard Email</td>
                  <td className="p-4 text-center font-medium">Standard + Helpline</td>
                  <td className="p-4 text-center font-bold text-[#FF8317]">Priority WhatsApp & Desk</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Trust & Guarantee Banner */}
      <section className="py-12 border-b border-[#EEE8DF] dark:border-border/60">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center">
              <div className="grid size-10 place-items-center rounded-2xl bg-[#FF8317]/10 text-[#FF8317] mb-2.5">
                <ShieldCheck className="size-5" />
              </div>
              <h4 className="font-bold text-sm text-[#202033] dark:text-foreground">
                100% Secure Payments
              </h4>
              <p className="mt-1 text-xs text-[#70738A] dark:text-muted-foreground">
                Processed via Razorpay. UPI, Google Pay, PhonePe, Cards, Netbanking.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="grid size-10 place-items-center rounded-2xl bg-[#FF8317]/10 text-[#FF8317] mb-2.5">
                <RefreshCw className="size-5" />
              </div>
              <h4 className="font-bold text-sm text-[#202033] dark:text-foreground">
                Cancel Anytime in 1-Click
              </h4>
              <p className="mt-1 text-xs text-[#70738A] dark:text-muted-foreground">
                No long-term lock-in. Cancel directly from your dashboard anytime.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="grid size-10 place-items-center rounded-2xl bg-[#FF8317]/10 text-[#FF8317] mb-2.5">
                <Zap className="size-5" />
              </div>
              <h4 className="font-bold text-sm text-[#202033] dark:text-foreground">
                Instant Activation
              </h4>
              <p className="mt-1 text-xs text-[#70738A] dark:text-muted-foreground">
                Your AI assessment quota and roadmaps activate immediately after payment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202033] dark:text-foreground">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#70738A] dark:text-muted-foreground">
              Everything students and parents need to know about CareerPath India subscriptions.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full space-y-3">
            <AccordionItem
              value="item-1"
              className="rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-card px-4 shadow-2xs"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline text-left">
                What payment methods are supported?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#70738A] dark:text-muted-foreground leading-relaxed">
                We accept all standard Indian payment methods through Razorpay: UPI (Google Pay, PhonePe, Paytm, BHIM), Debit/Credit Cards (RuPay, Visa, Mastercard), Netbanking across 50+ Indian banks, and popular wallets.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-2"
              className="rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-card px-4 shadow-2xs"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline text-left">
                Can I cancel my subscription anytime?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#70738A] dark:text-muted-foreground leading-relaxed">
                Yes, absolutely. You can cancel your subscription with a single click in your Student Dashboard at any time. You will continue to have access to all your plan's benefits until the end of your current billing cycle.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-3"
              className="rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-card px-4 shadow-2xs"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline text-left">
                Is this suitable for both Class 10 and Class 12 students?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#70738A] dark:text-muted-foreground leading-relaxed">
                Yes! For Class 10 students, the platform focuses on stream selection (Science, Commerce, Arts) and high-potential emerging fields. For Class 11, 12, and college undergraduates, it provides detailed preparation roadmaps for JEE, NEET, CUET, NDA, CLAT, college cutoff trends, and entrance exam deadlines.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-4"
              className="rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-card px-4 shadow-2xs"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline text-left">
                What happens when I reach my monthly AI assessment limit?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#70738A] dark:text-muted-foreground leading-relaxed">
                Your quota refreshes automatically at the start of each monthly cycle. If you need more assessments immediately, you can upgrade your plan at any time and only pay the prorated difference.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-5"
              className="rounded-2xl border border-[#EEE8DF] dark:border-border/70 bg-card px-4 shadow-2xs"
            >
              <AccordionTrigger className="text-sm font-semibold hover:no-underline text-left">
                Will I get a tax invoice for my payment?
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#70738A] dark:text-muted-foreground leading-relaxed">
                Yes. A complete GST-compliant tax invoice is automatically generated and available to download directly from your Student Dashboard under the Subscription & Billing tab.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Checkout Modal */}
      {selectedPlan && (
        <Dialog open={checkoutModalOpen} onOpenChange={setCheckoutModalOpen}>
          <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-card border border-[#EEE8DF] dark:border-border">
            <DialogHeader>
              <DialogTitle className="font-display text-xl font-bold text-[#202033] dark:text-foreground flex items-center gap-2">
                <Crown className="size-5 text-[#FF8317]" />
                Subscribe to {selectedPlan.name} Plan
              </DialogTitle>
              <DialogDescription className="text-xs text-[#70738A] dark:text-muted-foreground">
                First complete payment on the official Razorpay screen, then your subscription and AI features activate automatically.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              {/* Order Summary Box */}
              <div className="rounded-2xl border border-[#EEE8DF] dark:border-border/60 bg-[#FFFCF7] dark:bg-muted/30 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#70738A] dark:text-muted-foreground">
                  <span>Selected Plan:</span>
                  <span className="text-[#202033] dark:text-foreground font-bold">
                    CareerPath {selectedPlan.name}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#70738A] dark:text-muted-foreground mt-2">
                  <span>Billing Frequency:</span>
                  <span className="text-[#202033] dark:text-foreground capitalize">
                    {billingCycle}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#70738A] dark:text-muted-foreground mt-2">
                  <span>AI Career Assessments:</span>
                  <span className="text-[#FF8317] font-bold">
                    {selectedPlan.limits.assessmentsPerMonth} / month
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EEE8DF] dark:border-border/60 flex items-baseline justify-between">
                  <span className="font-bold text-sm text-[#202033] dark:text-foreground">
                    Total Amount (INR):
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#FF8317]">
                    {billingCycle === "yearly"
                      ? `₹${selectedPlan.yearlyTotalPrice}`
                      : `₹${selectedPlan.monthlyPrice}`}
                  </span>
                </div>
                <p className="text-[10px] text-right text-[#70738A] dark:text-muted-foreground mt-1">
                  Inclusive of 18% GST (Tax Invoice generated after payment)
                </p>
              </div>

              {/* Supported Payment Channels */}
              <div className="rounded-xl border border-border/60 bg-muted/20 p-3 text-[11px] space-y-2">
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  <span>Official Razorpay Payment Gateway</span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-muted-foreground">
                  <span className="rounded bg-card px-2 py-0.5 border border-border/60 text-[10px]">
                    UPI (Google Pay, PhonePe, Paytm, BHIM)
                  </span>
                  <span className="rounded bg-card px-2 py-0.5 border border-border/60 text-[10px]">
                    Debit / Credit Cards (RuPay, Visa, MC)
                  </span>
                  <span className="rounded bg-card px-2 py-0.5 border border-border/60 text-[10px]">
                    Netbanking (50+ Indian Banks)
                  </span>
                </div>
              </div>

              {/* Security and Consent Notice */}
              <div className="flex items-start gap-2.5 text-[11px] text-[#70738A] dark:text-muted-foreground">
                <Lock className="size-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>
                  PCI-DSS Level 1 compliant 256-bit SSL encrypted checkout. You can cancel your subscription renewal anytime in 1-click from your dashboard.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCheckoutModalOpen(false)}
                  disabled={processing}
                  className="w-1/3 rounded-2xl h-11 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleCheckoutConfirm}
                  disabled={processing}
                  className="w-2/3 rounded-2xl h-11 text-xs font-bold bg-[#FF8317] hover:bg-[#e0710e] text-white shadow-soft"
                >
                  {processing ? (
                    <>
                      <Loader2 className="size-4 mr-2 animate-spin" />
                      Opening Razorpay...
                    </>
                  ) : (
                    `Pay ₹${
                      billingCycle === "yearly"
                        ? selectedPlan.yearlyTotalPrice
                        : selectedPlan.monthlyPrice
                    } via Razorpay`
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
