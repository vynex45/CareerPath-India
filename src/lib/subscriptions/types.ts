export type PlanTier = "free" | "starter" | "plus" | "pro";
export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "canceled" | "past_due" | "trialing";

export interface PlanFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

export interface PricingPlan {
  id: PlanTier;
  name: string;
  tagline: string;
  badge?: string;
  popular?: boolean;
  monthlyPrice: number; // in INR
  yearlyMonthlyEquivalent: number; // monthly equivalent when billed annually
  yearlyTotalPrice: number; // total annual price in INR
  savingsPercentage: number;
  features: PlanFeature[];
  limits: {
    assessmentsPerMonth: number;
    counselorMessagesPerMonth: number;
    downloadableReports: boolean;
    prioritySupport: boolean;
    comparisonTool: boolean;
    personalizedRoadmap: boolean;
    collegeRecommendation: boolean;
    examAlerts: boolean;
  };
  ctaText: string;
  ctaVariant: "default" | "outline" | "secondary";
}

export interface UserSubscription {
  userId: string;
  planId: PlanTier;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  startDate: string;
  renewalDate: string;
  cancelAtPeriodEnd: boolean;
  usage: {
    assessmentsUsed: number;
    assessmentsLimit: number;
    counselorMessagesUsed: number;
    counselorMessagesLimit: number;
    reportsDownloaded: number;
    currentMonthStart: string;
  };
}

export interface PaymentRecord {
  id: string;
  userId: string;
  invoiceNumber: string;
  planId: PlanTier;
  planName: string;
  billingCycle: BillingCycle;
  amount: number; // INR
  taxAmount: number; // 18% GST component
  currency: string;
  status: "paid" | "failed" | "refunded";
  createdAt: string;
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}
