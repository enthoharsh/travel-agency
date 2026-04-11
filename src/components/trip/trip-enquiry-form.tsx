"use client";

import { useState } from "react";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { cn } from "@/lib/utils";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
function buildWaHref(tripTitle: string) {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi! I just submitted an enquiry for "${tripTitle}" and would love to chat.`)}`;
}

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
    const waHref = buildWaHref(tripTitle);
    return (
      <div
        className={cn(
          "rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-6 text-center shadow-sm",
          className,
        )}
        aria-live="polite"
      >
        <p className="font-semibold text-emerald-900">Thanks — we received your enquiry.</p>
        <p className="mt-2 text-sm text-emerald-800/90">
          Our team will reach out on WhatsApp or phone shortly. A confirmation may also arrive in your inbox.
        </p>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500"
          >
            <MessageCircle className="size-4" />
            Chat on WhatsApp
          </a>
        )}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="text-sm font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-900"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("card-base p-6 shadow-lg shadow-slate-900/5", className)}>
      <h2 className="display-heading text-xl font-semibold">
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
            className="field-base mt-1.5"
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
            className="field-base mt-1.5"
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
            className="field-base mt-1.5"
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
            className="field-base mt-1.5 resize-y"
            placeholder="Dates, group size, questions…"
          />
        </div>

        {status === "error" && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert" aria-live="assertive">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="btn-dark w-full gap-2 py-3.5 disabled:cursor-not-allowed disabled:opacity-70"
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
      <p className="mt-3 text-xs text-slate-500">
        We typically respond within 2-6 hours on working days.
      </p>
    </div>
  );
}
