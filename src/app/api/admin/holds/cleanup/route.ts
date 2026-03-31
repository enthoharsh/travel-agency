import { NextResponse } from "next/server";
import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import { expireStaleBookingHolds } from "@/server/services/bookings/holds";

/**
 * Manual/cron maintenance endpoint:
 * POST /api/admin/holds/cleanup
 * Auth: Authorization Bearer <BOOKINGS_ADMIN_SECRET> OR active admin cookie.
 */
export async function POST(request: Request) {
  const auth = verifyBookingsAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const stats = await expireStaleBookingHolds();
    return NextResponse.json({ ok: true, ...stats });
  } catch (error) {
    console.error("[holds:cleanup] failed", error);
    return NextResponse.json({ error: "Failed to cleanup stale holds." }, { status: 500 });
  }
}
