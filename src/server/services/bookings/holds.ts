import { getDb } from "@/lib/mongodb";

/**
 * Marks stale booking intents as expired once their hold time passes.
 * Safe to run repeatedly (idempotent).
 */
export async function expireStaleBookingHolds() {
  const db = await getDb();
  const now = new Date();

  const result = await db.collection("booking_intents").updateMany(
    {
      status: "initiated",
      expiresAt: { $lte: now },
    },
    {
      $set: {
        status: "expired",
        holdStatus: "expired",
        expiredAt: now,
      },
    },
  );

  return {
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
    checkedAt: now.toISOString(),
  };
}
