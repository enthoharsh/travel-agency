import { getDb } from "@/lib/mongodb";

export type ConfirmedPaymentRow = {
  paymentId: string;
  orderId: string;
  personCount: number;
  bookingIntentId?: string | null;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  } | null;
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
  bookingCount: number; // payments count
  personsBooked: number;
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

function parseDateStart(raw: string | null): Date | null {
  if (!raw) return null;
  const d = new Date(`${raw}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseDateEnd(raw: string | null): Date | null {
  if (!raw) return null;
  const d = new Date(`${raw}T23:59:59.999Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Paginated list of captured token payments (operational "bookings" from Razorpay flow).
 */
export async function listConfirmedPayments(params: {
  tripSlug?: string | null;
  fromDate?: Date | null;
  toDate?: Date | null;
  limit: number;
  skip: number;
}): Promise<{ items: ConfirmedPaymentRow[]; total: number }> {
  const db = await getDb();
  const filter: Record<string, unknown> = { status: "captured" };
  if (params.tripSlug?.trim()) {
    filter.tripSlug = params.tripSlug.trim();
  }
  if (params.fromDate || params.toDate) {
    filter.createdAt = {
      ...(params.fromDate ? { $gte: params.fromDate } : {}),
      ...(params.toDate ? { $lte: params.toDate } : {}),
    };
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
      personCount:
        typeof doc.personCount === "number" && Number.isFinite(doc.personCount) && doc.personCount > 0
          ? Math.floor(doc.personCount)
          : 1,
      bookingIntentId: doc.bookingIntentId != null ? String(doc.bookingIntentId) : null,
      customer:
        doc.customer && typeof doc.customer === "object"
          ? {
              fullName:
                typeof doc.customer.fullName === "string" ? String(doc.customer.fullName) : undefined,
              email: typeof doc.customer.email === "string" ? String(doc.customer.email) : undefined,
              phone: typeof doc.customer.phone === "string" ? String(doc.customer.phone) : undefined,
            }
          : null,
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
export async function summarizeBookingsByTrip(params?: {
  tripSlug?: string | null;
  fromDate?: Date | null;
  toDate?: Date | null;
}): Promise<TripBookingSummary[]> {
  const db = await getDb();
  const match: Record<string, unknown> = { status: "captured" };
  if (params?.tripSlug?.trim()) {
    match.tripSlug = params.tripSlug.trim();
  }
  if (params?.fromDate || params?.toDate) {
    match.createdAt = {
      ...(params.fromDate ? { $gte: params.fromDate } : {}),
      ...(params.toDate ? { $lte: params.toDate } : {}),
    };
  }

  const rows = await db
    .collection("payments")
    .aggregate<{
      _id: string;
      tripTitle: string;
      count: number;
      personsBooked: number;
      totalAmountPaise: number;
      currency: string;
    }>([
      { $match: match },
      {
        $group: {
          _id: "$tripSlug",
          tripTitle: { $first: "$tripTitle" },
          count: { $sum: 1 },
          personsBooked: {
            $sum: {
              $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1],
            },
          },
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
    personsBooked: Number(r.personsBooked) || 0,
    totalAmountPaise: Number(r.totalAmountPaise) || 0,
    currency: r.currency ?? "INR",
  }));
}

export function parseBookingsQuery(searchParams: URLSearchParams): {
  view: "list" | "summary";
  tripSlug: string | null;
  fromDate: Date | null;
  toDate: Date | null;
  fromDateRaw: string;
  toDateRaw: string;
  limit: number;
  skip: number;
} {
  const view = searchParams.get("view") === "summary" ? "summary" : "list";
  const tripSlug = searchParams.get("tripSlug")?.trim() || null;
  const fromDateRaw = searchParams.get("fromDate")?.trim() || "";
  const toDateRaw = searchParams.get("toDate")?.trim() || "";
  return {
    view,
    tripSlug,
    fromDate: parseDateStart(fromDateRaw),
    toDate: parseDateEnd(toDateRaw),
    fromDateRaw,
    toDateRaw,
    limit: clampLimit(searchParams.get("limit")),
    skip: clampSkip(searchParams.get("skip")),
  };
}
