import { getDb } from "@/lib/mongodb";

export type LeadRow = {
  fullName: string;
  email: string;
  phone: string;
  tripSlug: string | null;
  message: string;
  status: string;
  source: string;
  createdAt: string;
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

export async function listLeads(params: {
  tripSlug?: string | null;
  fromDate?: Date | null;
  toDate?: Date | null;
  limit: number;
  skip: number;
}): Promise<{ items: LeadRow[]; total: number }> {
  const db = await getDb();
  const filter: Record<string, unknown> = {};
  if (params.tripSlug?.trim()) {
    filter.tripSlug = params.tripSlug.trim();
  }
  if (params.fromDate || params.toDate) {
    filter.createdAt = {
      ...(params.fromDate ? { $gte: params.fromDate } : {}),
      ...(params.toDate ? { $lte: params.toDate } : {}),
    };
  }

  const col = db.collection("leads");
  const [items, total] = await Promise.all([
    col.find(filter).sort({ createdAt: -1 }).skip(params.skip).limit(params.limit).toArray(),
    col.countDocuments(filter),
  ]);

  return {
    items: items.map((doc) => ({
      fullName: String(doc.fullName ?? ""),
      email: String(doc.email ?? ""),
      phone: String(doc.phone ?? ""),
      tripSlug: doc.tripSlug != null ? String(doc.tripSlug) : null,
      message: String(doc.message ?? ""),
      status: String(doc.status ?? "new"),
      source: String(doc.source ?? "website"),
      createdAt:
        doc.createdAt instanceof Date && !Number.isNaN(doc.createdAt.getTime())
          ? doc.createdAt.toISOString()
          : new Date(String(doc.createdAt ?? 0)).toISOString(),
    })),
    total,
  };
}

export function parseLeadsQuery(searchParams: URLSearchParams): {
  tripSlug: string | null;
  fromDate: Date | null;
  toDate: Date | null;
  fromDateRaw: string;
  toDateRaw: string;
  limit: number;
  skip: number;
} {
  const tripSlug = searchParams.get("tripSlug")?.trim() || null;
  const fromDateRaw = searchParams.get("fromDate")?.trim() || "";
  const toDateRaw = searchParams.get("toDate")?.trim() || "";
  return {
    tripSlug,
    fromDate: parseDateStart(fromDateRaw),
    toDate: parseDateEnd(toDateRaw),
    fromDateRaw,
    toDateRaw,
    limit: clampLimit(searchParams.get("limit")),
    skip: clampSkip(searchParams.get("skip")),
  };
}
