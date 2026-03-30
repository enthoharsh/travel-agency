"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

type TripEnquiryFormProps = {
  tripSlug: string;
  tripTitle: string;
  className?: string;
};

export function TripEnquiryForm({ tripSlug, tripTitle, className }: TripEnquiryFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          tripSlug,
          message: message.trim() || `Enquiry about: ${tripTitle}`,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Check your connection and try again.");
    }
  }

  if (status === "success") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-6 text-center shadow-sm",
          className,
        )}
      >
        <p className="font-semibold text-emerald-900">Thanks — we received your enquiry.</p>
        <p className="mt-2 text-sm text-emerald-800/90">
          Our team will reach out on WhatsApp or phone shortly.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 text-sm font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-900"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5", className)}>
      <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900">
        Enquire about this trip
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Share your details — we will confirm availability and next steps.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="enquiry-name" className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Full name
          </label>
          <input
            id="enquiry-name"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 outline-none ring-amber-400/0 transition-shadow focus:border-amber-400/80 focus:bg-white focus:ring-2 focus:ring-amber-400/30"
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="enquiry-email" className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Email
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 outline-none transition-shadow focus:border-amber-400/80 focus:bg-white focus:ring-2 focus:ring-amber-400/30"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="enquiry-phone" className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Phone (WhatsApp preferred)
          </label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 outline-none transition-shadow focus:border-amber-400/80 focus:bg-white focus:ring-2 focus:ring-amber-400/30"
            placeholder="+91 …"
          />
        </div>
        <div>
          <label htmlFor="enquiry-message" className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Message <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="enquiry-message"
            name="message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 outline-none transition-shadow focus:border-amber-400/80 focus:bg-white focus:ring-2 focus:ring-amber-400/30"
            placeholder="Dates, group size, questions…"
          />
        </div>

        {status === "error" && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-800 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:from-slate-800 hover:to-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send className="size-4" />
              Submit enquiry
            </>
          )}
        </button>
      </form>
    </div>
  );
}
