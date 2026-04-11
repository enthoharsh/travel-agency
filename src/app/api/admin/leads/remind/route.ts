import { NextResponse } from "next/server";
import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import { getDb } from "@/lib/mongodb";
import { isEmailSendingEnabled, isLikelyValidEmail, sendTransactionalEmail } from "@/server/email/send-transactional";
import { getSiteSettings } from "@/lib/sanity/site-settings";

/**
 * POST /api/admin/leads/remind
 *
 * Sends a re-engagement email to leads submitted more than 1 hour ago that
 * have not yet converted to a payment. Idempotent: sets `remindedAt` so a
 * lead is nudged at most once per run.
 *
 * Auth: Authorization Bearer <BOOKINGS_ADMIN_SECRET>
 *
 * Optional JSON body:
 *   { "windowHours": 24 }   — look back window in hours (default: 1)
 *   { "limitCount": 50 }    — max leads to process (default: 50)
 *   { "dryRun": true }      — log without sending
 *
 * Designed to be called by a cron job (e.g. every hour via Vercel Cron or
 * GitHub Actions). See docs/ops-cron.md for scheduler setup.
 */
export async function POST(request: Request) {
  const auth = verifyBookingsAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { windowHours?: number; limitCount?: number; dryRun?: boolean } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // empty body is fine
  }

  const windowHours = Math.min(Math.max(Number(body.windowHours ?? 1), 0.25), 72);
  const limitCount = Math.min(Math.max(Number(body.limitCount ?? 50), 1), 200);
  const dryRun = body.dryRun === true;

  const cutoff = new Date(Date.now() - windowHours * 60 * 60 * 1000);
  const now = new Date();
  const windowEnd = new Date(Date.now() - 0); // "now" is the upper bound

  const db = await getDb();

  // Find all confirmed payment trip slugs for filtering
  const paidSlugsPerEmail = await db
    .collection("payments")
    .aggregate<{ _id: string }>([
      { $match: { status: "captured" } },
      { $group: { _id: { $toLower: "$customer.email" } } },
    ])
    .toArray();
  const paidEmails = new Set(paidSlugsPerEmail.map((r) => r._id?.toLowerCase()).filter(Boolean));

  // Find leads in the window not yet reminded
  const leads = await db
    .collection("leads")
    .find({
      email: { $exists: true, $ne: "" },
      createdAt: { $gte: cutoff, $lte: windowEnd },
      remindedAt: { $exists: false },
    })
    .limit(limitCount)
    .toArray();

  const eligible = leads.filter(
    (l) => !paidEmails.has(String(l.email ?? "").toLowerCase()),
  );

  if (eligible.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, skipped: 0, dryRun });
  }

  let settings = null;
  try {
    settings = await getSiteSettings();
  } catch {
    // optional
  }

  const siteTitle = settings?.siteTitle?.trim() || "Exoamb Travels";
  const replyTo = settings?.supportEmail ?? null;
  const emailEnabled = isEmailSendingEnabled();

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const waLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I enquired earlier and have a question about your trips.")}`
    : null;

  let sent = 0;
  let skipped = 0;

  for (const lead of eligible) {
    const email = String(lead.email ?? "").toLowerCase().trim();
    if (!isLikelyValidEmail(email)) {
      skipped++;
      continue;
    }

    const firstName = String(lead.fullName ?? "").trim().split(/\s+/)[0] || "there";
    const waLine = waLink
      ? `<p style="margin-top:12px">Or <a href="${waLink}">chat with us on WhatsApp</a> — we reply fast.</p>`
      : "";
    const html = `<!DOCTYPE html>
<html>
<body style="font-family:system-ui,sans-serif;line-height:1.6;color:#111;max-width:520px;margin:auto;padding:20px">
  <p>Hi ${escapeHtml(firstName)},</p>
  <p>We noticed you enquired about one of our group trips recently — just checking in to see if you have any questions or need help picking the right departure.</p>
  <p>Our trips fill up fast and seats are limited, so if you are thinking about it, now is a good time to confirm your spot.</p>
  <p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://exoambtravels.in"}/trips" style="color:#d97706;font-weight:600">Browse upcoming departures →</a></p>
  ${waLine}
  <p style="margin-top:24px;color:#555">— ${escapeHtml(siteTitle)}</p>
</body>
</html>`;

    if (dryRun) {
      console.log("[leads:remind] dryRun — would send to", email);
      sent++;
      continue;
    }

    if (!emailEnabled) {
      skipped++;
      continue;
    }

    const result = await sendTransactionalEmail({
      to: email,
      subject: `Still thinking about your trip? Let's chat.`,
      html,
      replyTo,
    });

    if (result.ok) {
      await db.collection("leads").updateOne(
        { _id: lead._id },
        { $set: { remindedAt: now } },
      );
      sent++;
    } else {
      console.error("[leads:remind] send failed", { email, error: result.error });
      skipped++;
    }
  }

  console.log("[leads:remind] done", { sent, skipped, dryRun, windowHours, limitCount });
  return NextResponse.json({ ok: true, sent, skipped, dryRun, windowHours, eligibleCount: eligible.length });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
