import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { Trip } from "@/types/trip";
import { resolveTripImageUrl, resolveTripRating } from "@/lib/trip-media";
import { cn } from "@/lib/utils";

type TripCardProps = {
  trip: Trip;
  className?: string;
};

function Stars({ value }: { value: number }) {
  const rounded = Math.min(5, Math.max(0, Math.round(value)));
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            "size-4 shrink-0",
            i <= rounded ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200",
          )}
          strokeWidth={0}
        />
      ))}
      <span className="ml-1.5 text-xs font-semibold tabular-nums text-slate-600">{value.toFixed(1)}</span>
    </div>
  );
}

export function TripCard({ trip, className }: TripCardProps) {
  const img = resolveTripImageUrl(trip.slug, trip.imageUrl);
  const rating = resolveTripRating(trip.rating);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-slate-900/5 transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10",
        className,
      )}
    >
      <Link href={`/trips/${trip.slug}`} className="relative block aspect-[16/10] overflow-hidden">
        <Image
          src={img}
          alt={trip.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-800 shadow-sm backdrop-blur">
          {trip.destination}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-amber-500/95 px-3 py-1 text-xs font-bold text-white shadow-md">
          {trip.seatsLeft} seats left
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-slate-900">
          {trip.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {trip.duration} · Starts {new Date(trip.startDate).toLocaleDateString()}
        </p>
        <div className="mt-3">
          <Stars value={rating} />
        </div>
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">From</p>
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              Rs. {trip.priceFrom.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
        <Link
          href={`/trips/${trip.slug}`}
          className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-slate-900 to-slate-800 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:from-slate-800 hover:to-slate-700 active:scale-[0.98]"
        >
          View trip
        </Link>
      </div>
    </article>
  );
}
