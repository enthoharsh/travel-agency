"use client";

import { useEffect, useState } from "react";
import { Loader2, X, User } from "lucide-react";
import { cn } from "@/lib/utils";

type TravelerForm = {
  name: string;
  age: string;
  gender: string;
  notes: string;
};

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

function emptyTraveler(): TravelerForm {
  return { name: "", age: "", gender: "", notes: "" };
}

function isTravelerValid(t: TravelerForm): boolean {
  const age = Number(t.age);
  return (
    t.name.trim().length >= 2 &&
    Number.isInteger(age) &&
    age >= 1 &&
    age <= 100 &&
    ["male", "female", "other"].includes(t.gender)
  );
}

type TravelerFieldsProps = {
  index: number;
  traveler: TravelerForm;
  onChange: (index: number, field: keyof TravelerForm, value: string) => void;
};

function TravelerFields({ index, traveler, onChange }: TravelerFieldsProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">
        <User className="size-3" />
        Person {index + 1}
      </p>
      <div className="grid grid-cols-1 gap-2">
        <input
          type="text"
          value={traveler.name}
          onChange={(e) => onChange(index, "name", e.target.value)}
          placeholder="Full name"
          autoComplete="off"
          className="field-base min-h-[40px] rounded-lg px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={traveler.age}
            onChange={(e) => onChange(index, "age", e.target.value)}
            placeholder="Age"
            min={1}
            max={100}
            autoComplete="off"
            className="field-base min-h-[40px] rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={traveler.gender}
            onChange={(e) => onChange(index, "gender", e.target.value)}
            className="field-base min-h-[40px] rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-400/80"
            aria-label={`Gender for person ${index + 1}`}
          >
            <option value="">Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <input
          type="text"
          value={traveler.notes}
          onChange={(e) => onChange(index, "notes", e.target.value)}
          placeholder="Dietary needs / special requests (optional)"
          autoComplete="off"
          className="field-base min-h-[40px] rounded-lg px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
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
  const [travelers, setTravelers] = useState<TravelerForm[]>([emptyTraveler()]);

  const soldOut = seatsLeft <= 0;
  const normalizedPhone = phone.replace(/[^\d+]/g, "");
  const maxPersons = Math.max(1, Math.min(4, seatsLeft));
  const safePersonCount = Math.min(personCount, maxPersons);
  const totalToken = tokenAmount * safePersonCount;

  const hasValidContact =
    fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    /^\+?\d{8,15}$/.test(normalizedPhone);

  const hasValidTravelers = travelers.slice(0, safePersonCount).every(isTravelerValid);
  const hasValidForm = hasValidContact && hasValidTravelers;

  // Sync traveler list length when personCount changes
  useEffect(() => {
    setTravelers((prev) => {
      if (prev.length === safePersonCount) return prev;
      if (prev.length > safePersonCount) return prev.slice(0, safePersonCount);
      return [...prev, ...Array.from({ length: safePersonCount - prev.length }, emptyTraveler)];
    });
  }, [safePersonCount]);

  // Pre-fill person 1's name from the contact name (only when field is empty)
  useEffect(() => {
    setTravelers((prev) => {
      if (prev.length === 0) return prev;
      if (prev[0].name !== "") return prev;
      const updated = [...prev];
      updated[0] = { ...updated[0], name: fullName.trim() };
      return updated;
    });
  }, [fullName]);

  useEffect(() => {
    if (!isCompact) return;
    if (!isSheetOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isCompact, isSheetOpen]);

  function updateTraveler(index: number, field: keyof TravelerForm, value: string) {
    setTravelers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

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
          travelers: travelers.slice(0, safePersonCount).map((t) => ({
            name: t.name.trim(),
            age: Number(t.age),
            gender: t.gender,
            notes: t.notes.trim() || undefined,
          })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        orderId?: string;
        keyId?: string;
        amount?: number;
        currency?: string;
        tripTitle?: string;
      };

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
        name: "Exoamb Travels",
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

  // ── Shared form body ─────────────────────────────────────────────────────────

  const contactFields = (
    <div className="grid grid-cols-1 gap-2.5">
      <input
        type="text"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Your full name"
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
        <span>Number of persons</span>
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
  );

  const travelerSection = (
    <div className="mt-4">
      <p className="mb-2 text-xs font-semibold text-slate-700 uppercase tracking-wide">
        Traveler details
      </p>
      <div className="flex flex-col gap-2">
        {travelers.slice(0, safePersonCount).map((t, i) => (
          <TravelerFields key={i} index={i} traveler={t} onChange={updateTraveler} />
        ))}
      </div>
    </div>
  );

  const payButton = (
    <button
      type="button"
      onClick={handlePay}
      disabled={soldOut || phase === "opening" || !hasValidForm}
      className={cn(
        "btn-dark w-full gap-2 disabled:cursor-not-allowed disabled:opacity-60",
        isCompact ? "min-h-[46px] text-sm" : "py-3.5 text-sm font-semibold",
      )}
    >
      {phase === "opening" ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Opening…
        </>
      ) : (
        <>Pay token — Rs. {totalToken.toLocaleString("en-IN")}</>
      )}
    </button>
  );

  // ── Compact / mobile bottom-sheet variant ────────────────────────────────────

  if (isCompact) {
    return (
      <div className={cn("w-full", className)}>
        <button
          type="button"
          onClick={() => setIsSheetOpen(true)}
          disabled={soldOut}
          className={cn(
            "btn-dark w-full min-h-[44px] px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60",
            phase === "success"
              ? "from-emerald-700 to-emerald-600 hover:from-emerald-700 hover:to-emerald-600"
              : "",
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
            <div className="fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 shadow-2xl">
              <div className="mx-auto w-full max-w-md pb-4">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Secure token booking
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">{tripTitle}</h3>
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
                  <p
                    className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"
                    role="alert"
                    aria-live="assertive"
                  >
                    {errorMessage}
                  </p>
                )}

                <p className="mb-3 text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Booking contact
                </p>
                {contactFields}
                {travelerSection}

                <div className="mt-4">
                  {payButton}
                  <p className="mt-2 text-center text-xs text-slate-500">
                    Max 4 persons per trip. Razorpay secure checkout.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Sidebar variant ──────────────────────────────────────────────────────────

  return (
    <div className={cn("w-full", className)}>
      {phase === "error" && errorMessage && (
        <p className="mb-2 text-xs text-red-600" role="alert" aria-live="assertive">
          {errorMessage}
        </p>
      )}

      <p className="mb-2 text-xs font-semibold text-slate-700 uppercase tracking-wide">
        Booking contact
      </p>
      {contactFields}
      {travelerSection}

      <div className="mt-4">
        {payButton}
        <p className="mt-2 text-center text-xs text-slate-500">
          Token total: Rs. {totalToken.toLocaleString("en-IN")} ({safePersonCount} person
          {safePersonCount > 1 ? "s" : ""}). Max 4 persons per trip.
        </p>
      </div>
    </div>
  );
}
