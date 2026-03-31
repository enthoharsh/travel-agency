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
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [personCount, setPersonCount] = useState(1);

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

  const normalizedPhone = phone.replace(/[^\d+]/g, "");
  const maxPersons = Math.max(1, Math.min(4, seatsLeft));
  const safePersonCount = Math.min(personCount, maxPersons);
  const totalToken = tokenAmount * safePersonCount;
  const hasValidIdentity =
    fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    /^\+?\d{8,15}$/.test(normalizedPhone);

  async function handlePay() {
    setErrorMessage("");
    setPhase("opening");
    try {
      await loadRazorpayScript();

      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripSlug,
          customer: {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            phone: normalizedPhone,
          },
          personCount: safePersonCount,
        }),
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
        prefill: {
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          contact: normalizedPhone,
        },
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
      <div className={cn("mb-3 grid gap-2", isCompact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2")}>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          autoComplete="name"
          className={cn(
            "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-0 transition",
            "focus:border-slate-500",
          )}
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          className={cn(
            "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-0 transition",
            "focus:border-slate-500",
          )}
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (with country code)"
          autoComplete="tel"
          className={cn(
            "rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-0 transition",
            isCompact ? "" : "sm:col-span-2",
            "focus:border-slate-500",
          )}
        />
        <label
          className={cn(
            "flex items-center justify-between rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700",
            isCompact ? "" : "sm:col-span-2",
          )}
        >
          <span>Persons</span>
          <select
            value={safePersonCount}
            onChange={(e) => setPersonCount(Number.parseInt(e.target.value, 10) || 1)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
            aria-label="Number of persons"
          >
            {Array.from({ length: maxPersons }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        type="button"
        onClick={handlePay}
        disabled={soldOut || phase === "opening" || !hasValidIdentity}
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
            Reserve {safePersonCount > 1 ? `${safePersonCount} seats` : "with token"}
            {isCompact && (
              <span className="text-white/80">· Rs. {totalToken.toLocaleString("en-IN")}</span>
            )}
          </>
        )}
      </button>
      {!isCompact && (
        <p className="mt-2 text-center text-xs text-slate-500">
          Token total: Rs. {totalToken.toLocaleString("en-IN")} ({safePersonCount} person
          {safePersonCount > 1 ? "s" : ""}). Max 4 persons per payment.
        </p>
      )}
    </div>
  );
}
