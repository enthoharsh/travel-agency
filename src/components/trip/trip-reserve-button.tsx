"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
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
  const isCompact = variant === "compact";
  const [phase, setPhase] = useState<"idle" | "opening" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [personCount, setPersonCount] = useState(1);

  const soldOut = seatsLeft <= 0;

  const normalizedPhone = phone.replace(/[^\d+]/g, "");
  const maxPersons = Math.max(1, Math.min(4, seatsLeft));
  const safePersonCount = Math.min(personCount, maxPersons);
  const totalToken = tokenAmount * safePersonCount;
  const hasValidIdentity =
    fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    /^\+?\d{8,15}$/.test(normalizedPhone);
  const showIdentityHint = !soldOut && !hasValidIdentity && phase !== "opening";

  useEffect(() => {
    if (!isCompact) return;
    if (!isSheetOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isCompact, isSheetOpen]);

  if (phase === "success" && !isCompact) {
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
          setIsSheetOpen(false);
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

  if (isCompact) {
    return (
      <div className={cn("w-full", className)}>
        <button
          type="button"
          onClick={() => setIsSheetOpen(true)}
          disabled={soldOut}
          className={cn(
            "btn-dark w-full min-h-[44px] px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60",
            phase === "success" ? "from-emerald-700 to-emerald-600 hover:from-emerald-700 hover:to-emerald-600" : "",
          )}
        >
          {soldOut ? "Sold out" : phase === "success" ? "Seat reserved" : "Reserve"}
        </button>

        {isSheetOpen && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 bg-slate-950/50"
              aria-label="Close booking form"
              onClick={() => setIsSheetOpen(false)}
            />
            <div className="fixed inset-x-0 bottom-0 z-50 max-h-[86vh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 shadow-2xl">
              <div className="mx-auto w-full max-w-md">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Secure token booking</p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">{tripTitle}</h3>
                    <p className="mt-1 text-xs text-slate-600">Fill details and continue to Razorpay checkout.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSheetOpen(false)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-600"
                    aria-label="Close booking sheet"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                {phase === "error" && errorMessage && (
                  <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert" aria-live="assertive">
                    {errorMessage}
                  </p>
                )}

                <div className="mb-3 grid grid-cols-1 gap-2.5">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    autoComplete="name"
                    className="field-base min-h-[44px] rounded-lg px-3 py-2"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    autoComplete="email"
                    className="field-base min-h-[44px] rounded-lg px-3 py-2"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (with country code)"
                    autoComplete="tel"
                    className="field-base min-h-[44px] rounded-lg px-3 py-2"
                  />
                  <label className="flex min-h-[44px] items-center justify-between rounded-lg border border-slate-200 bg-slate-50/90 px-3 py-2 text-sm text-slate-700">
                    <span>Persons</span>
                    <select
                      value={safePersonCount}
                      onChange={(e) => setPersonCount(Number.parseInt(e.target.value, 10) || 1)}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none focus:border-amber-400/80"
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
                  className="btn-dark w-full min-h-[46px] gap-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {phase === "opening" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Opening…
                    </>
                  ) : (
                    <>Pay token Rs. {totalToken.toLocaleString("en-IN")}</>
                  )}
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">
                  Max 4 persons per payment. Razorpay secure checkout.
                </p>
                {showIdentityHint && (
                  <p className="mt-1 text-center text-xs text-slate-500" aria-live="polite">
                    Enter valid name, email, and phone to continue.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {phase === "error" && errorMessage && (
        <p className="mb-2 text-xs text-red-600" role="alert" aria-live="assertive">
          {errorMessage}
        </p>
      )}
      <div className={cn("mb-3 grid gap-2.5", isCompact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2")}>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          autoComplete="name"
          className={cn(
            "field-base min-h-[44px] rounded-lg px-3 py-2",
          )}
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          autoComplete="email"
          className={cn(
            "field-base min-h-[44px] rounded-lg px-3 py-2",
          )}
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (with country code)"
          autoComplete="tel"
          className={cn(
            "field-base min-h-[44px] rounded-lg px-3 py-2",
            isCompact ? "" : "sm:col-span-2",
          )}
        />
        <label
          className={cn(
            "flex min-h-[44px] items-center justify-between rounded-lg border border-slate-200 bg-slate-50/90 px-3 py-2 text-sm text-slate-700",
            isCompact ? "" : "sm:col-span-2",
          )}
        >
          <span>Persons</span>
          <select
            value={safePersonCount}
            onChange={(e) => setPersonCount(Number.parseInt(e.target.value, 10) || 1)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm outline-none focus:border-amber-400/80"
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
          "btn-dark w-full gap-2 font-semibold disabled:cursor-not-allowed disabled:opacity-60",
          isCompact ? "min-h-[44px] px-4 py-2 text-sm" : "py-3.5 text-sm",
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
      {showIdentityHint && (
        <p className="mt-2 text-center text-xs text-slate-500" aria-live="polite">
          Enter valid name, email, and phone to continue.
        </p>
      )}
    </div>
  );
}
