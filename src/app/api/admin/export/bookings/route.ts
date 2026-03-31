import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import { listConfirmedPayments } from "@/server/services/bookings/query-bookings";

function esc(v: string | number | null | undefined) {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes("\n") || s.includes("\"")) {
    return `"${s.replace(/"/g, "\"\"")}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const auth = verifyBookingsAdminRequest(request);
  if (!auth.ok) {
    return new Response(auth.error, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const tripSlug = searchParams.get("tripSlug")?.trim() || null;
  const fromDateRaw = searchParams.get("fromDate")?.trim() || "";
  const toDateRaw = searchParams.get("toDate")?.trim() || "";
  const fromDate = fromDateRaw ? new Date(`${fromDateRaw}T00:00:00.000Z`) : null;
  const toDate = toDateRaw ? new Date(`${toDateRaw}T23:59:59.999Z`) : null;

  const { items } = await listConfirmedPayments({
    tripSlug,
    fromDate: fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : null,
    toDate: toDate && !Number.isNaN(toDate.getTime()) ? toDate : null,
    limit: 5000,
    skip: 0,
  });
  const header = [
    "createdAt",
    "tripSlug",
    "tripTitle",
    "personCount",
    "amountPaise",
    "currency",
    "paymentId",
    "orderId",
    "customerName",
    "customerEmail",
    "customerPhone",
  ];
  const rows = items.map((i) => [
    i.createdAt,
    i.tripSlug,
    i.tripTitle,
    i.personCount,
    i.amountPaise,
    i.currency,
    i.paymentId,
    i.orderId,
    i.customer?.fullName,
    i.customer?.email,
    i.customer?.phone,
  ]);

  const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=\"bookings-export.csv\"",
      "cache-control": "no-store",
    },
  });
}
