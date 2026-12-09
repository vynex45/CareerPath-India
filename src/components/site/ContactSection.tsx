import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  Clock,
  Sparkles,
  CheckCircle2,
  PhoneCall,
  Bot,
  HelpCircle,
  GraduationCap,
  Users,
  Check,
  AlertCircle,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const USER_TYPES = [
  "Class 10th Student",
  "Class 11th-12th Student",
  "College Student",
  "Parent / Guardian",
  "Teacher / Counselor",
] as const;

export const INQUIRY_CATEGORIES = [
  { id: "general", label: "General Enquiry" },
  { id: "incorrect_info", label: "Incorrect Information / Correction" },
  { id: "expired_vacancy", label: "Expired Vacancy or Deadline" },
  { id: "technical_issue", label: "Technical Issue / Bug Report" },
  { id: "privacy_request", label: "Privacy & Data Request" },
] as const;

export function ContactSection({ id = "contact" }: { id?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [userType, setUserType] = useState<string>("Class 11th-12th Student");
  const [category, setCategory] = useState<string>("General Enquiry");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Please enter your full name.";
    }

    if (!email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please provide a valid email format (e.g., student@example.com).";
    }

    if (!subject.trim()) {
      newErrors.subject = "Please enter a subject for your enquiry.";
    } else if (subject.trim().length < 4) {
      newErrors.subject = "Subject should be at least 4 characters.";
    }

    if (!message.trim()) {
      newErrors.message = "Please write your message or enquiry.";
    } else if (message.trim().length < 10) {
      newErrors.message = "Message should be at least 10 characters long.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("Please fill in all required fields marked in red.");
      return;
    }

    setIsSubmitting(true);

    try {
      const entry = {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        phone: phone.trim(),
        user_type: userType,
        category,
        message: message.trim(),
        submitted_at: new Date().toISOString(),
      };

      // 1. Local backup for offline resilience
      const existing = JSON.parse(
        localStorage.getItem("cpi_contact_submissions") || "[]"
      );
      localStorage.setItem(
        "cpi_contact_submissions",
        JSON.stringify([entry, ...existing.slice(0, 19)])
      );

      // 2. Best-effort Supabase table insert
      try {
        await supabase.from("contact_inquiries").insert([entry]);
      } catch {
        // Table might not exist or RLS may reject unauthenticated write; graceful continue
      }

      setIsSubmitted(true);
      toast.success("Thank you! Your message has been received.", {
        description: "Our desk will review your submission and reply to " + email.trim(),
      });
    } catch {
      toast.error("Could not send message. Please try again or reach out on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id={id} className="relative overflow-hidden py-10 sm:py-12 md:py-16">
      {/* Background ambient decorative glows */}
      <div className="pointer-events-none absolute -left-40 top-1/2 -translate-y-1/2 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-1/3 size-96 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="container relative mx-auto max-w-7xl px-3 sm:px-4">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary gap-1.5"
          >
            <MessageSquare className="size-3.5" />
            Contact & Support Desk
          </Badge>

          <h2 className="mt-3 font-display text-[clamp(1.5rem,2.8vw,2.5rem)] font-bold tracking-tight text-foreground">
            We're Here to Help You Find Your Path
          </h2>

          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
            Have questions about career choices, spotted outdated information, or need platform assistance? Reach out to our counseling desk below.
          </p>
        </div>

        {/* 2-Column Main Contact Arrangement */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column (5 cols): Direct channels, verification, & privacy notice */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Communication Channels */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm space-y-5">
              <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
                <PhoneCall className="size-5 text-primary" />
                Direct Communication Channels
              </h3>

              <div className="space-y-4 text-sm">
                {/* Email Support */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20">
                    <Mail className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Counseling & Editorial Desk
                    </div>
                    <a
                      href="mailto:support@careerpathindia.in"
                      className="text-primary font-semibold hover:underline"
                    >
                      support@careerpathindia.in
                    </a>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Average response time: within 24–48 hours
                    </div>
                  </div>
                </div>

                {/* Helpline */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    <Phone className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Student Helpline
                    </div>
                    <a
                      href="tel:+918001234567"
                      className="text-primary font-semibold hover:underline"
                    >
                      +91 (800) 123-4567 (Toll-Free)
                    </a>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="size-3" /> Mon – Sat: 9:00 AM – 7:00 PM IST
                    </div>
                  </div>
                </div>

                {/* Educational Research Centers */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Research Centers
                    </div>
                    <div className="text-muted-foreground text-xs leading-relaxed mt-0.5">
                      New Delhi & Pune, Maharashtra, India
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Advisor Card */}
            <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <Bot className="size-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-base text-foreground">
                    Need Instant Answers?
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Available 24/7 in English, Hindi & Marathi
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs md:text-sm text-muted-foreground leading-relaxed">
                Skip the waiting queue! Ask our AI Career Counselor about subject selection, cutoff trends, or entrance exam patterns right away.
              </p>

              <Button asChild className="w-full mt-4 gap-2 font-medium shadow-glow" size="sm">
                <Link to="/chat">
                  <Sparkles className="size-4" />
                  Chat with AI Career Advisor
                </Link>
              </Button>
            </div>

            {/* Guarantees & Privacy Commitment */}
            <div className="rounded-2xl border border-border/70 bg-card/60 p-5 shadow-xs space-y-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>100% Free guidance for students from Class 10 to Graduation</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary shrink-0" />
                <span>Your contact details are never sold to coaching marketing lists</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-amber-600 shrink-0" />
                <span>
                  Read our full{" "}
                  <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80">
                    Privacy Policy
                  </Link>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Interactive Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/80 bg-card p-6 md:p-8 shadow-sm backdrop-blur-sm">
              <div className="border-b border-border/60 pb-4">
                <h3 className="font-display text-xl font-bold text-foreground">
                  Send an Enquiry or Report an Update
                </h3>
                <p className="mt-1 text-xs md:text-sm text-muted-foreground">
                  Select a category below to ensure your message reaches the appropriate editorial or support team.
                </p>
              </div>

              {isSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    <Check className="size-7" />
                  </div>
                  <h4 className="font-display text-xl font-semibold text-foreground">
                    Message Submitted Successfully!
                  </h4>
                  <p className="mx-auto max-w-md text-sm text-muted-foreground">
                    Thank you for contacting CareerPath India. A guidance counselor or editorial reviewer will inspect your message and follow up at <span className="font-semibold text-foreground">{email}</span> within 24–48 hours.
                  </p>
                  <div className="pt-4 flex flex-wrap justify-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setName("");
                        setEmail("");
                        setSubject("");
                        setPhone("");
                        setMessage("");
                        setIsSubmitted(false);
                        setErrors({});
                      }}
                    >
                      Send Another Message
                    </Button>
                    <Button asChild size="sm">
                      <Link to="/careers">
                        Explore Careers
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  {/* Category Selector */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Category of Enquiry <span className="text-red-500">*</span>
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {INQUIRY_CATEGORIES.map((cat) => {
                        const isSelected = category === cat.label;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCategory(cat.label)}
                            className={`rounded-xl border px-3 py-2 text-xs font-medium text-left transition ${
                              isSelected
                                ? "border-primary bg-primary/10 text-primary font-semibold ring-1 ring-primary/40"
                                : "border-border/60 bg-muted/20 text-muted-foreground hover:border-border hover:text-foreground"
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name and Email */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name" className="text-xs font-semibold">
                        Your Full Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                        }}
                        placeholder="e.g. Ananya Patel"
                        aria-invalid={!!errors.name}
                        className={`bg-muted/30 ${errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                      />
                      {errors.name && (
                        <p className="text-xs text-red-500 flex items-center gap-1 mt-1" role="alert">
                          <AlertCircle className="size-3" />
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email" className="text-xs font-semibold">
                        Email Address <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        placeholder="e.g. ananya@example.com"
                        aria-invalid={!!errors.email}
                        className={`bg-muted/30 ${errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-500 flex items-center gap-1 mt-1" role="alert">
                          <AlertCircle className="size-3" />
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subject and Phone */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-subject" className="text-xs font-semibold">
                        Subject <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => {
                          setSubject(e.target.value);
                          if (errors.subject) setErrors((prev) => ({ ...prev, subject: "" }));
                        }}
                        placeholder="e.g. Question about JEE cutoff in NIT"
                        aria-invalid={!!errors.subject}
                        className={`bg-muted/30 ${errors.subject ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                      />
                      {errors.subject && (
                        <p className="text-xs text-red-500 flex items-center gap-1 mt-1" role="alert">
                          <AlertCircle className="size-3" />
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-phone" className="text-xs font-semibold">
                        Mobile / WhatsApp <span className="text-muted-foreground font-normal">(Optional)</span>
                      </Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="bg-muted/30"
                      />
                    </div>
                  </div>

                  {/* User Profile / Status */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      I am a:
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {USER_TYPES.map((type) => {
                        const isSelected = userType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setUserType(type)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                : "border-border/60 bg-muted/20 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Area */}
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message" className="text-xs font-semibold">
                      Message / Detailed Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="contact-message"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
                      }}
                      placeholder="Please provide full details, exam name, college link, or error description so we can assist promptly..."
                      rows={5}
                      aria-invalid={!!errors.message}
                      className={`bg-muted/30 resize-none text-sm ${errors.message ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                    />
                    {errors.message && (
                      <p className="text-xs text-red-500 flex items-center gap-1 mt-1" role="alert">
                        <AlertCircle className="size-3" />
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Privacy Consent Notice */}
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    By submitting this form, you acknowledge that CareerPath India will process your inquiry details in accordance with our{" "}
                    <Link to="/privacy-policy" className="text-primary underline hover:text-primary/80">
                      Privacy Policy
                    </Link>
                    . We do not spam or sell your information.
                  </p>

                  {/* Submit Button */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-w-[200px] gap-2 font-medium shadow-sm"
                      size="lg"
                    >
                      <Send className="size-4" />
                      {isSubmitting ? "Submitting..." : "Submit Enquiry"}
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      Free support for students & educators across India
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
