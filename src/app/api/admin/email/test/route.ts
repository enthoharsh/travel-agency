import { NextResponse } from "next/server";
import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import { isEmailSendingEnabled, sendTransactionalEmail } from "@/server/email/send-transactional";

/**
 * GET — usage only (browser-safe). Sending requires POST with auth.
 */
export async function GET() {
  return NextResponse.json({
    message: "Use POST with Authorization: Bearer <BOOKINGS_ADMIN_SECRET> and JSON body {\"to\":\"you@example.com\"}.",
    method: "POST",
    auth: "Authorization: Bearer <BOOKINGS_ADMIN_SECRET> or x-bookings-admin-secret",
    body: { to: "recipient@example.com (optional if EMAIL_TEST_TO is set)" },
    localDevUi: "http://localhost:3000/dev/email (next dev only)",
  });
}

/**
 * POST /api/admin/email/test
 * Auth: Authorization Bearer <BOOKINGS_ADMIN_SECRET> (or cookie / x-bookings-admin-secret).
 * Body (optional): `{ "to": "you@example.com" }` — defaults to EMAIL_TEST_TO when set.
 */
export async function POST(request: Request) {
  const auth = verifyBookingsAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { to?: string } = {};
  try {
    body = (await request.json()) as { to?: string };
  } catch {
    // empty body
  }

  const to = (body.to ?? process.env.EMAIL_TEST_TO ?? "").trim();
  if (!to) {
    return NextResponse.json(
      { error: "Provide JSON body { \"to\": \"email@example.com\" } or set EMAIL_TEST_TO." },
      { status: 400 },
    );
  }

  if (!isEmailSendingEnabled()) {
    return NextResponse.json(
      {
        error:
          "Email not configured: set RESEND_API_KEY and EMAIL_FROM, and ensure EMAIL_ENABLED is not false.",
      },
      { status: 503 },
    );
  }

  const result = await sendTransactionalEmail({
    to,
    subject: "Test email (travel-agency)",
    html: "<p>This is a test message from the admin email endpoint.</p>",
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
  }

  return NextResponse.json({ ok: true, id: result.id });
}
