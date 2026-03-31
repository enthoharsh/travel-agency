import { NextResponse } from "next/server";
import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import {
  listConfirmedPayments,
  parseBookingsQuery,
  summarizeBookingsByTrip,
} from "@/server/services/bookings/query-bookings";

export const runtime = "nodejs";

/**
 * Operational API: lists confirmed token payments (MongoDB `payments`, status=captured).
 * Protected by BOOKINGS_ADMIN_SECRET — never expose this route without the secret in production.
 *
 * GET /api/bookings?view=list|summary&tripSlug=&limit=&skip=
 * Headers: Authorization: Bearer <BOOKINGS_ADMIN_SECRET>
 */
export async function GET(request: Request) {
  const auth = verifyBookingsAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const q = parseBookingsQuery(searchParams);

  try {
    if (q.view === "summary") {
      const summary = await summarizeBookingsByTrip({
        tripSlug: q.tripSlug,
        fromDate: q.fromDate,
        toDate: q.toDate,
      });
      return NextResponse.json({
        ok: true,
        view: "summary" as const,
        generatedAt: new Date().toISOString(),
        trips: summary,
      });
    }

    const { items, total } = await listConfirmedPayments({
      tripSlug: q.tripSlug,
      fromDate: q.fromDate,
      toDate: q.toDate,
      limit: q.limit,
      skip: q.skip,
    });

    return NextResponse.json({
      ok: true,
      view: "list" as const,
      generatedAt: new Date().toISOString(),
      total,
      limit: q.limit,
      skip: q.skip,
      items,
    });
  } catch (error) {
    console.error("[bookings:api] GET failed", error);
    if (error instanceof Error && error.message.includes("MONGODB_URI")) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to load bookings." }, { status: 500 });
  }
}
