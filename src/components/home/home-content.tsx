import Image from "next/image";
import Link from "next/link";
import {
  Headphones,
  Map,
  Mountain,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { TripCard } from "@/components/shared/trip-card";
import { HeroTripSearch } from "@/components/home/hero-trip-search";
import { Reveal } from "@/components/ui/reveal";
import type { Trip } from "@/types/trip";
import { resolveTripImageUrl } from "@/lib/trip-media";

const popular = [
  {
    title: "Kazakhstan",
    subtitle: "Mountains & alpine lakes",
    href: "/trips/kazakhstan-summer-circuit",
    slug: "kazakhstan-summer-circuit" as const,
  },
  {
    title: "Thailand",
    subtitle: "Islands & night markets",
    href: "/trips/thailand-island-vibes",
    slug: "thailand-island-vibes" as const,
  },
  {
    title: "Uzbekistan",
    subtitle: "Silk Road heritage",
    href: "/trips/uzbekistan-heritage-trail",
    slug: "uzbekistan-heritage-trail" as const,
  },
  {
    title: "More soon",
    subtitle: "New departures quarterly",
    href: "/trips",
    slug: "kazakhstan-summer-circuit" as const,
    imageUrl:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80&auto=format&fit=crop",
  },
];

const whyItems = [
  {
    icon: Users,
    title: "Small groups",
    text: "Intentional group sizes so every traveler gets attention — not a bus full of strangers.",
  },
  {
    icon: Map,
    title: "Host-led journeys",
    text: "Itineraries built by people who have actually lived the route, not copy-pasted from a brochure.",
  },
  {
    icon: Wallet,
    title: "Transparent pricing",
    text: "Clear token vs total split, inclusions called out loud, and no surprise fees at the last mile.",
  },
  {
    icon: Headphones,
    title: "Real support",
    text: "From enquiry to departure day, you have a direct line — not a ticket queue.",
  },
];

const testimonials = [
  {
    name: "Ananya K.",
    place: "Bengaluru",
    text: "The Nomad Project felt less like a tour and more like traveling with friends who actually care.",
    rating: 5,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop",
  },
  {
    name: "Rohan M.",
    place: "Mumbai",
    text: "Clear pricing, smooth token booking, and the group energy was unreal. Already booked my next trip.",
    rating: 5,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop",
  },
  {
    name: "Priya S.",
    place: "Delhi",
    text: "Finally a travel brand that respects your time and sanity. Itinerary had breathing room and magic.",
    rating: 5,
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80&auto=format&fit=crop",
  },
];

type HomeContentProps = {
  trips: Trip[];
};

export function HomeContent({ trips }: HomeContentProps) {
  return (
    <div className="bg-slate-50">
      {/* Hero — same copy + enhanced visuals */}
      <section className="relative -mt-16 min-h-[min(100dvh,920px)] overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=85&auto=format&fit=crop"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/55 to-slate-950/92" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[min(100dvh,920px)] w-full max-w-6xl flex-col justify-center px-5 pb-16 pt-24 md:pb-24 md:pt-28">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300/95">
              Group Trips by The Nomad Project
            </p>
            <h1 className="mt-5 max-w-4xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.08] tracking-tight text-white md:text-6xl lg:text-7xl">
              Plan less. Travel deeper. Make lifelong travel friends.
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-amber-50/95 md:text-xl">
              Leave with photos. Return with friends who feel like family.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200/95 md:text-lg">
              Curated international and domestic adventures with transparent pricing, verified itineraries,
              and real community vibes.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/trips"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/40 transition-all duration-300 hover:scale-[1.03] hover:from-amber-400 hover:to-orange-500 active:scale-[0.98]"
              >
                Explore Packages
              </Link>
              <Link
                href="/legal/contact-us"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/30 bg-white/10 px-8 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-white/50 hover:bg-white/20 active:scale-[0.98]"
              >
                Plan Trip
              </Link>
            </div>
            <p className="mt-5 text-sm text-slate-300">
              <Link
                href="/community"
                className="font-medium text-amber-300 underline decoration-amber-500/50 underline-offset-4 transition-colors hover:text-amber-200"
              >
                Meet the community
              </Link>
            </p>
          </Reveal>

          <Reveal className="w-full" delayMs={120}>
            <HeroTripSearch />
          </Reveal>
        </div>
      </section>

      {/* Trust row — same three points, upgraded presentation */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white to-slate-50 py-16 md:py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 transition-transform duration-500 group-hover:scale-110">
                  <Users className="size-6" />
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                  500+ travelers hosted in 3 countries
                </p>
              </div>
              <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 transition-transform duration-500 group-hover:scale-110">
                  <ShieldCheck className="size-6" />
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                  Transparent policy and secure booking flow
                </p>
              </div>
              <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 transition-transform duration-500 group-hover:scale-110">
                  <Mountain className="size-6" />
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                  Curated itineraries, not rushed checklist tours
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Featured trips — same heading + grid */}
      <section className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5">
          <Reveal>
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                  Featured trips
                </h2>
              </div>
              <Link
                href="/trips"
                className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 transition-colors hover:text-amber-600"
              >
                See all
                <span aria-hidden>→</span>
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip, i) => (
              <Reveal key={trip.id} delayMs={i * 80}>
                <TripCard trip={trip} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Popular destinations — new */}
      <section className="border-y border-slate-200/80 bg-white py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5">
          <Reveal>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Popular destinations
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              A taste of where we go — tap through to see full itineraries.
            </p>
          </Reveal>
          <div className="mt-10 flex gap-5 overflow-x-auto pb-2 pt-1 snap-x snap-mandatory scrollbar-thin md:grid md:grid-cols-4 md:overflow-visible">
            {popular.map((item, i) => {
              const src =
                "imageUrl" in item && item.imageUrl
                  ? item.imageUrl
                  : resolveTripImageUrl(item.slug);
              return (
                <Reveal key={item.title} delayMs={i * 70} className="min-w-[78%] snap-center sm:min-w-[48%] md:min-w-0">
                  <Link
                    href={item.href}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-md ring-1 ring-slate-200/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Image
                      src={src}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 78vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-200">{item.subtitle}</p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why choose us — new (distinct from trust row) */}
      <section className="bg-gradient-to-b from-slate-50 to-white py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5">
          <Reveal>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              Why choose us
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Built for travelers who want energy, clarity, and a crew that shows up for you.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, i) => (
              <Reveal key={item.title} delayMs={i * 60}>
                <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 text-amber-700">
                    <item.icon className="size-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials — new */}
      <section className="bg-slate-100/80 py-16 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-5">
          <Reveal>
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                  Traveler stories
                </h2>
                <p className="mt-2 text-slate-600">Real voices from real departures.</p>
              </div>
              <Sparkles className="hidden size-10 text-amber-500 md:block" aria-hidden />
            </div>
          </Reveal>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delayMs={i * 80}>
                <article className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 overflow-hidden rounded-full ring-2 ring-amber-200/80">
                      <Image
                        src={t.image}
                        alt={t.name}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.place}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-0.5 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <span key={j} className="text-lg leading-none">
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">&ldquo;{t.text}&rdquo;</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band — new */}
      <section className="relative py-20 md:py-28">
        <Image
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80&auto=format&fit=crop"
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/75 to-slate-900/80" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
          <Reveal>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-white md:text-5xl">
              Ready for your next adventure?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-200">
              Lock your seat with a token, get clear next steps, and join a group that actually shows up
              for the experience.
            </p>
            <Link
              href="/trips"
              className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-10 py-3 text-base font-semibold text-white shadow-xl shadow-black/30 transition-all duration-300 hover:scale-[1.04] hover:from-amber-400 hover:to-orange-500 active:scale-[0.98]"
            >
              Explore Packages
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
