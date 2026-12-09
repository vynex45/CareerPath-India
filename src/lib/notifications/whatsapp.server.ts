import { createServerFn } from "@tanstack/react-start";
import crypto from "node:crypto";
import { z } from "zod";
import { maskIndianPhone, normalizeIndianPhone } from "./phone";
import {
  buildReminderSchedules,
  computeNextRetryAt,
  type ReminderOffsetDays,
  type ScheduledReminderRecord,
} from "./reminders";

// Server-side in-memory store used seamlessly in local dev or when
// Supabase WhatsApp tables are not yet migrated.
type OtpEntry = {
  hash: string;
  expiresAtMs: number;
  attempts: number;
  preferredState: string | null;
  category: string;
  pwd: boolean;
};

type SubscriptionEntry = {
  phoneE164: string;
  verified: boolean;
  consentGiven: boolean;
  consentAt: string;
  preferredState: string | null;
  category: string;
  pwd: boolean;
  defaultOffsets: ReminderOffsetDays[];
  subscribed: boolean;
  unsubscribedAt: string | null;
};

const otpStore = new Map<string, OtpEntry>();
const subscriptionStore = new Map<string, SubscriptionEntry>();
const reminderStore = new Map<string, ScheduledReminderRecord>();

function hashOtp(phoneE164: string, otp: string): string {
  const salt = process.env.WHATSAPP_OTP_SECRET || "careerpath_local_otp_salt";
  return crypto
    .createHmac("sha256", salt)
    .update(`${phoneE164}:${otp}`)
    .digest("hex");
}

function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

const RequestOtpInput = z.object({
  phone: z.string().min(10),
  consentGiven: z.boolean(),
  preferredState: z.string().nullable().optional(),
  category: z.string().optional().default("general"),
  pwd: z.boolean().optional().default(false),
});

export const requestWhatsAppOtpServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => RequestOtpInput.parse(d))
  .handler(async ({ data }) => {
    if (!data.consentGiven) {
      throw new Error(
        "Explicit consent is required before sending an OTP or WhatsApp alerts.",
      );
    }

    const phoneE164 = normalizeIndianPhone(data.phone);
    if (!phoneE164) {
      throw new Error(
        "Enter a valid 10-digit Indian mobile number (+91 starting with 6–9).",
      );
    }

    const otp = generateSixDigitOtp();
    otpStore.set(phoneE164, {
      hash: hashOtp(phoneE164, otp),
      expiresAtMs: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      preferredState: data.preferredState ?? null,
      category: data.category,
      pwd: data.pwd,
    });

    const { getNotificationProvider } = await import("./provider.server");
    const provider = getNotificationProvider();
    const res = await provider.sendOTP(phoneE164, otp);
    if (!res.ok) {
      throw new Error(res.error || "Failed to dispatch WhatsApp OTP.");
    }

    return {
      sent: true,
      phoneE164,
      maskedPhone: maskIndianPhone(phoneE164),
      provider: res.provider,
      // Expose test code ONLY when running the local mock provider
      devMockOtp: res.provider === "mock" ? otp : undefined,
    };
  });

const VerifyOtpInput = z.object({
  phone: z.string().min(10),
  otp: z.string().length(6),
  preferredState: z.string().nullable().optional(),
  category: z.string().optional().default("general"),
  pwd: z.boolean().optional().default(false),
  defaultOffsets: z
    .array(z.union([z.literal(7), z.literal(3), z.literal(1)]))
    .optional()
    .default([7, 3, 1]),
});

export const verifyWhatsAppOtpServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => VerifyOtpInput.parse(d))
  .handler(async ({ data }) => {
    const phoneE164 = normalizeIndianPhone(data.phone);
    if (!phoneE164) {
      throw new Error("Invalid +91 mobile number.");
    }

    const challenge = otpStore.get(phoneE164);
    if (!challenge) {
      throw new Error("No active OTP found. Please request a new code.");
    }
    if (Date.now() > challenge.expiresAtMs) {
      otpStore.delete(phoneE164);
      throw new Error("OTP expired. Please request a new code.");
    }
    if (challenge.attempts >= 5) {
      otpStore.delete(phoneE164);
      throw new Error("Too many invalid attempts. Please request a new code.");
    }

    challenge.attempts += 1;
    if (hashOtp(phoneE164, data.otp.trim()) !== challenge.hash) {
      throw new Error("Incorrect verification code.");
    }

    otpStore.delete(phoneE164);
    const nowIso = new Date().toISOString();
    const sub: SubscriptionEntry = {
      phoneE164,
      verified: true,
      consentGiven: true,
      consentAt: nowIso,
      preferredState: data.preferredState ?? challenge.preferredState,
      category: data.category || challenge.category,
      pwd: data.pwd ?? challenge.pwd,
      defaultOffsets: data.defaultOffsets,
      subscribed: true,
      unsubscribedAt: null,
    };
    subscriptionStore.set(phoneE164, sub);

    return {
      verified: true,
      subscription: sub,
    };
  });

const ScheduleRemindersInput = z.object({
  phone: z.string().min(10),
  itemId: z.string().min(1),
  itemTitle: z.string().min(1),
  itemKind: z.string().min(1),
  dueDate: z.string().min(10),
  officialUrl: z.string().min(1),
  offsets: z
    .array(z.union([z.literal(7), z.literal(3), z.literal(1)]))
    .min(1),
});

export const scheduleDeadlineRemindersServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => ScheduleRemindersInput.parse(d))
  .handler(async ({ data }) => {
    const phoneE164 = normalizeIndianPhone(data.phone);
    if (!phoneE164) {
      throw new Error("Invalid +91 phone number.");
    }

    const sub = subscriptionStore.get(phoneE164);
    if (!sub || !sub.verified || !sub.subscribed) {
      throw new Error("Verify your WhatsApp number before scheduling alerts.");
    }

    const existingKeys = new Set(reminderStore.keys());
    const created = buildReminderSchedules(
      {
        id: data.itemId,
        title: data.itemTitle,
        kind: data.itemKind,
        dueDate: data.dueDate,
        officialUrl: data.officialUrl,
      },
      data.offsets,
      phoneE164,
      { phoneE164, existingKeys },
    );

    for (const rec of created) {
      reminderStore.set(rec.dedupeKey, rec);
    }

    return {
      scheduledCount: created.length,
      reminders: created,
    };
  });

const PhoneLookupInput = z.object({
  phone: z.string().min(10),
});

export const getWhatsAppSubscriptionServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => PhoneLookupInput.parse(d))
  .handler(async ({ data }) => {
    const phoneE164 = normalizeIndianPhone(data.phone);
    if (!phoneE164) return { subscription: null, reminders: [] };
    const subscription = subscriptionStore.get(phoneE164) ?? null;
    const reminders = [...reminderStore.values()].filter(
      (r) => r.phoneE164 === phoneE164,
    );
    return { subscription, reminders };
  });

const UnsubscribeInput = z.object({
  phone: z.string().min(10),
  keyword: z.string().optional(),
});

export const unsubscribeWhatsAppServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => UnsubscribeInput.parse(d))
  .handler(async ({ data }) => {
    const phoneE164 = normalizeIndianPhone(data.phone);
    if (!phoneE164) {
      throw new Error("Invalid +91 phone number.");
    }

    const sub = subscriptionStore.get(phoneE164);
    const nowIso = new Date().toISOString();
    if (sub) {
      sub.subscribed = false;
      sub.unsubscribedAt = nowIso;
      subscriptionStore.set(phoneE164, sub);
    }

    let cancelledCount = 0;
    for (const [key, rem] of reminderStore.entries()) {
      if (rem.phoneE164 === phoneE164 && rem.status === "pending") {
        rem.status = "cancelled";
        reminderStore.set(key, rem);
        cancelledCount += 1;
      }
    }

    return {
      unsubscribed: true,
      cancelledReminders: cancelledCount,
      keywordHandled: data.keyword || "STOP",
    };
  });

const RunJobInput = z.object({
  cronSecret: z.string().optional(),
  nowIso: z.string().optional(),
});

/**
 * Pure processor for scheduled cron/queue runs: finds due pending reminders,
 * skips unsubscribed recipients, enforces deduplication, and retries up to 3 times.
 */
export async function processDueReminders(
  records: Iterable<ScheduledReminderRecord>,
  options: {
    isSubscribed: (phoneE164: string) => boolean;
    send: (rem: ScheduledReminderRecord) => Promise<{ ok: boolean; error?: string }>;
    now?: Date;
  },
) {
  const now = options.now ?? new Date();
  const nowMs = now.getTime();
  const seenDedupe = new Set<string>();

  let processed = 0;
  let sent = 0;
  let retried = 0;
  let failed = 0;
  let skipped = 0;

  for (const rem of records) {
    if (rem.status !== "pending") continue;
    if (Date.parse(rem.remindAt) > nowMs) continue;

    if (seenDedupe.has(rem.dedupeKey)) {
      skipped += 1;
      continue;
    }
    seenDedupe.add(rem.dedupeKey);

    if (rem.phoneE164 && !options.isSubscribed(rem.phoneE164)) {
      rem.status = "cancelled";
      skipped += 1;
      continue;
    }

    processed += 1;
    const res = await options.send(rem);
    if (res.ok) {
      rem.status = "sent";
      rem.sentAt = now.toISOString();
      rem.lastError = null;
      sent += 1;
    } else {
      rem.attempts += 1;
      rem.lastError = res.error || "Delivery failed";
      if (rem.attempts >= 3) {
        rem.status = "failed";
        failed += 1;
      } else {
        rem.remindAt = computeNextRetryAt(rem.attempts, now);
        retried += 1;
      }
    }
  }

  return { processed, sent, retried, failed, skipped };
}

export const runDueRemindersJobServer = createServerFn({ method: "POST" })
  .validator((d: unknown) => RunJobInput.parse(d))
  .handler(async ({ data }) => {
    const expectedSecret = process.env.CRON_SECRET?.trim();
    if (expectedSecret && data.cronSecret !== expectedSecret) {
      throw new Error("Unauthorized cron invocation.");
    }

    const { getNotificationProvider } = await import("./provider.server");
    const provider = getNotificationProvider();
    const now = data.nowIso ? new Date(data.nowIso) : new Date();

    return processDueReminders(reminderStore.values(), {
      now,
      isSubscribed: (phone) => subscriptionStore.get(phone)?.subscribed === true,
      send: async (rem) =>
        provider.sendDeadlineReminder({
          phoneE164: rem.phoneE164 || "",
          itemTitle: rem.itemTitle,
          itemKind: rem.itemKind,
          dueDate: rem.dueDate,
          offsetDays: rem.offsetDays,
          officialUrl: rem.officialUrl,
        }),
    });
  });
