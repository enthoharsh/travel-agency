import { cookies } from "next/headers";
import { OpsLoginForm } from "@/components/admin/ops-login-form";
import { OpsLogoutButton } from "@/components/admin/ops-logout-button";
import { verifyBookingsAdminCookieStore } from "@/lib/auth/bookings-admin";
import { listConfirmedPayments, summarizeBookingsByTrip } from "@/server/services/bookings/query-bookings";
import { listLeads } from "@/server/services/leads/query-leads";

type SearchProps = {
  searchParams: Promise<{
    tripSlug?: string;
    tab?: string;
    fromDate?: string;
    toDate?: string;
    page?: string;
    pageSize?: string;
  }>;
};

function formatINR(paise: number) {
  return `Rs. ${(paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default async function AdminOpsPage({ searchParams }: SearchProps) {
  const c = await cookies();
  const auth = verifyBookingsAdminCookieStore(c);

  if (!auth.ok) {
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <h1 className="text-2xl font-semibold text-slate-900">Ops Admin Login</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter your operations admin secret to access internal bookings and leads.
        </p>
        <OpsLoginForm />
      </div>
    );
  }

  const sp = await searchParams;
  const tripSlug = sp.tripSlug?.trim() || null;
  const tab = sp.tab === "inquiries" ? "inquiries" : "bookings";
  const fromDateRaw = sp.fromDate?.trim() || "";
  const toDateRaw = sp.toDate?.trim() || "";
  const fromDate = fromDateRaw ? new Date(`${fromDateRaw}T00:00:00.000Z`) : null;
  const toDate = toDateRaw ? new Date(`${toDateRaw}T23:59:59.999Z`) : null;
  const safeFromDate = fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : null;
  const safeToDate = toDate && !Number.isNaN(toDate.getTime()) ? toDate : null;
  const pageSizeRaw = Number.parseInt(sp.pageSize ?? "25", 10);
  const pageSize = Number.isFinite(pageSizeRaw) ? Math.min(100, Math.max(10, pageSizeRaw)) : 25;
  const pageRaw = Number.parseInt(sp.page ?? "1", 10);
  const page = Number.isFinite(pageRaw) ? Math.max(1, pageRaw) : 1;
  const skip = (page - 1) * pageSize;

  const [bookings, leads, summary] = await Promise.all([
    listConfirmedPayments({ tripSlug, fromDate: safeFromDate, toDate: safeToDate, limit: pageSize, skip }),
    listLeads({ tripSlug, fromDate: safeFromDate, toDate: safeToDate, limit: pageSize, skip }),
    summarizeBookingsByTrip({ tripSlug, fromDate: safeFromDate, toDate: safeToDate }),
  ]);

  const totalPersons = summary.reduce((acc, s) => acc + s.personsBooked, 0);
  const totalRevenuePaise = summary.reduce((acc, s) => acc + s.totalAmountPaise, 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Ops Dashboard</h1>
        <OpsLogoutButton />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Persons booked</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{totalPersons}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Token collected</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{formatINR(totalRevenuePaise)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Inquiries (filtered)</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{leads.total}</p>
        </div>
      </div>

      <form className="mt-6 flex flex-wrap items-end gap-3" method="get">
        <input type="hidden" name="tab" value={tab} />
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Trip slug</span>
          <input
            name="tripSlug"
            defaultValue={tripSlug ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            placeholder="goa-to-lakshwadeep"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">From</span>
          <input
            type="date"
            name="fromDate"
            defaultValue={fromDateRaw}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">To</span>
          <input
            type="date"
            name="toDate"
            defaultValue={toDateRaw}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Page size</span>
          <select
            name="pageSize"
            defaultValue={String(pageSize)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </label>
        <input type="hidden" name="page" value="1" />
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white" type="submit">
          Apply
        </button>
      </form>

      <div className="mt-6 flex gap-2">
        <a
          href={`/admin/ops?tab=bookings${tripSlug ? `&tripSlug=${encodeURIComponent(tripSlug)}` : ""}${fromDateRaw ? `&fromDate=${encodeURIComponent(fromDateRaw)}` : ""}${toDateRaw ? `&toDate=${encodeURIComponent(toDateRaw)}` : ""}&pageSize=${pageSize}&page=1`}
          className={`rounded-md px-3 py-1.5 text-sm ${tab === "bookings" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Bookings
        </a>
        <a
          href={`/admin/ops?tab=inquiries${tripSlug ? `&tripSlug=${encodeURIComponent(tripSlug)}` : ""}${fromDateRaw ? `&fromDate=${encodeURIComponent(fromDateRaw)}` : ""}${toDateRaw ? `&toDate=${encodeURIComponent(toDateRaw)}` : ""}&pageSize=${pageSize}&page=1`}
          className={`rounded-md px-3 py-1.5 text-sm ${tab === "inquiries" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Inquiries
        </a>
        <a
          href={`/api/admin/export/bookings?${tripSlug ? `tripSlug=${encodeURIComponent(tripSlug)}&` : ""}${fromDateRaw ? `fromDate=${encodeURIComponent(fromDateRaw)}&` : ""}${toDateRaw ? `toDate=${encodeURIComponent(toDateRaw)}&` : ""}`}
          className="ml-auto rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        >
          Export Bookings CSV
        </a>
        <a
          href={`/api/admin/export/leads?${tripSlug ? `tripSlug=${encodeURIComponent(tripSlug)}&` : ""}${fromDateRaw ? `fromDate=${encodeURIComponent(fromDateRaw)}&` : ""}${toDateRaw ? `toDate=${encodeURIComponent(toDateRaw)}&` : ""}`}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        >
          Export Inquiries CSV
        </a>
      </div>

      {tab === "bookings" ? (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Trip</th>
                <th className="px-3 py-2">Persons</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Payment ID</th>
              </tr>
            </thead>
            <tbody>
              {bookings.items.map((b) => (
                <tr key={b.paymentId} className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-600">{new Date(b.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-2">
                    <p className="font-medium text-slate-900">{b.customer?.fullName ?? "-"}</p>
                    <p className="text-xs text-slate-500">{b.customer?.email ?? ""}</p>
                    <p className="text-xs text-slate-500">{b.customer?.phone ?? ""}</p>
                  </td>
                  <td className="px-3 py-2 text-slate-700">{b.tripTitle}</td>
                  <td className="px-3 py-2 text-slate-700">{b.personCount}</td>
                  <td className="px-3 py-2 text-slate-700">{formatINR(b.amountPaise)}</td>
                  <td className="px-3 py-2 text-xs text-slate-500">{b.paymentId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Contact</th>
                <th className="px-3 py-2">Trip</th>
                <th className="px-3 py-2">Message</th>
              </tr>
            </thead>
            <tbody>
              {leads.items.map((l, i) => (
                <tr key={`${l.email}-${i}`} className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-600">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-2 text-slate-900">{l.fullName}</td>
                  <td className="px-3 py-2 text-xs text-slate-600">
                    <p>{l.email}</p>
                    <p>{l.phone}</p>
                  </td>
                  <td className="px-3 py-2 text-slate-700">{l.tripSlug ?? "-"}</td>
                  <td className="px-3 py-2 text-slate-700">{l.message || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
        <p>
          Page {page} · Showing up to {pageSize} rows · Total {tab === "bookings" ? bookings.total : leads.total}
        </p>
        <div className="flex gap-2">
          {page > 1 ? (
            <a
              className="rounded-md border border-slate-300 px-3 py-1.5"
              href={`/admin/ops?tab=${tab}${tripSlug ? `&tripSlug=${encodeURIComponent(tripSlug)}` : ""}${fromDateRaw ? `&fromDate=${encodeURIComponent(fromDateRaw)}` : ""}${toDateRaw ? `&toDate=${encodeURIComponent(toDateRaw)}` : ""}&pageSize=${pageSize}&page=${page - 1}`}
            >
              Previous
            </a>
          ) : null}
          {(tab === "bookings" ? bookings.total : leads.total) > page * pageSize ? (
            <a
              className="rounded-md border border-slate-300 px-3 py-1.5"
              href={`/admin/ops?tab=${tab}${tripSlug ? `&tripSlug=${encodeURIComponent(tripSlug)}` : ""}${fromDateRaw ? `&fromDate=${encodeURIComponent(fromDateRaw)}` : ""}${toDateRaw ? `&toDate=${encodeURIComponent(toDateRaw)}` : ""}&pageSize=${pageSize}&page=${page + 1}`}
            >
              Next
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
