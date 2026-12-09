import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MessageCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { isValidIndianPhone, maskIndianPhone } from "@/lib/notifications/phone";
import {
  getLocalWhatsAppState,
  saveLocalWhatsAppState,
} from "@/lib/notifications/reminders";
import {
  requestWhatsAppOtpServer,
  verifyWhatsAppOtpServer,
} from "@/lib/notifications/whatsapp.server";
import { usePersonalization } from "@/lib/personalization";

interface WhatsAppOptInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified?: (phoneE164: string) => void;
}

export function WhatsAppOptInDialog({
  open,
  onOpenChange,
  onVerified,
}: WhatsAppOptInDialogProps) {
  const { prefs } = usePersonalization();
  const requestOtp = useServerFn(requestWhatsAppOtpServer);
  const verifyOtp = useServerFn(verifyWhatsAppOtpServer);

  const [step, setStep] = useState<"phone" | "otp" | "done">("phone");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [devMockOtp, setDevMockOtp] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isValidIndianPhone(phone)) {
      setError("Enter a valid 10-digit Indian mobile number (+91 starting with 6–9).");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box to enable WhatsApp deadline reminders.");
      return;
    }

    setBusy(true);
    try {
      const res = await requestOtp({
        data: {
          phone,
          consentGiven: true,
          preferredState: prefs.state === "all" ? null : prefs.state,
          category: prefs.category,
          pwd: prefs.pwd,
        },
      });
      setDevMockOtp(res.devMockOtp);
      setStep("otp");
      toast.success(`Verification code sent to ${res.maskedPhone}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setBusy(true);
    try {
      const res = await verifyOtp({
        data: {
          phone,
          otp: otp.trim(),
          preferredState: prefs.state === "all" ? null : prefs.state,
          category: prefs.category,
          pwd: prefs.pwd,
        },
      });

      const current = getLocalWhatsAppState();
      saveLocalWhatsAppState({
        ...current,
        phoneE164: res.subscription.phoneE164,
        verified: true,
        consentGiven: true,
        subscribed: true,
      });

      setStep("done");
      toast.success("WhatsApp deadline alerts activated!");
      onVerified?.(res.subscription.phoneE164);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setBusy(false);
    }
  }

  function resetAndClose() {
    onOpenChange(false);
    setTimeout(() => {
      setStep("phone");
      setOtp("");
      setError("");
      setDevMockOtp(undefined);
    }, 200);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
            <MessageCircle className="size-5 text-emerald-600" />
            WhatsApp Exam & Deadline Alerts
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            Get timely reminders (7, 3, and 1 day before) for exams and scholarships you choose.
          </DialogDescription>
        </DialogHeader>

        {step === "phone" && (
          <form onSubmit={handleSendOtp} className="mt-3 space-y-4">
            <div>
              <label
                htmlFor="whatsapp-phone-input"
                className="block text-xs font-semibold text-foreground mb-1.5"
              >
                Indian Mobile Number (+91)
              </label>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-10 items-center rounded-xl border border-input bg-muted/40 px-3 text-xs font-semibold text-foreground">
                  +91
                </span>
                <Input
                  id="whatsapp-phone-input"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  required
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-border/70 bg-muted/25 p-3 text-xs leading-relaxed text-muted-foreground">
              <Checkbox
                checked={consent}
                onCheckedChange={(v) => setConsent(v === true)}
                className="mt-0.5"
              />
              <span>
                <strong className="text-foreground">Explicit Consent:</strong> I
                agree to receive only the exam & scholarship deadline reminders
                I select on WhatsApp. If I am under 18, I confirm I have parent/guardian permission. I can reply <strong>STOP</strong> anytime to unsubscribe.
              </span>
            </label>

            <div className="flex items-start gap-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-2.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Privacy Note:</strong> We collect only your phone number
                and reminder preferences. We never send promotional or marketing messages.
              </span>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-2xl bg-gradient-to-r from-[#FF8317] to-pink-600 text-white font-semibold"
            >
              {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
              Send Verification Code
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="mt-3 space-y-4">
            <p className="text-xs text-muted-foreground">
              Enter the 6-digit code sent via WhatsApp to{" "}
              <strong className="text-foreground">
                {maskIndianPhone(phone)}
              </strong>
              .
            </p>

            {devMockOtp && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                <strong>Local Mock Provider OTP:</strong>{" "}
                <code className="font-mono font-bold">{devMockOtp}</code>
              </div>
            )}

            <div>
              <label
                htmlFor="whatsapp-otp-input"
                className="block text-xs font-semibold text-foreground mb-1.5"
              >
                6-Digit OTP
              </label>
              <Input
                id="whatsapp-otp-input"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                required
                className="h-11 rounded-xl font-mono text-center text-lg tracking-widest"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("phone")}
                disabled={busy}
                className="rounded-2xl h-11"
              >
                Back
              </Button>
              <Button
                type="submit"
                disabled={busy}
                className="flex-1 h-11 rounded-2xl bg-gradient-to-r from-[#FF8317] to-pink-600 text-white font-semibold"
              >
                {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
                Verify & Activate Alerts
              </Button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="mt-3 space-y-4 text-center py-2">
            <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            <h3 className="font-display text-lg font-bold">
              WhatsApp Alerts Ready!
            </h3>
            <p className="text-xs text-muted-foreground">
              Click <strong>Remind me</strong> on any exam or scholarship deadline to schedule 7, 3, or 1-day WhatsApp reminders.
            </p>
            <Button
              type="button"
              onClick={resetAndClose}
              className="w-full h-10 rounded-2xl bg-[#FF8317] text-white font-semibold"
            >
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
