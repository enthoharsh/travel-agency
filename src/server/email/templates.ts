/** Simple HTML bodies for v1 (no React Email). */

export function enquiryAutoReplyHtml(params: { fullName: string; siteTitle?: string | null }): string {
  const title = params.siteTitle?.trim() || "Our team";
  const first = params.fullName.trim().split(/\s+/)[0] || "there";
  return `<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #111;">
  <p>Hi ${escapeHtml(first)},</p>
  <p>Thanks for your enquiry — we’ve received it and will get back to you shortly.</p>
  <p>If anything urgent comes up, reply to this email.</p>
  <p style="margin-top: 1.5em;">— ${escapeHtml(title)}</p>
</body>
</html>`;
}

export function paymentConfirmationHtml(params: {
  fullName?: string | null;
  tripTitle: string;
  amountLabel: string;
  siteTitle?: string | null;
}): string {
  const title = params.siteTitle?.trim() || "Our team";
  const greet = params.fullName?.trim() ? escapeHtml(params.fullName.trim().split(/\s+/)[0]) : "there";
  return `<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #111;">
  <p>Hi ${greet},</p>
  <p>Your payment was received — thank you.</p>
  <p><strong>${escapeHtml(params.tripTitle)}</strong><br />${escapeHtml(params.amountLabel)}</p>
  <p>We’ll follow up with booking details if needed.</p>
  <p style="margin-top: 1.5em;">— ${escapeHtml(title)}</p>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatMoneyPaise(amountPaise: number, currency: string): string {
  const major = amountPaise / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: major % 1 === 0 ? 0 : 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}
