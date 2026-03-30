import Image from "next/image";
import { Quote } from "lucide-react";
import { StarRating } from "@/components/shared/star-rating";
import type { TripTestimonial } from "@/types/trip";

export function TripTestimonials({ items }: { items: TripTestimonial[] }) {
  if (!items.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-b from-amber-50/40 to-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
      <div className="flex items-center gap-2">
        <Quote className="size-5 text-amber-600" aria-hidden />
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
          Traveler stories
        </h2>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Featured testimonials from Sanity — add references on each trip.
      </p>

      <ul className="mt-8 grid gap-6 md:grid-cols-2">
        {items.map((t) => (
          <li
            key={t.id}
            className="flex flex-col rounded-xl border border-slate-200/80 bg-white/90 p-5 shadow-sm"
          >
            <div className="flex gap-4">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-slate-100">
                {t.avatarUrl ? (
                  <Image src={t.avatarUrl} alt="" fill className="object-cover" sizes="56px" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-400">
                    {t.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{t.name}</p>
                {t.role ? <p className="text-xs text-slate-500">{t.role}</p> : null}
                {typeof t.rating === "number" ? (
                  <div className="mt-1">
                    <StarRating value={t.rating} />
                  </div>
                ) : null}
              </div>
            </div>
            <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">{t.quote}</blockquote>
          </li>
        ))}
      </ul>
    </section>
  );
}
