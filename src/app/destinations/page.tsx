export const revalidate = 3600;

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { getTrips } from "@/lib/sanity/trips";
import { resolveTripImageUrl } from "@/lib/trip-media";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Destinations | Exoamb Travels",
    description:
      "Explore group trips by theme — adventure, mountains, beaches, cultural, international and more. Find the perfect departure for you.",
    alternates: { canonical: `${siteUrl}/destinations` },
    openGraph: {
      title: "Destinations | Exoamb Travels",
      description: "Browse trips by destination theme.",
      url: `${siteUrl}/destinations`,
      type: "website",
    },
  };
}

const THEME_LABELS: Record<string, string> = {
  adventure: "Adventure",
  mountains: "Mountains",
  beaches: "Beaches",
  cultural: "Cultural",
  international: "International",
  domestic: "Domestic",
  budget: "Budget",
  premium: "Premium",
  "first-timer": "First-timer Friendly",
  nature: "Nature",
};

type DestinationsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  const trips = await getTrips();
  const q = (await searchParams) ?? {};
  const selectedTheme = (Array.isArray(q.theme) ? q.theme[0] : (q.theme ?? "")).trim().toLowerCase();

  const allThemes = Array.from(
    new Set(trips.flatMap((t) => t.themes ?? [])),
  ).sort();

  const filtered = selectedTheme
    ? trips.filter((t) => (t.themes ?? []).includes(selectedTheme))
    : trips;

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <div className="section-shell">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">
            Explore
          </p>
          <h1 className="display-heading mt-2 text-3xl font-semibold md:text-4xl">
            Browse Destinations
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Filter by theme to find the trip that fits your travel style.
          </p>
        </Reveal>

        {/* Theme filter chips */}
        {allThemes.length > 0 && (
          <Reveal delayMs={60}>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link
                href="/destinations"
                className={`inline-flex min-h-[40px] items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  !selectedTheme
                    ? "border-amber-400 bg-amber-500 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50"
                }`}
              >
                All
              </Link>
              {allThemes.map((theme) => (
                <Link
                  key={theme}
                  href={`/destinations?theme=${encodeURIComponent(theme)}`}
                  className={`inline-flex min-h-[40px] items-center rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    selectedTheme === theme
                      ? "border-amber-400 bg-amber-500 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  {THEME_LABELS[theme] ?? theme}
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        {/* Trip grid */}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <div className="card-base col-span-full px-6 py-12 text-center">
              <p className="text-sm text-slate-600">
                No trips with this theme yet.{" "}
                <Link href="/destinations" className="font-semibold text-amber-700 underline">
                  View all
                </Link>
              </p>
            </div>
          ) : (
            filtered.map((trip, i) => {
              const imgSrc = resolveTripImageUrl(trip.slug, trip.imageUrl);
              return (
                <Reveal key={trip.id} delayMs={i * 60}>
                  <Link
                    href={`/trips/${trip.slug}`}
                    className="group card-base block overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={imgSrc}
                        alt={trip.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                          {trip.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-300">
                          <MapPin className="size-3" />
                          {trip.destination}
                        </p>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex flex-wrap gap-1.5">
                        {(trip.themes ?? []).map((theme) => (
                          <span
                            key={theme}
                            className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                          >
                            {THEME_LABELS[theme] ?? theme}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-baseline justify-between">
                        <p className="text-sm text-slate-600">{trip.duration}</p>
                        <p className="text-sm font-semibold text-slate-900">
                          From Rs. {trip.priceFrom.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
