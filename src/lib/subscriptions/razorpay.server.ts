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
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
  planId: z.enum(["free", "starter", "plus", "pro"]),
  billingCycle: z.enum(["monthly", "yearly"]),
  userId: z.string(),
});

/**
 * Server function to create a Razorpay order.
 * If RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET are set, connects to Razorpay API.
 * Otherwise creates a simulated test order with instant verification support.
 */
export const createRazorpayOrder = createServerFn({ method: "POST" })
  .validator((d: unknown) => CreateOrderInput.parse(d))
  .handler(async ({ data }) => {
    const plan = getPlan(data.planId);
    if (data.planId === "free") {
      throw new Error("Free plan does not require a payment order.");
    }

    const amountInINR =
      data.billingCycle === "yearly"
        ? plan.yearlyTotalPrice
        : plan.monthlyPrice;
    const amountInPaise = amountInINR * 100;

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    // If Razorpay live keys are configured:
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

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error?.description || "Failed to create Razorpay order");
        }

        const order = await response.json();
        return {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId,
          isLive: true,
          planName: plan.name,
          amountInINR,
        };
      } catch (err: unknown) {
        console.error("Razorpay API order error, falling back to simulated order:", err);
      }
    }

    // Development / Demo simulated mode (when keys are pending configuration)
    const simulatedOrderId = `order_${Math.random().toString(36).slice(2, 12)}`;
    return {
      orderId: simulatedOrderId,
      amount: amountInPaise,
      currency: "INR",
      keyId: keyId || "rzp_test_simulated_demo",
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
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    // When Razorpay secret is set, verify HMAC SHA256
    if (keySecret) {
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
        .digest("hex");

      if (generatedSignature !== data.razorpaySignature) {
        throw new Error("Invalid payment signature verification failed. Potential tampering detected.");
      }
    } else {
      // In simulated demo mode, verify that order and payment IDs are present
      if (!data.razorpayOrderId || !data.razorpayPaymentId) {
        throw new Error("Missing payment verification parameters.");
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
      orderId: data.razorpayOrderId,
      timestamp: new Date().toISOString(),
    };
  });
