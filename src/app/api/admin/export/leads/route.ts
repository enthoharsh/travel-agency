import { verifyBookingsAdminRequest } from "@/lib/auth/bookings-admin";
import { listLeads } from "@/server/services/leads/query-leads";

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
  const { items } = await listLeads({
    tripSlug,
    fromDate: fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : null,
    toDate: toDate && !Number.isNaN(toDate.getTime()) ? toDate : null,
    limit: 5000,
    skip: 0,
  });

  const header = ["createdAt", "tripSlug", "fullName", "email", "phone", "message", "status", "source"];
  const rows = items.map((i) => [
    i.createdAt,
    i.tripSlug,
    i.fullName,
    i.email,
    i.phone,
    i.message,
    i.status,
    i.source,
  ]);

  const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=\"leads-export.csv\"",
      "cache-control": "no-store",
    },
  });
}
