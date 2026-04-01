import { MapPin } from "lucide-react";
import type { ItineraryDay } from "@/types/trip";

export function TripItinerary({ days }: { days: ItineraryDay[] }) {
  if (!days.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
      <div className="flex items-center gap-2">
        <MapPin className="size-5 text-amber-600" aria-hidden />
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
          Itinerary
        </h2>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Day-by-day journey map with pacing that balances experiences and downtime.
      </p>

      <ol className="relative mt-8 space-y-0 border-l-2 border-amber-200/90 pl-8">
        {days.map((day) => (
          <li key={`${day.dayNumber}-${day.title}`} className="relative pb-10 last:pb-0">
            <span
              className="absolute -left-[1.4rem] top-0 flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-xs font-bold text-white shadow-md ring-4 ring-white"
              aria-hidden
            >
              {day.dayNumber}
            </span>
            <div className="pt-0.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-slate-900">
                {day.title}
              </h3>
              {day.summary ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{day.summary}</p>
              ) : null}
              {day.activities.length > 0 ? (
                <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                  {day.activities.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-4 size-1 shrink-0 rounded-full bg-amber-400/90" aria-hidden />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
