"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type TripReserveButtonProps = {
  tripSlug: string;
  tripTitle: string;
  tokenAmount: number;
  seatsLeft: number;
  variant?: "sidebar" | "compact";
  className?: string;
};

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("No window"));
      return;
    }
    if (window.Razorpay) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Razorpay load failed")));
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(s);
  });
}

export function TripReserveButton({
  tripSlug,
  tripTitle,
  tokenAmount,
  seatsLeft,
  variant = "sidebar",
  className,
}: TripReserveButtonProps) {
  const [phase, setPhase] = useState<"idle" | "opening" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const soldOut = seatsLeft <= 0;

  if (phase === "success") {
    return (
      <div
        className={cn(
          "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-900",
          className,
        )}
      >
        Token payment received. We will confirm your seat shortly.
      </div>
    );
  }

  async function handlePay() {
    setErrorMessage("");
    setPhase("opening");
    try {
      await loadRazorpayScript();

      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripSlug }),
      });
      const data = (await res.json()) as { error?: string; orderId?: string; keyId?: string; amount?: number; currency?: string; tripTitle?: string };

      if (!res.ok) {
        throw new Error(data.error ?? "Could not start payment.");
      }

      if (!data.orderId || !data.keyId) {
        throw new Error("Invalid response from server.");
      }

      const options: Record<string, unknown> = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency ?? "INR",
        name: "The Nomad Project",
        description: `Trip token — ${data.tripTitle ?? tripTitle}`,
        order_id: data.orderId,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          const v = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const vd = (await v.json()) as { error?: string; ok?: boolean };
          if (!v.ok) {
            setPhase("error");
            setErrorMessage(vd.error ?? "Could not verify payment.");
            return;
          }
          setPhase("success");
        },
        theme: { color: "#0f172a" },
        modal: {
          ondismiss: () => {
            setPhase("idle");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setPhase("idle");
    } catch (e) {
      setPhase("error");
      setErrorMessage(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  const isCompact = variant === "compact";

  return (
    <div className={cn("w-full", className)}>
      {phase === "error" && errorMessage && (
        <p className="mb-2 text-xs text-red-600" role="alert">
          {errorMessage}
        </p>
      )}
      <button
        type="button"
        onClick={handlePay}
        disabled={soldOut || phase === "opening"}
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-full font-semibold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
          isCompact ? "min-h-[44px] px-4 py-2 text-sm" : "py-3.5 text-sm",
          "bg-gradient-to-r from-slate-900 to-slate-800",
        )}
      >
        {phase === "opening" ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Opening…
          </>
        ) : soldOut ? (
          "Sold out"
        ) : (
          <>
            Reserve with token
            {isCompact && (
              <span className="text-white/80">· Rs. {tokenAmount.toLocaleString("en-IN")}</span>
            )}
          </>
        )}
      </button>
      {!isCompact && (
        <p className="mt-2 text-center text-xs text-slate-500">
          Secure checkout via Razorpay (cards, UPI, netbanking in live mode).
        </p>
      )}
    </div>
  );
}
