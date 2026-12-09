import { supabase } from "@/integrations/supabase/client";
import { isFreeCampaignActiveSync } from "@/lib/campaign/campaign";
import {
  BillingCycle,
  PaymentRecord,
  PlanTier,
  PricingPlan,
  UserSubscription,
} from "./types";
import { getPlan } from "./plans";

const STORAGE_KEY_PREFIX = "cp_subscription_";
const PAYMENTS_KEY_PREFIX = "cp_payments_";

function getStorageKey(userId?: string | null): string {
  return `${STORAGE_KEY_PREFIX}${userId || "guest"}`;
}

function getPaymentsKey(userId?: string | null): string {
  return `${PAYMENTS_KEY_PREFIX}${userId || "guest"}`;
}

function getDefaultSubscription(userId: string): UserSubscription {
  const now = new Date();
  const nextMonth = new Date(now);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  return {
    userId,
    planId: "free",
    billingCycle: "monthly",
    status: "active",
    startDate: now.toISOString(),
    renewalDate: nextMonth.toISOString(),
    cancelAtPeriodEnd: false,
    usage: {
      assessmentsUsed: 0,
      assessmentsLimit: 1,
      counselorMessagesUsed: 0,
      counselorMessagesLimit: 5,
      reportsDownloaded: 0,
      currentMonthStart: now.toISOString(),
    },
  };
}

export function getSubscription(userId?: string | null): UserSubscription {
  const id = userId || "guest";
  if (typeof window === "undefined") {
    return getDefaultSubscription(id);
  }

  try {
    const raw = localStorage.getItem(getStorageKey(id));
    if (raw) {
      const sub: UserSubscription = JSON.parse(raw);
      // Check if current month cycle needs reset
      const cycleStart = new Date(sub.usage.currentMonthStart);
      const now = new Date();
      if (now.getTime() - cycleStart.getTime() > 30 * 24 * 60 * 60 * 1000) {
        sub.usage.assessmentsUsed = 0;
        sub.usage.counselorMessagesUsed = 0;
        sub.usage.reportsDownloaded = 0;
        sub.usage.currentMonthStart = now.toISOString();
        localStorage.setItem(getStorageKey(id), JSON.stringify(sub));
      }
      return sub;
    }
  } catch (e) {
    console.error("Error reading subscription from storage", e);
  }

  const defaultSub = getDefaultSubscription(id);
  try {
    localStorage.setItem(getStorageKey(id), JSON.stringify(defaultSub));
  } catch (_) {}
  return defaultSub;
}

export function saveSubscription(sub: UserSubscription): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getStorageKey(sub.userId), JSON.stringify(sub));
  } catch (e) {
    console.error("Failed to save subscription to localStorage", e);
  }
}

export function upgradeSubscription(
  userId: string,
  newPlanId: PlanTier,
  billingCycle: BillingCycle = "monthly",
  paymentDetails?: {
    orderId?: string;
    paymentId?: string;
    amount?: number;
    paymentMethod?: string;
  }
): { subscription: UserSubscription; payment: PaymentRecord } {
  const now = new Date();
  const renewalDate = new Date(now);
  if (billingCycle === "yearly") {
    renewalDate.setFullYear(renewalDate.getFullYear() + 1);
  } else {
    renewalDate.setMonth(renewalDate.getMonth() + 1);
  }

  const plan = getPlan(newPlanId);
  const amount =
    paymentDetails?.amount ??
    (billingCycle === "yearly" ? plan.yearlyTotalPrice : plan.monthlyPrice);

  const updatedSubscription: UserSubscription = {
    userId,
    planId: newPlanId,
    billingCycle,
    status: "active",
    startDate: now.toISOString(),
    renewalDate: renewalDate.toISOString(),
    cancelAtPeriodEnd: false,
    usage: {
      assessmentsUsed: 0,
      assessmentsLimit: plan.limits.assessmentsPerMonth,
      counselorMessagesUsed: 0,
      counselorMessagesLimit: plan.limits.counselorMessagesPerMonth,
      reportsDownloaded: 0,
      currentMonthStart: now.toISOString(),
    },
  };

  saveSubscription(updatedSubscription);

  // Generate payment record
  const invoiceNumber = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;
  const taxAmount = Math.round((amount * 0.18) / 1.18); // 18% inclusive GST

  const paymentRecord: PaymentRecord = {
    id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId,
    invoiceNumber,
    planId: newPlanId,
    planName: plan.name,
    billingCycle,
    amount,
    taxAmount,
    currency: "INR",
    status: "paid",
    createdAt: now.toISOString(),
    paymentMethod: paymentDetails?.paymentMethod || "UPI / Razorpay",
    razorpayOrderId: paymentDetails?.orderId || `order_${Date.now()}`,
    razorpayPaymentId: paymentDetails?.paymentId || `pay_${Date.now()}`,
  };

  savePaymentRecord(paymentRecord);

  return { subscription: updatedSubscription, payment: paymentRecord };
}

export function cancelSubscription(userId: string): UserSubscription {
  const sub = getSubscription(userId);
  sub.cancelAtPeriodEnd = true;
  saveSubscription(sub);
  return sub;
}

export function reactivateSubscription(userId: string): UserSubscription {
  const sub = getSubscription(userId);
  sub.cancelAtPeriodEnd = false;
  saveSubscription(sub);
  return sub;
}

export function getPaymentHistory(userId?: string | null): PaymentRecord[] {
  const id = userId || "guest";
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(getPaymentsKey(id));
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error("Failed to read payment history", e);
  }

  return [];
}

export function savePaymentRecord(payment: PaymentRecord): void {
  if (typeof window === "undefined") return;
  const history = getPaymentHistory(payment.userId);
  history.unshift(payment);
  try {
    localStorage.setItem(getPaymentsKey(payment.userId), JSON.stringify(history));
  } catch (e) {
    console.error("Failed to save payment history", e);
  }
}

export function recordUsage(
  userId: string,
  kind: "assessment" | "counselor" | "report",
  freeAccessActive: boolean = isFreeCampaignActiveSync(),
): { allowed: boolean; remaining: number } {
  // Bypass paid usage limits during the 3-Month Free Access Campaign
  // without mutating or deleting the user's stored subscription quotas.
  if (freeAccessActive) {
    return { allowed: true, remaining: 9999 };
  }

  const sub = getSubscription(userId);
  const plan = getPlan(sub.planId);

  if (kind === "assessment") {
    if (sub.usage.assessmentsUsed >= plan.limits.assessmentsPerMonth) {
      return { allowed: false, remaining: 0 };
    }
    sub.usage.assessmentsUsed += 1;
    saveSubscription(sub);
    return {
      allowed: true,
      remaining: plan.limits.assessmentsPerMonth - sub.usage.assessmentsUsed,
    };
  }

  if (kind === "counselor") {
    if (sub.usage.counselorMessagesUsed >= plan.limits.counselorMessagesPerMonth) {
      return { allowed: false, remaining: 0 };
    }
    sub.usage.counselorMessagesUsed += 1;
    saveSubscription(sub);
    return {
      allowed: true,
      remaining: plan.limits.counselorMessagesPerMonth - sub.usage.counselorMessagesUsed,
    };
  }

  if (kind === "report") {
    if (!plan.limits.downloadableReports) {
      return { allowed: false, remaining: 0 };
    }
    sub.usage.reportsDownloaded += 1;
    saveSubscription(sub);
    return { allowed: true, remaining: 999 };
  }

  return { allowed: true, remaining: 1 };
}

export function canAccessFeature(
  userId: string,
  feature: keyof PricingPlan["limits"],
  freeAccessActive: boolean = isFreeCampaignActiveSync(),
): boolean {
  if (freeAccessActive) {
    return true;
  }
  const sub = getSubscription(userId);
  const plan = getPlan(sub.planId);
  const val = plan.limits[feature];
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val > 0;
  return false;
}
