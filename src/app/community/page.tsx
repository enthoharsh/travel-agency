import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Globe, Heart, MapPin, MessageCircle, Users } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Community & Host | Exoamb Travels",
    description:
      "Meet the founder behind Exoamb Travels — a host-led travel community built for people who want real experiences, not tourist traps.",
    alternates: { canonical: `${siteUrl}/community` },
    openGraph: {
      title: "Community & Host | Exoamb Travels",
      description: "Host-led group trips built around real people, genuine connections, and curated itineraries.",
      url: `${siteUrl}/community`,
      type: "website",
    },
  };
}

const values = [
  {
    icon: Users,
    title: "Small groups, big chemistry",
    text: "We cap every trip at 14–16 travelers. Large enough to have energy. Small enough for everyone to know each other by day 2.",
  },
  {
    icon: Globe,
    title: "Host-led, not cookie-cutter",
    text: "Every itinerary is built by someone who has actually walked the route — not copy-pasted from a template. We leave breathing room for spontaneity.",
  },
  {
    icon: Heart,
    title: "Community first",
    text: "A lot of travelers have returned for a second and third trip, and not just for the destination. The group becomes the reason.",
  },
  {
    icon: MapPin,
    title: "Off the beaten path",
    text: "Kazakhstan, Uzbekistan, and Thailand were not accidents. We pick destinations that reward curiosity over convenience.",
  },
];

const destinations = [
  {
    name: "Kazakhstan",
    tagline: "Central Asia's best-kept secret",
    description:
      "Steppe landscapes, cosmopolitan Almaty, and the surreal beauty of Charyn Canyon. A trip that changes your mental map of the world.",
    image:
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Uzbekistan",
    tagline: "Living history on the Silk Road",
    description:
      "Samarkand's blue domes, Bukhara's ancient lanes, and hospitality that has not changed in centuries. Architecture and culture at their most vivid.",
    image:
      "https://images.unsplash.com/photo-1590155764685-f1f4e5f7cf5d?w=800&q=80&auto=format&fit=crop",
  },
  {
    name: "Thailand",
    tagline: "Islands, temples, and real Thai food",
    description:
      "Beyond the tourist trail — local night markets, quiet beaches, and a pace of life that reminds you what a vacation should feel like.",
    image:
      "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80&auto=format&fit=crop",
  },
];

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I'd love to know more about your trips.")}`
  : null;

export default function CommunityPage() {
  return (
    <div className="bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 py-20 md:py-28">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1920&q=80&auto=format&fit=crop"
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 to-slate-950/80" />
        <div className="section-shell relative z-10">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300/95">
              Community &amp; Host
            </p>
            <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight text-white md:text-5xl">
              Travel with people who actually show up for the experience.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">
              Exoamb Travels is built around one idea: the best trips happen when you travel with the right
              people, on itineraries designed by someone who has actually lived the route.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/trips" className="btn-primary">
                Browse trips
              </Link>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  <MessageCircle className="size-4" />
                  Chat on WhatsApp
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Founder story */}
      <section className="section-spacing">
        <div className="section-shell">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl shadow-slate-900/20">
                <Image
                  src="https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=800&q=80&auto=format&fit=crop"
                  alt="Founder — Exoamb Travels"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                    Your Founder Name
                  </p>
                  <p className="mt-0.5 text-sm text-slate-300">Founder, Exoamb Travels</p>
                </div>
              </div>
            </Reveal>
            <Reveal delayMs={80}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                The host behind the trips
              </p>
              <h2 className="display-heading mt-3 text-3xl font-semibold md:text-4xl">
                Why I started this
              </h2>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
                <p>
                  I have always believed that the best stories come from places most people skip on the map.
                  After years of solo travel across Central Asia and Southeast Asia, I kept meeting the same
                  problem: incredible destinations, but no one to share them with who matched the energy.
                </p>
                <p>
                  Exoamb Travels started as a solution to that. Small-group trips built around real
                  itineraries — the ones I would take myself — for travelers who value depth over
                  checklists.
                </p>
                <p>
                  We have now hosted 500+ travelers across Kazakhstan, Uzbekistan, and Thailand. Most of
                  them come back. Some have become close friends. That&apos;s the whole point.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-6">
                <div>
                  <p className="text-2xl font-bold tabular-nums text-slate-900">500+</p>
                  <p className="text-sm text-slate-600">Travelers hosted</p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-slate-900">3</p>
                  <p className="text-sm text-slate-600">Countries covered</p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-slate-900">92%</p>
                  <p className="text-sm text-slate-600">Return or refer a friend</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-spacing border-y border-slate-200/80 bg-white">
        <div className="section-shell">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold md:text-4xl">What we stand for</h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Every decision — from group size to itinerary pacing — comes back to these four things.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((item, i) => (
              <Reveal key={item.title} delayMs={i * 70}>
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

      {/* Destination stories */}
      <section className="section-spacing">
        <div className="section-shell">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold md:text-4xl">Where we&apos;ve been</h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Each destination was chosen because we went there first and fell in love with it — not because
              it was trending.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {destinations.map((dest, i) => (
              <Reveal key={dest.name} delayMs={i * 80}>
                <article className="card-base overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={dest.image}
                      alt={dest.name}
                      fill
                      className="object-cover transition-transform duration-700 hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                        {dest.name}
                      </p>
                      <p className="text-xs text-amber-300">{dest.tagline}</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-slate-700">{dest.description}</p>
                    <Link
                      href={`/trips?destination=${encodeURIComponent(dest.name)}`}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-700 hover:text-amber-600"
                    >
                      View {dest.name} trips →
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-spacing bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="section-shell max-w-3xl text-center">
          <Reveal>
            <h2 className="display-heading text-3xl font-semibold md:text-4xl">
              Ready to travel with us?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
              Browse upcoming departures or ask us anything — we reply fast, and we mean it.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link href="/trips" className="btn-primary">
                See upcoming trips
              </Link>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-emerald-500"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp us
                </a>
              ) : (
                <Link href="/legal/contact-us" className="btn-ghost-light">
                  Contact us
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
