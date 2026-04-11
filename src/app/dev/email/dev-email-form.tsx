"use client";

import { useFormState, useFormStatus } from "react-dom";
import { devSendTestEmail } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-dark w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? "Sending…" : "Send test email"}
    </button>
  );
}

export function DevEmailForm() {
  const [state, formAction] = useFormState(devSendTestEmail, null);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="dev-email-to" className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Send to
        </label>
        <input
          id="dev-email-to"
          name="to"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="field-base mt-1.5 w-full"
        />
      </div>
      <SubmitButton />
      {state && (
        <p
          role="status"
          className={
            state.ok
              ? "rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
              : "rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900"
          }
        >
          {state.ok ? (
            <>
              Sent. Resend id: <code className="text-xs">{state.id ?? "—"}</code>
            </>
          ) : (
            state.error
          )}
        </p>
      )}
    </form>
  );
}
