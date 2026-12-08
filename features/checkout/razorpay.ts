import { api } from "@/lib/api-client";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export type RazorpayCheckoutOrder = {
  orderNumber: string;
  razorpayOrderId: string | null;
  razorpayKeyId: string | null;
  amountPaise: number;
};

export function loadRazorpayScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Razorpay requires a browser."));
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay checkout failed to load."));
    document.body.appendChild(script);
  });
}

export async function openRazorpayCheckout(
  order: RazorpayCheckoutOrder,
  options: { email?: string; onVerified: () => void; onError: (message: string) => void },
) {
  if (!order.razorpayOrderId || !order.razorpayKeyId) {
    options.onError("Online payment is not configured.");
    return;
  }
  await loadRazorpayScript();
  const checkout = new window.Razorpay!({
    key: order.razorpayKeyId,
    amount: order.amountPaise,
    currency: "INR",
    order_id: order.razorpayOrderId,
    name: "Glide Glance",
    description: order.orderNumber,
    prefill: { email: options.email },
    handler: async (response: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => {
      try {
        await api("/api/payments/verify", { method: "POST", body: JSON.stringify(response) });
        options.onVerified();
      } catch (error) {
        options.onError(error instanceof Error ? error.message : "Payment could not be verified.");
      }
    },
  });
  checkout.open();
}
