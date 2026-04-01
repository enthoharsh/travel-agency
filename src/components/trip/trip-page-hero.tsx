import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, ShieldCheck, Users } from "lucide-react";
import type { Trip } from "@/types/trip";
import { resolveTripImageUrl, resolveTripRating } from "@/lib/trip-media";
import { StarRating } from "@/components/shared/star-rating";

type TripPageHeroProps = {
  trip: Trip;
};

export function TripPageHero({ trip }: TripPageHeroProps) {
  const imageUrl = resolveTripImageUrl(trip.slug, trip.imageUrl);
  const rating = resolveTripRating(trip.rating);

  return (
    <section className="relative -mt-16 min-h-[320px] overflow-hidden md:min-h-[420px]">
      <Image
        src={imageUrl}
        alt={trip.title}
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/35" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-[320px] max-w-6xl flex-col justify-end px-5 pb-10 pt-28 md:min-h-[420px] md:pb-14 md:pt-36">
        <nav className="mb-6 text-sm text-white/80">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <ChevronRight className="size-4 text-white/50" aria-hidden />
            <li>
              <Link href="/trips" className="transition-colors hover:text-white">
                Trips
              </Link>
            </li>
            <ChevronRight className="size-4 text-white/50" aria-hidden />
            <li className="font-medium text-white">{trip.title}</li>
          </ol>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/95">{trip.destination}</p>
        <h1 className="mt-3 max-w-4xl font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
          {trip.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-200 md:text-base">
          <span>
            {trip.duration} · Starts {new Date(trip.startDate).toLocaleDateString(undefined, { dateStyle: "medium" })}
          </span>
          <span className="hidden sm:inline" aria-hidden>
            ·
          </span>
          <StarRating value={rating} scoreClassName="text-white/90" />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95">
            <CalendarDays className="size-3.5" />
            Confirmed departure
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95">
            <Users className="size-3.5" />
            Small group format
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/95">
            <ShieldCheck className="size-3.5" />
            Razorpay secured token
          </span>
        </div>
      </div>
    </section>
  );
}
