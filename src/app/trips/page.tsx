import Image from "next/image";
import Link from "next/link";
import { TripCard } from "@/components/shared/trip-card";
import { Reveal } from "@/components/ui/reveal";
import { getTrips } from "@/lib/sanity/trips";

type TripsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const VALID_MONTHS = new Set([
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
]);
const VALID_BUDGETS = new Set(["under-60000", "60000-90000", "90000-plus"]);
const VALID_SORTS = new Set(["date-asc", "date-desc", "price-asc", "price-desc"]);

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function inBudgetRange(price: number, budget: string): boolean {
  if (!budget) return true;
  if (budget === "under-60000") return price < 60000;
  if (budget === "60000-90000") return price >= 60000 && price <= 90000;
  if (budget === "90000-plus") return price > 90000;
  return true;
}

function formatBudgetLabel(value: string): string {
  if (value === "under-60000") return "Under Rs. 60k";
  if (value === "60000-90000") return "Rs. 60k - 90k";
  if (value === "90000-plus") return "Rs. 90k+";
  return value;
}

function formatSortLabel(value: string): string {
  if (value === "date-asc") return "Date (soonest)";
  if (value === "date-desc") return "Date (latest)";
  if (value === "price-asc") return "Price (low to high)";
  if (value === "price-desc") return "Price (high to low)";
  return value;
}

function toTitleCase(value: string): string {
  return value.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default async function TripsPage({ searchParams }: TripsPageProps) {
  const trips = await getTrips();
  const q = (await searchParams) ?? {};

  const destinationRaw = firstParam(q.destination).trim().slice(0, 80);
  const monthRaw = firstParam(q.month).trim().toLowerCase();
  const budgetRaw = firstParam(q.budget).trim().toLowerCase();
  const sortRaw = firstParam(q.sort).trim().toLowerCase();

  const destination = destinationRaw.toLowerCase();
  const month = VALID_MONTHS.has(monthRaw) ? monthRaw : "";
  const budget = VALID_BUDGETS.has(budgetRaw) ? budgetRaw : "";
  const sortBy = VALID_SORTS.has(sortRaw) ? sortRaw : "date-asc";

  const filteredTrips = trips.filter((trip) => {
    const destinationHaystack = `${trip.destination} ${trip.title}`.toLowerCase();
    const destinationMatch = destination ? destinationHaystack.includes(destination) : true;

    const tripMonth = new Date(trip.startDate).toLocaleString("en-US", { month: "long" }).toLowerCase();
    const monthMatch = month ? tripMonth === month : true;

    const budgetMatch = inBudgetRange(trip.priceFrom, budget);
    return destinationMatch && monthMatch && budgetMatch;
  });
  const sortedTrips = [...filteredTrips].sort((a, b) => {
    if (sortBy === "price-asc") return a.priceFrom - b.priceFrom;
    if (sortBy === "price-desc") return b.priceFrom - a.priceFrom;
    if (sortBy === "date-desc") return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });
  const hasActiveFilters = Boolean(destination || month || budget || sortRaw);
  const removeFilterHref = (key: "destination" | "month" | "budget" | "sort"): string => {
    const params = new URLSearchParams();
    if (destinationRaw && key !== "destination") params.set("destination", destinationRaw);
    if (monthRaw && key !== "month") params.set("month", monthRaw);
    if (budgetRaw && key !== "budget") params.set("budget", budgetRaw);
    if (sortRaw && key !== "sort" && VALID_SORTS.has(sortRaw)) params.set("sort", sortRaw);
    const query = params.toString();
    return query ? `/trips?${query}` : "/trips";
  };

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20">
      {/* Hero banner */}
      <section className="relative -mt-16 min-h-[280px] overflow-hidden md:min-h-[360px]">
        <Image
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=85&auto=format&fit=crop"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
        <div className="section-shell relative z-10 flex min-h-[280px] flex-col justify-end pb-10 pt-28 md:min-h-[360px] md:pb-14 md:pt-36">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/95">
              Departures
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
              Upcoming Group Trips
            </h1>
            <p className="mt-3 max-w-2xl text-slate-200/90 md:text-lg">
              Browse all departures with clear pricing, token amounts, and live seat availability.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-shell pt-8 md:pt-12">
        {hasActiveFilters && (
          <Reveal>
            <p className="mb-4 text-sm text-slate-600">
              Showing {sortedTrips.length} result{sortedTrips.length === 1 ? "" : "s"} for active filters.
            </p>
          </Reveal>
        )}

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4">
          <form method="get" className="grid gap-3 md:grid-cols-4">
            <input
              name="destination"
              defaultValue={destinationRaw}
              placeholder="Destination"
              className="field-base min-h-[44px]"
            />
            <select name="month" defaultValue={monthRaw.toLowerCase()} className="field-base min-h-[44px]">
              <option value="">Any month</option>
              <option value="april">April</option>
              <option value="may">May</option>
              <option value="june">June</option>
              <option value="july">July</option>
              <option value="august">August</option>
              <option value="september">September</option>
              <option value="october">October</option>
              <option value="november">November</option>
              <option value="december">December</option>
            </select>
            <select name="budget" defaultValue={budgetRaw.toLowerCase()} className="field-base min-h-[44px]">
              <option value="">Any budget</option>
              <option value="under-60000">Under Rs. 60k</option>
              <option value="60000-90000">Rs. 60k - 90k</option>
              <option value="90000-plus">Rs. 90k+</option>
            </select>
            <select name="sort" defaultValue={sortBy} className="field-base min-h-[44px]">
              <option value="date-asc">Sort: Date (soonest)</option>
              <option value="date-desc">Sort: Date (latest)</option>
              <option value="price-asc">Sort: Price (low to high)</option>
              <option value="price-desc">Sort: Price (high to low)</option>
            </select>
            <div className="md:col-span-4 flex items-center gap-2">
              <button type="submit" className="btn-dark min-h-[42px] px-5">
                Apply filters
              </button>
              {hasActiveFilters && (
                <Link href="/trips" className="inline-flex min-h-[42px] items-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  Clear all
                </Link>
              )}
            </div>
          </form>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {destination && (
              <Link href={removeFilterHref("destination")} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                Destination: {destinationRaw} ×
              </Link>
            )}
            {month && (
              <Link href={removeFilterHref("month")} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                Month: {toTitleCase(month)} ×
              </Link>
            )}
            {budget && (
              <Link href={removeFilterHref("budget")} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                Budget: {formatBudgetLabel(budget)} ×
              </Link>
            )}
            {sortRaw && VALID_SORTS.has(sortRaw) && (
              <Link href={removeFilterHref("sort")} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                Sort: {formatSortLabel(sortBy)} ×
              </Link>
            )}
          </div>
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {sortedTrips.length === 0 ? (
            <div className="card-base col-span-full px-6 py-12 text-center">
              <p className="text-sm text-slate-600">
                No trips match the selected filters right now. Try changing destination, month, or budget.
              </p>
            </div>
          ) : (
            sortedTrips.map((trip, i) => (
              <Reveal key={trip.id} delayMs={i * 60}>
                <TripCard trip={trip} />
              </Reveal>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
