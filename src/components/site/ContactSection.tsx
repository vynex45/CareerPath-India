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

const TOPICS = [
  "Career Roadmap & Choices",
  "College Admissions & Cutoffs",
  "Entrance Exam Preparation",
  "Scholarships & Financial Aid",
  "AI Assessment Feedback",
  "General Inquiry",
] as const;

export function ContactSection({ id = "contact" }: { id?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [userType, setUserType] = useState<string>("Class 11th-12th Student");
  const [topic, setTopic] = useState<string>("Career Roadmap & Choices");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email and message.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Attempt to save to contact messages or notify
      // We also store in localStorage for offline resiliency
      const entry = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        user_type: userType,
        topic,
        message: message.trim(),
        submitted_at: new Date().toISOString(),
      };

      const existing = JSON.parse(
        localStorage.getItem("cpi_contact_submissions") || "[]"
      );
      localStorage.setItem(
        "cpi_contact_submissions",
        JSON.stringify([entry, ...existing.slice(0, 19)])
      );

      // Best effort supabase table if configured
      try {
        await supabase.from("contact_inquiries").insert([entry]);
      } catch {
        // Table might not exist, graceful continue
      }

      setIsSubmitted(true);
      toast.success("Thank you! Your message has been sent.", {
        description: "Our counseling team will get back to you within 24 hours.",
      });

      // Reset form after short delay
      setTimeout(() => {
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
        setIsSubmitted(false);
      }, 5000);
    } catch {
      toast.error("Could not send message. Please try again or reach out on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id={id} className="relative overflow-hidden py-16 md:py-24">
      {/* Background ambient decorative glows */}
      <div className="pointer-events-none absolute -left-40 top-1/2 -translate-y-1/2 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-1/3 size-96 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="container relative mx-auto max-w-7xl px-4">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary gap-1.5"
          >
            <MessageSquare className="size-3.5" />
            Get in Touch • Student Support Desk
          </Badge>

          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
            We're Here to Help You Find Your Path
          </h2>

          <p className="mt-3 text-base text-muted-foreground md:text-lg">
            Have questions about career roadmaps, college cutoffs, or entrance exams? Reach out to our counseling team or ask our 24/7 AI mentor.
          </p>
        </div>

        {/* 2-Column Main Contact Arrangement */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column (5 cols): Contact Information, Channels, & Quick Help */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Contact Cards */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm space-y-5">
              <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
                <PhoneCall className="size-5 text-primary" />
                Direct Communication Channels
              </h3>

              <div className="space-y-4 text-sm">
                {/* Helpline */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20">
                    <Phone className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Student Helpline & WhatsApp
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

                {/* Email Support */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    <Mail className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Counseling & General Support
                    </div>
                    <a
                      href="mailto:support@careerpathindia.in"
                      className="text-primary font-semibold hover:underline"
                    >
                      support@careerpathindia.in
                    </a>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Average response time: within 24 hours
                    </div>
                  </div>
                </div>

                {/* Office Center */}
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Education Research Centers
                    </div>
                    <div className="text-muted-foreground text-xs leading-relaxed mt-0.5">
                      Connaught Place, New Delhi & Shivajinagar, Pune, Maharashtra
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
                Skip the wait! Ask our AI Counselor about subject choices, college eligibility, cutoffs, or preparation tips right now.
              </p>

              <Button asChild className="w-full mt-4 gap-2 font-medium shadow-glow" size="sm">
                <Link to="/chat">
                  <Sparkles className="size-4" />
                  Chat with AI Career Advisor
                </Link>
              </Button>
            </div>

            {/* Platform Guarantees */}
            <div className="rounded-2xl border border-border/70 bg-card/60 p-5 shadow-xs space-y-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>100% Free guidance for students from Class 10 to Graduation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>Data verified against official NTA, UPSC, & UGC notifications</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>Multilingual support across English, हिन्दी and मराठी</span>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Interactive Contact / Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/80 bg-card p-6 md:p-8 shadow-sm backdrop-blur-sm">
              <div className="border-b border-border/60 pb-4">
                <h3 className="font-display text-xl font-bold text-foreground">
                  Send Us a Direct Message
                </h3>
                <p className="mt-1 text-xs md:text-sm text-muted-foreground">
                  Fill in your details below and an education counselor will review your inquiry.
                </p>
              </div>

              {isSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    <Check className="size-7" />
                  </div>
                  <h4 className="font-display text-xl font-semibold text-foreground">
                    Message Sent Successfully!
                  </h4>
                  <p className="mx-auto max-w-md text-sm text-muted-foreground">
                    Thank you for reaching out to CareerPath India. A guidance counselor will review your details and respond to <span className="font-medium text-foreground">{email}</span> within 24 hours.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsSubmitted(false)}
                    className="mt-4"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {/* Name and Phone */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name" className="text-xs font-semibold">
                        Your Full Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        required
                        className="bg-muted/30"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email" className="text-xs font-semibold">
                        Email Address <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. rahul@example.com"
                        required
                        className="bg-muted/30"
                      />
                    </div>
                  </div>

                  {/* Phone / WhatsApp */}
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-phone" className="text-xs font-semibold">
                      WhatsApp or Mobile Number <span className="text-muted-foreground font-normal">(Optional for SMS/WhatsApp reply)</span>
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

                  {/* Topic Selector */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Inquiry Topic:
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((item) => {
                        const isSelected = topic === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setTopic(item)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                              isSelected
                                ? "border-primary/80 bg-primary/10 text-primary font-semibold"
                                : "border-border/60 bg-muted/20 text-muted-foreground hover:border-border hover:text-foreground"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Area */}
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message" className="text-xs font-semibold">
                      Your Message or Question <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="contact-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please tell us about your current academic stream, interests, target colleges, or specific questions..."
                      required
                      rows={4}
                      className="bg-muted/30 resize-none text-sm"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto min-w-[200px] gap-2 font-medium shadow-sm"
                      size="lg"
                    >
                      <Send className="size-4" />
                      {isSubmitting ? "Sending..." : "Submit Inquiry"}
                    </Button>
                    <span className="ml-3 text-xs text-muted-foreground hidden sm:inline">
                      We respect your privacy. No spam ever.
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
