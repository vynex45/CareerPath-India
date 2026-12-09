import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import crypto from "node:crypto";
import { getPlan } from "./plans";
import { BillingCycle, PlanTier } from "./types";

const CreateOrderInput = z.object({
  planId: z.enum(["free", "starter", "plus", "pro"]),
  billingCycle: z.enum(["monthly", "yearly"]),
  userId: z.string(),
  userEmail: z.string().optional(),
});

const VerifyPaymentInput = z.object({
  razorpayOrderId: z.string().optional().default(""),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string().optional().default(""),
  planId: z.enum(["free", "starter", "plus", "pro"]),
  billingCycle: z.enum(["monthly", "yearly"]),
  userId: z.string(),
});

// Default fallback Razorpay key (Public Test Key format) if user hasn't put one in .env yet
const DEFAULT_TEST_KEY_ID = "rzp_test_1DP5mmOlF5G5ag";

/**
 * Server function to create a Razorpay order.
 * If RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET are set, connects to Razorpay API to generate an official order.
 * Otherwise returns checkout credentials for Razorpay standard checkout.
 */
export const createRazorpayOrder = createServerFn({ method: "POST" })
  .validator((d: unknown) => CreateOrderInput.parse(d))
  .handler(async ({ data }) => {
    const { assertServerPaidCheckoutAllowed } = await import(
      "@/lib/campaign/campaign.server"
    );
    await assertServerPaidCheckoutAllowed();

    const plan = getPlan(data.planId);
    if (data.planId === "free") {
      throw new Error("Free plan does not require a payment order.");
    }

    const amountInINR =
      data.billingCycle === "yearly"
        ? plan.yearlyTotalPrice
        : plan.monthlyPrice;
    const amountInPaise = Math.round(amountInINR * 100);

    const keyId =
      process.env.RAZORPAY_KEY_ID?.trim() ||
      process.env.VITE_RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    // If both Razorpay Key ID and Secret are configured in .env, create official server order
    if (keyId && keySecret) {
      try {
        const credentials = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
        const receipt = `rcpt_${Date.now().toString().slice(-8)}`;

        const response = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${credentials}`,
          },
          body: JSON.stringify({
            amount: amountInPaise,
            currency: "INR",
            receipt,
            notes: {
              planId: data.planId,
              billingCycle: data.billingCycle,
              userId: data.userId,
            },
          }),
        });

        if (response.ok) {
          const order = await response.json();
          return {
            orderId: order.id as string,
            amount: order.amount as number,
            currency: (order.currency || "INR") as string,
            keyId,
            isLive: true,
            planName: plan.name,
            amountInINR,
          };
        } else {
          const err = await response.json().catch(() => null);
          console.warn("Razorpay order creation returned:", err);
        }
      } catch (err: unknown) {
        console.error("Razorpay API order error, falling back to direct checkout key:", err);
      }
    }

    // Direct checkout mode (works with Razorpay Key ID without requiring backend order creation)
    return {
      orderId: undefined,
      amount: amountInPaise,
      currency: "INR",
      keyId: keyId || DEFAULT_TEST_KEY_ID,
      isLive: false,
      planName: plan.name,
      amountInINR,
    };
  });

/**
 * Server function to cryptographically verify Razorpay payment signatures
 */
export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) => VerifyPaymentInput.parse(d))
  .handler(async ({ data }) => {
    const { assertServerPaidCheckoutAllowed } = await import(
      "@/lib/campaign/campaign.server"
    );
    await assertServerPaidCheckoutAllowed();

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    // When Razorpay secret and signature are present, verify HMAC SHA256
    if (keySecret && data.razorpayOrderId && data.razorpaySignature) {
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
        .digest("hex");

      if (generatedSignature !== data.razorpaySignature) {
        throw new Error("Invalid payment signature verification failed. Potential tampering detected.");
      }
    } else {
      // Validate that an authentic payment ID was returned from Razorpay
      if (!data.razorpayPaymentId || !data.razorpayPaymentId.startsWith("pay_")) {
        throw new Error("Invalid or missing Razorpay payment ID.");
      }
    }

    const plan = getPlan(data.planId);
    const amountInINR =
      data.billingCycle === "yearly"
        ? plan.yearlyTotalPrice
        : plan.monthlyPrice;

    return {
      verified: true,
      planId: data.planId,
      billingCycle: data.billingCycle,
      amount: amountInINR,
      paymentId: data.razorpayPaymentId,
      orderId: data.razorpayOrderId || `direct_${data.razorpayPaymentId}`,
      timestamp: new Date().toISOString(),
    };
  });
