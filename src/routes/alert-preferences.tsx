import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  BellOff,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WhatsAppOptInDialog } from "@/components/deadlines/WhatsAppOptInDialog";
import { maskIndianPhone } from "@/lib/notifications/phone";
import {
  getLocalReminders,
  getLocalWhatsAppState,
  saveLocalReminders,
  saveLocalWhatsAppState,
  type ScheduledReminderRecord,
} from "@/lib/notifications/reminders";
import { unsubscribeWhatsAppServer } from "@/lib/notifications/whatsapp.server";

export const Route = createFileRoute("/alert-preferences")({
  head: () => ({
    meta: [
      { title: "Alert Preferences & WhatsApp Settings — CareerPath India" },
      {
        name: "description",
        content:
          "Manage your WhatsApp exam deadline reminders, opt-in status, and one-click STOP unsubscribe.",
      },
    ],
  }),
  component: AlertPreferencesPage,
});

function AlertPreferencesPage() {
  const unsubscribeServer = useServerFn(unsubscribeWhatsAppServer);
  const [waState, setWaState] = useState(() => getLocalWhatsAppState());
  const [reminders, setReminders] = useState<ScheduledReminderRecord[]>([]);
  const [optInOpen, setOptInOpen] = useState(false);

  useEffect(() => {
    setWaState(getLocalWhatsAppState());
    setReminders(getLocalReminders());
    const sync = () => {
      setWaState(getLocalWhatsAppState());
      setReminders(getLocalReminders());
    };
    window.addEventListener("cp:whatsapp-updated", sync);
    window.addEventListener("cp:reminders-updated", sync);
    return () => {
      window.removeEventListener("cp:whatsapp-updated", sync);
      window.removeEventListener("cp:reminders-updated", sync);
    };
  }, []);

  async function handleStopUnsubscribe() {
    if (waState.phoneE164) {
      try {
        await unsubscribeServer({
          data: { phone: waState.phoneE164, keyword: "STOP" },
        });
      } catch {
        // Proceed with local unsubscribe even if server state is stateless
      }
    }

    const updatedWa = {
      ...waState,
      subscribed: false,
    };
    saveLocalWhatsAppState(updatedWa);
    setWaState(updatedWa);

    const updatedReminders = reminders.map((r) =>
      r.status === "pending" ? { ...r, status: "cancelled" as const } : r,
    );
    saveLocalReminders(updatedReminders);
    setReminders(updatedReminders);

    toast.success("Unsubscribed (STOP). All pending WhatsApp alerts cancelled.");
  }

  function removeReminder(id: string) {
    const next = reminders.filter((r) => r.id !== id);
    saveLocalReminders(next);
    setReminders(next);
    toast.info("Reminder removed.");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background py-10 px-4">
      <div className="container mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            to="/deadlines"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-3"
          >
            <ArrowLeft className="size-3.5" />
            Back to Deadlines & Exam Dates
          </Link>
          <h1 className="font-display text-3xl font-bold">
            Alert Preferences & WhatsApp Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your exam and scholarship deadline reminders or unsubscribe anytime.
          </p>
        </div>

        {/* WhatsApp Status Card */}
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="grid size-10 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                <MessageCircle className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold">
                    WhatsApp Deadline Alerts
                  </h2>
                  <Badge
                    className={
                      waState.verified && waState.subscribed
                        ? "bg-emerald-600 text-white"
                        : "bg-muted text-muted-foreground"
                    }
                  >
                    {waState.verified && waState.subscribed
                      ? "Active"
                      : waState.verified
                        ? "Unsubscribed (STOP)"
                        : "Not Configured"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {waState.phoneE164
                    ? `Registered number: ${maskIndianPhone(waState.phoneE164)}`
                    : "Verify your +91 mobile number to receive deadline reminders on WhatsApp."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setOptInOpen(true)}
                className="rounded-full bg-gradient-to-r from-[#FF8317] to-pink-600 text-white text-xs font-semibold"
              >
                {waState.verified && waState.subscribed
                  ? "Change Number"
                  : "Enable WhatsApp Alerts"}
              </Button>
              {waState.subscribed && (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => void handleStopUnsubscribe()}
                  className="rounded-full text-xs gap-1.5"
                >
                  <BellOff className="size-3.5" />
                  STOP / Unsubscribe
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong className="text-foreground">Minor-Safe Privacy Notice:</strong>{" "}
              We collect only your phone number and chosen reminder preferences. We never send promotional messages. Reply <strong>STOP</strong> at any time or click Unsubscribe above to immediately stop all alerts.
            </span>
          </div>
        </section>

        {/* Scheduled Reminders List */}
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-bold mb-4">
            Scheduled Reminders ({reminders.length})
          </h2>

          {reminders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center text-xs text-muted-foreground">
              <p>No deadline reminders scheduled yet.</p>
              <Button asChild size="sm" variant="outline" className="mt-3 rounded-full">
                <Link to="/deadlines">Browse Upcoming Deadlines</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-foreground flex items-center gap-2">
                      <span>{rem.itemTitle}</span>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {rem.status}
                      </Badge>
                    </div>
                    <div className="mt-0.5 text-muted-foreground flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {rem.offsetDays} day(s) before {rem.dueDate}
                      </span>
                      <span>•</span>
                      <span>
                        Scheduled: {new Date(rem.remindAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label={`Delete reminder for ${rem.itemTitle}`}
                    onClick={() => removeReminder(rem.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <WhatsAppOptInDialog open={optInOpen} onOpenChange={setOptInOpen} />
    </div>
  );
}
