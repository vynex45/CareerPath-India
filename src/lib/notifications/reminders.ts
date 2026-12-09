export type ReminderOffsetDays = 7 | 3 | 1;
export const REMINDER_OFFSET_OPTIONS: ReminderOffsetDays[] = [7, 3, 1];

export type ReminderStatus = "pending" | "sent" | "failed" | "cancelled";

export interface ScheduledReminderRecord {
  id: string;
  itemId: string;
  itemTitle: string;
  itemKind: string;
  dueDate: string; // YYYY-MM-DD
  offsetDays: ReminderOffsetDays;
  remindAt: string; // ISO timestamp
  officialUrl: string;
  phoneE164?: string;
  status: ReminderStatus;
  attempts: number;
  lastError?: string | null;
  sentAt?: string | null;
  dedupeKey: string;
}

export interface LocalWhatsAppState {
  phoneE164: string | null;
  verified: boolean;
  consentGiven: boolean;
  subscribed: boolean;
  defaultOffsets: ReminderOffsetDays[];
}

const REMINDERS_STORAGE_KEY = "cp.deadline.reminders";
const WHATSAPP_PREF_KEY = "cp.whatsapp.prefs";

export function computeRemindAt(
  dueDateIso: string,
  offsetDays: ReminderOffsetDays,
): string {
  const [y, m, d] = dueDateIso.split("-").map(Number);
  // Schedule at 09:00 AM IST (03:30 UTC) on (dueDate - offsetDays)
  const dt = new Date(Date.UTC(y, m - 1, d - offsetDays, 3, 30, 0, 0));
  return dt.toISOString();
}

export function buildDedupeKey(
  recipientKey: string,
  itemId: string,
  dueDate: string,
  offsetDays: ReminderOffsetDays,
): string {
  return `${recipientKey}::${itemId}::${dueDate}::${offsetDays}d`;
}

export function computeNextRetryAt(
  attempts: number,
  now: Date = new Date(),
): string {
  // Exponential backoff: 15m, 60m, 240m
  const minutes = 15 * Math.pow(4, Math.max(0, attempts - 1));
  return new Date(now.getTime() + minutes * 60_000).toISOString();
}

export function buildReminderSchedules(
  item: {
    id: string;
    title: string;
    kind: string;
    dueDate: string;
    officialUrl: string;
  },
  offsets: ReminderOffsetDays[],
  recipientKey: string,
  options: { phoneE164?: string; now?: Date; existingKeys?: Set<string> } = {},
): ScheduledReminderRecord[] {
  const nowMs = (options.now ?? new Date()).getTime();
  const seen = new Set<string>(options.existingKeys ?? []);
  const results: ScheduledReminderRecord[] = [];

  for (const offsetDays of offsets) {
    const remindAt = computeRemindAt(item.dueDate, offsetDays);
    // Skip reminders whose trigger time is already more than 24h in the past
    if (Date.parse(remindAt) < nowMs - 24 * 60 * 60 * 1000) {
      continue;
    }
    const dedupeKey = buildDedupeKey(
      recipientKey,
      item.id,
      item.dueDate,
      offsetDays,
    );
    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);
    results.push({
      id: `rem_${item.id}_${offsetDays}d`,
      itemId: item.id,
      itemTitle: item.title,
      itemKind: item.kind,
      dueDate: item.dueDate,
      offsetDays,
      remindAt,
      officialUrl: item.officialUrl,
      phoneE164: options.phoneE164,
      status: "pending",
      attempts: 0,
      lastError: null,
      sentAt: null,
      dedupeKey,
    });
  }

  return results;
}

export function getLocalReminders(): ScheduledReminderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ScheduledReminderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalReminders(records: ScheduledReminderRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event("cp:reminders-updated"));
  } catch {
    // Ignore storage errors
  }
}

export function getLocalWhatsAppState(): LocalWhatsAppState {
  if (typeof window === "undefined") {
    return {
      phoneE164: null,
      verified: false,
      consentGiven: false,
      subscribed: false,
      defaultOffsets: [7, 3, 1],
    };
  }
  try {
    const raw = window.localStorage.getItem(WHATSAPP_PREF_KEY);
    if (!raw) {
      return {
        phoneE164: null,
        verified: false,
        consentGiven: false,
        subscribed: false,
        defaultOffsets: [7, 3, 1],
      };
    }
    return {
      phoneE164: null,
      verified: false,
      consentGiven: false,
      subscribed: false,
      defaultOffsets: [7, 3, 1],
      ...JSON.parse(raw),
    };
  } catch {
    return {
      phoneE164: null,
      verified: false,
      consentGiven: false,
      subscribed: false,
      defaultOffsets: [7, 3, 1],
    };
  }
}

export function saveLocalWhatsAppState(state: LocalWhatsAppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WHATSAPP_PREF_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("cp:whatsapp-updated"));
  } catch {
    // Ignore storage errors
  }
}
