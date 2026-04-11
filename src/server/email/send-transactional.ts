import { Resend } from "resend";

export type SendEmailResult = { ok: true; id?: string } | { ok: false; error: string };

/**
 * True when Resend is configured and sending is not explicitly disabled.
 * `EMAIL_ENABLED=false` disables all outbound mail (e.g. staging).
 */
export function isEmailSendingEnabled(): boolean {
  if (process.env.EMAIL_ENABLED === "false") return false;
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  return Boolean(key && from);
}

/**
 * Sends a transactional HTML email. Does not throw; callers log on `{ ok: false }`.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string | null;
}): Promise<SendEmailResult> {
  if (!isEmailSendingEnabled()) {
    return { ok: false, error: "Email sending is disabled or not configured." };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const from = process.env.EMAIL_FROM!.trim();
  const to = params.to.trim();
  if (!to) {
    return { ok: false, error: "Missing recipient." };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      subject: params.subject,
      html: params.html,
      ...(params.replyTo?.trim() ? { replyTo: params.replyTo.trim() } : {}),
    });

    if (error) {
      console.error("[email] Resend error", error);
      return { ok: false, error: typeof error.message === "string" ? error.message : "Resend send failed." };
    }

    return { ok: true, id: data?.id };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[email] send failed", e);
    return { ok: false, error: message };
  }
}

export function isLikelyValidEmail(email: string): boolean {
  const s = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
