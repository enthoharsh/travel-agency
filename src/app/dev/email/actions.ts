"use server";

import { isEmailSendingEnabled, sendTransactionalEmail } from "@/server/email/send-transactional";

export type DevEmailResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

/**
 * Local dev only: sends a test message without admin Bearer auth.
 * Disabled when NODE_ENV is not `development` (e.g. production builds).
 */
export async function devSendTestEmail(
  _prevState: DevEmailResult | null,
  formData: FormData,
): Promise<DevEmailResult> {
  if (process.env.NODE_ENV !== "development") {
    return { ok: false, error: "This action is only available in development (next dev)." };
  }

  const to = String(formData.get("to") ?? "").trim();
  if (!to) {
    return { ok: false, error: "Enter an email address." };
  }

  if (!isEmailSendingEnabled()) {
    return {
      ok: false,
      error:
        "Email not configured: set RESEND_API_KEY and EMAIL_FROM in apps/web/.env (see docs/email-resend.md).",
    };
  }

  const result = await sendTransactionalEmail({
    to,
    subject: "Test email (travel-agency dev)",
    html: "<p>If you see this, Resend is working from the dev page.</p>",
  });

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  return { ok: true, id: result.id };
}
