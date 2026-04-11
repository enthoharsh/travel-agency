import Image from "next/image";
import Link from "next/link";
import {
  Headphones,
  HeartHandshake,
  Map as MapIcon,
  Mountain,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { TripCard } from "@/components/shared/trip-card";
import { HeroTripSearch } from "@/components/home/hero-trip-search";
import { Reveal } from "@/components/ui/reveal";
import type { Trip, TripTestimonial } from "@/types/trip";
import { resolveTripImageUrl } from "@/lib/trip-media";

const whyItems = [
  {
    icon: Users,
    title: "Small groups",
    text: "Intentional group sizes so every traveler gets attention — not a bus full of strangers.",
  },
  {
    icon: MapIcon,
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


const quickFilters = [
  { label: "Budget under Rs. 60k", href: "/trips?budget=under-60000" },
  { label: "Summer departures", href: "/trips?month=May" },
  { label: "First international trip", href: "/trips?destination=Thailand" },
  { label: "Culture and history", href: "/trips?destination=Uzbekistan" },
];

const partnerProof = ["Razorpay Secure Checkout", "Small Group Certified", "Verified Departure Hosts", "24x7 Trip Support"];

const fallbackTestimonials = [
  {
    name: "Ananya K.",
    place: "Bengaluru",
    text: "Exoamb Travels felt less like a tour and more like traveling with friends who actually care.",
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
  sanityTestimonials?: TripTestimonial[];
};

export function HomeContent({ trips, sanityTestimonials = [] }: HomeContentProps) {
  const popular = Array.from(
    trips.reduce((acc, trip) => {
      const key = trip.destination.trim();
      if (!key) return acc;
      const existing = acc.get(key);
      if (existing) {
        existing.count += 1;
        return acc;
      }
      acc.set(key, {
        title: key,
        count: 1,
        slug: trip.slug,
        imageUrl: trip.imageUrl,
      });
      return acc;
    }, new Map<string, { title: string; count: number; slug: string; imageUrl?: string }>()),
  )
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 4)
    .map(([, item]) => ({
      title: item.title,
      subtitle: `${item.count} departure${item.count > 1 ? "s" : ""} available`,
      href: `/trips?destination=${encodeURIComponent(item.title)}`,
      slug: item.slug,
      imageUrl: item.imageUrl,
    }));

  return (
    <div className="bg-slate-50">
      {/* Hero — same copy + enhanced visuals */}
      <section className="relative -mt-16 min-h-[min(100dvh,920px)] overflow-hidden">
        {/* Fallback image — always present for SSR / no-video environments */}
        <Image
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=85&auto=format&fit=crop"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        {/* Video hero — aerial coastal travel footage (Mixkit, royalty-free) */}
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="https://assets.mixkit.co/videos/5363/5363-thumb-720-0.jpg"
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        >
          <source src="https://assets.mixkit.co/videos/5363/5363-1080.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/55 to-slate-950/92" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent" />

        <div className="section-shell relative z-10 flex min-h-[min(100dvh,920px)] flex-col justify-center pb-16 pt-24 md:pb-24 md:pt-28">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300/95">
              Group Trips by Exoamb Travels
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
              <Link href="/trips" className="btn-primary">
                Explore Packages
              </Link>
              <Link
                href="/contact"
                className="btn-ghost-light"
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
            <div className="mt-8 flex gap-2 overflow-x-auto pb-1 text-xs font-semibold uppercase tracking-wide text-slate-100/90 md:flex-wrap md:overflow-visible">
              {partnerProof.map((item) => (
                <span key={item} className="whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                  {item}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal className="w-full" delayMs={120}>
            <HeroTripSearch />
          </Reveal>
        </div>
      </section>

      {/* Trust row — same three points, upgraded presentation */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white to-slate-50 py-16 md:py-20">
        <div className="section-shell">
          <Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="card-base group p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 transition-transform duration-500 group-hover:scale-110">
                  <Users className="size-6" />
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                  500+ travelers hosted in 3 countries
                </p>
              </div>
              <div className="card-base group p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 transition-transform duration-500 group-hover:scale-110">
                  <ShieldCheck className="size-6" />
                </div>
                <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">
                  Transparent policy and secure booking flow
                </p>
              </div>
              <div className="card-base group p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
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
      <section className="section-spacing">
        <div className="section-shell">
          <Reveal>
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="display-heading text-3xl font-semibold md:text-4xl">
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
          <Reveal delayMs={80}>
            <div className="mb-8 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
              {quickFilters.map((filter) => (
                <Link
                  key={filter.label}
                  href={filter.href}
                  className="inline-flex min-h-[40px] whitespace-nowrap items-center rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 transition-colors hover:border-amber-300 hover:bg-amber-100"
                >
                  {filter.label}
                </Link>
              ))}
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
      <section className="section-spacing border-y border-slate-200/80 bg-white">
        <div className="section-shell">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold md:text-4xl">
              Popular destinations
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              A taste of where we go — tap through to see full itineraries.
            </p>
          </Reveal>
          <div className="mt-10 flex gap-5 overflow-x-auto pb-2 pt-1 snap-x snap-mandatory scrollbar-thin md:grid md:grid-cols-4 md:overflow-visible">
            {popular.map((item, i) => {
              const src = item.imageUrl || resolveTripImageUrl(item.slug);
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
      <section className="section-spacing bg-gradient-to-b from-slate-50 to-white">
        <div className="section-shell">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold md:text-4xl">
              Why choose us
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Built for travelers who want energy, clarity, and a crew that shows up for you.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, i) => (
              <Reveal key={item.title} delayMs={i * 60}>
                <div className="card-base h-full p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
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

      {/* Testimonials */}
      <section className="section-spacing bg-slate-100/80">
        <div className="section-shell">
          <Reveal>
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="display-heading text-3xl font-semibold md:text-4xl">
                  Traveler stories
                </h2>
                <p className="mt-2 text-slate-600">Real voices from real departures.</p>
              </div>
              <Sparkles className="hidden size-10 text-amber-500 md:block" aria-hidden />
            </div>
          </Reveal>
          <Reveal delayMs={70}>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="card-base flex items-center gap-3 p-4">
                <HeartHandshake className="size-5 text-emerald-600" />
                <p className="text-sm font-medium text-slate-700">92% travelers book with us again or refer a friend</p>
              </div>
              <div className="card-base flex items-center gap-3 p-4">
                <Users className="size-5 text-indigo-600" />
                <p className="text-sm font-medium text-slate-700">Average 10-16 travelers per departure for better chemistry</p>
              </div>
              <div className="card-base flex items-center gap-3 p-4">
                <ShieldCheck className="size-5 text-amber-600" />
                <p className="text-sm font-medium text-slate-700">Clear payment milestones with secure checkout and receipts</p>
              </div>
            </div>
          </Reveal>
          {sanityTestimonials.length > 0 ? (
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {sanityTestimonials.slice(0, 6).map((t, i) => (
                <Reveal key={t.id} delayMs={i * 80}>
                  <article className="card-base flex h-full flex-col p-6 shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                    <div className="flex items-center gap-3">
                      {t.avatarUrl ? (
                        <div className="relative size-12 overflow-hidden rounded-full ring-2 ring-amber-200/80">
                          <Image
                            src={t.avatarUrl}
                            alt={t.name}
                            width={48}
                            height={48}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-full bg-amber-100 ring-2 ring-amber-200/80">
                          <span className="text-lg font-bold text-amber-700">{t.name.charAt(0)}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{t.name}</p>
                        {t.role && <p className="text-xs text-slate-500">{t.role}</p>}
                      </div>
                    </div>
                    {t.rating && (
                      <div className="mt-4 flex gap-0.5 text-amber-400">
                        {Array.from({ length: t.rating }).map((_, j) => (
                          <span key={j} className="text-lg leading-none">★</span>
                        ))}
                      </div>
                    )}
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {fallbackTestimonials.map((t, i) => (
                <Reveal key={t.name} delayMs={i * 80}>
                  <article className="card-base flex h-full flex-col p-6 shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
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
                        <span key={j} className="text-lg leading-none">★</span>
                      ))}
                    </div>
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">&ldquo;{t.text}&rdquo;</p>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
          <Reveal delayMs={120}>
            <div className="mt-8 text-center">
              <Link
                href="/reviews"
                className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 transition-colors hover:text-amber-600"
              >
                Read all traveler reviews →
              </Link>
            </div>
          </Reveal>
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
        <div className="section-shell relative z-10 max-w-4xl text-center">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold text-white md:text-5xl">
              Ready for your next adventure?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-200">
              Lock your seat with a token, get clear next steps, and join a group that actually shows up
              for the experience.
            </p>
            <Link href="/trips" className="btn-primary mt-8 min-h-[52px] px-10 text-base shadow-xl shadow-black/30">
              Explore Packages
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
