export interface RazorpayPaymentSuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface RazorpayCheckoutOptions {
  keyId: string;
  orderId?: string;
  amountInPaise: number;
  currency?: string;
  planName: string;
  billingCycle: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  onSuccess: (response: RazorpayPaymentSuccessResponse) => void | Promise<void>;
  onError?: (error: unknown) => void;
  onDismiss?: () => void;
}

/**
 * Dynamically loads the official Razorpay Checkout SDK (checkout.js)
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }

    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }

    // Check if script is already injected
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.crossOrigin = "anonymous";

    script.onload = () => {
      resolve(true);
    };

    script.onerror = () => {
      console.error("Failed to load official Razorpay checkout script from checkout.razorpay.com.");
      resolve(false);
    };

    document.body.appendChild(script);
  });
}

/**
 * Opens the official Razorpay Checkout modal
 */
export async function openRazorpayModal(options: RazorpayCheckoutOptions): Promise<void> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !(window as any).Razorpay) {
    throw new Error(
      "Unable to load official Razorpay payment window. Please check your internet connection or ad blocker."
    );
  }

  const razorpayOptions: Record<string, unknown> = {
    key: options.keyId,
    amount: options.amountInPaise,
    currency: options.currency || "INR",
    name: "CareerPath India",
    description: `CareerPath ${options.planName} Plan (${options.billingCycle})`,
    image: "https://careerpathindia.in/favicon.ico",
    handler: function (response: RazorpayPaymentSuccessResponse) {
      options.onSuccess(response);
    },
    prefill: {
      name: options.userName || "",
      email: options.userEmail || "",
      contact: options.userPhone || "",
    },
    notes: {
      platform: "CareerPath India",
      plan: options.planName,
      billingCycle: options.billingCycle,
    },
    theme: {
      color: "#FF8317", // CareerPath India vibrant orange
      backdrop_color: "rgba(32, 32, 51, 0.65)",
    },
    modal: {
      backdropclose: false,
      escape: true,
      handleback: true,
      confirm_close: true,
      ondismiss: function () {
        if (options.onDismiss) {
          options.onDismiss();
        }
      },
    },
  };

  // Only pass order_id if it's an official order from Razorpay server
  if (options.orderId && !options.orderId.startsWith("simulated_") && !options.orderId.startsWith("order_simulated")) {
    razorpayOptions.order_id = options.orderId;
  }

  const rzp = new (window as any).Razorpay(razorpayOptions);

  rzp.on("payment.failed", function (response: any) {
    console.error("Razorpay payment failed:", response.error);
    if (options.onError) {
      options.onError(response.error);
    }
  });

  rzp.open();
}
