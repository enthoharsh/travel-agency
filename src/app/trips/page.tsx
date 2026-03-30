import { TripCard } from "@/components/shared/trip-card";
import { Reveal } from "@/components/ui/reveal";
import { getTrips } from "@/lib/sanity/trips";

export default async function TripsPage() {
  const trips = await getTrips();

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <section className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">
            Departures
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            Upcoming Group Trips
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Browse all departures with clear pricing, token amount, and current seat availability.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip, i) => (
            <Reveal key={trip.id} delayMs={i * 60}>
              <TripCard trip={trip} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
