import { notFound } from "next/navigation";
import { DevEmailForm } from "./dev-email-form";

export const metadata = {
  title: "Email test (dev)",
  robots: { index: false, follow: false },
};

export default function DevEmailPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900">Resend — local test</h1>
      <p className="mt-2 text-sm text-slate-600">
        Only available when running <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">next dev</code>.
        Sends a single test message to verify <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">RESEND_API_KEY</code>{" "}
        and <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">EMAIL_FROM</code>.
      </p>
      <p className="mt-4 text-sm text-slate-600">
        For real flows: submit an enquiry on a trip page (auto-reply) or complete a Razorpay test payment (confirmation)
        with a customer email on the order.
      </p>
      <div className="mt-8">
        <DevEmailForm />
      </div>
    </div>
  );
}
