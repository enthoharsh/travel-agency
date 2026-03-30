import { getDb } from "@/lib/mongodb";

export type ConfirmedPaymentRow = {
  paymentId: string;
  orderId: string;
  tripSlug: string;
  tripTitle: string;
  amountPaise: number;
  currency: string;
  status: string;
  source?: string;
  createdAt: string;
};

export type TripBookingSummary = {
  tripSlug: string;
  tripTitle: string;
  bookingCount: number;
  totalAmountPaise: number;
  currency: string;
};

const MAX_LIMIT = 200;
const DEFAULT_LIMIT = 50;

function clampLimit(raw: string | null): number {
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_LIMIT;
  return Math.min(n, MAX_LIMIT);
}

function clampSkip(raw: string | null): number {
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 100_000);
}

/**
 * Paginated list of captured token payments (operational "bookings" from Razorpay flow).
 */
export async function listConfirmedPayments(params: {
  tripSlug?: string | null;
  limit: number;
  skip: number;
}): Promise<{ items: ConfirmedPaymentRow[]; total: number }> {
  const db = await getDb();
  const filter: Record<string, unknown> = { status: "captured" };
  if (params.tripSlug?.trim()) {
    filter.tripSlug = params.tripSlug.trim();
  }

  const col = db.collection("payments");
  const [items, total] = await Promise.all([
    col
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(params.skip)
      .limit(params.limit)
      .toArray(),
    col.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => ({
      paymentId: String(doc.paymentId),
      orderId: String(doc.orderId),
      tripSlug: String(doc.tripSlug),
      tripTitle: String(doc.tripTitle),
      amountPaise: Number(doc.amountPaise),
      currency: String(doc.currency ?? "INR"),
      status: String(doc.status),
      source: doc.source != null ? String(doc.source) : undefined,
      createdAt: (() => {
        const c = doc.createdAt;
        if (c instanceof Date && !Number.isNaN(c.getTime())) return c.toISOString();
        if (typeof c === "string" || typeof c === "number") {
          const d = new Date(c);
          if (!Number.isNaN(d.getTime())) return d.toISOString();
        }
        return new Date(0).toISOString();
      })(),
    })),
    total,
  };
}

/**
 * Aggregate counts and amounts per trip (for dashboards / capacity planning).
 */
export async function summarizeBookingsByTrip(tripSlug?: string | null): Promise<TripBookingSummary[]> {
  const db = await getDb();
  const match: Record<string, unknown> = { status: "captured" };
  if (tripSlug?.trim()) {
    match.tripSlug = tripSlug.trim();
  }

  const rows = await db
    .collection("payments")
    .aggregate<{
      _id: string;
      tripTitle: string;
      count: number;
      totalAmountPaise: number;
      currency: string;
    }>([
      { $match: match },
      {
        $group: {
          _id: "$tripSlug",
          tripTitle: { $first: "$tripTitle" },
          count: { $sum: 1 },
          totalAmountPaise: { $sum: "$amountPaise" },
          currency: { $first: "$currency" },
        },
      },
      { $sort: { count: -1 } },
    ])
    .toArray();

  return rows.map((r) => ({
    tripSlug: r._id,
    tripTitle: r.tripTitle ?? r._id,
    bookingCount: r.count,
    totalAmountPaise: Number(r.totalAmountPaise) || 0,
    currency: r.currency ?? "INR",
  }));
}

export function parseBookingsQuery(searchParams: URLSearchParams): {
  view: "list" | "summary";
  tripSlug: string | null;
  limit: number;
  skip: number;
} {
  const view = searchParams.get("view") === "summary" ? "summary" : "list";
  const tripSlug = searchParams.get("tripSlug")?.trim() || null;
  return {
    view,
    tripSlug,
    limit: clampLimit(searchParams.get("limit")),
    skip: clampSkip(searchParams.get("skip")),
  };
}
