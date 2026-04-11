"use client";

import { useState } from "react";
import { Loader2, MessageCircle, Send } from "lucide-react";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = WHATSAPP_NUMBER
  ? `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I'd love to know more about upcoming group trips.")}`
  : null;

const SUBJECT_OPTIONS = [
  "General enquiry",
  "Upcoming trip — want to book",
  "Custom / private group trip",
  "Cancellation or refund",
  "Partnership or collaboration",
  "Other",
];

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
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
          message: `[${subject || "General enquiry"}] ${message.trim()}`.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Check your connection and try again.");
    }
  }

  if (status === "success") {
    return (
      <div
        className="rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-8 text-center"
        aria-live="polite"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100">
          <Send className="size-6 text-emerald-700" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-emerald-900">We got your message!</h3>
        <p className="mt-2 text-sm leading-relaxed text-emerald-800/90">
          Our team will get back to you on WhatsApp or email within 2–6 hours on working days.
        </p>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500"
          >
            <MessageCircle className="size-4" />
            Chat on WhatsApp now
          </a>
        )}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setFullName("");
              setEmail("");
              setPhone("");
              setSubject("");
              setMessage("");
            }}
            className="text-sm font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-900"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Full name <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="field-base mt-1.5 min-h-[44px]"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="field-base mt-1.5 min-h-[44px]"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Phone (WhatsApp preferred) <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 …"
            className="field-base mt-1.5 min-h-[44px]"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Subject
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="field-base mt-1.5 min-h-[44px]"
          >
            <option value="">Select a topic…</option>
            {SUBJECT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          Message <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your travel plans, dates, group size, or any questions…"
          className="field-base mt-1.5 resize-y"
        />
      </div>

      {status === "error" && (
        <p
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
          aria-live="assertive"
        >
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
            Send message
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500">
        We typically respond within 2–6 hours on working days.
      </p>
    </form>
  );
}
