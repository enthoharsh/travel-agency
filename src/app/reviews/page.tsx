export const revalidate = 3600;

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeartHandshake, MessageCircle, Star, Users } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { getAllTestimonials } from "@/lib/sanity/testimonials";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Traveler Reviews | Exoamb Travels",
    description:
      "Real stories from real travelers. See what past trip members say about traveling with Exoamb Travels.",
    alternates: { canonical: `${siteUrl}/reviews` },
    openGraph: {
      title: "Traveler Reviews | Exoamb Travels",
      description: "Authentic reviews from our travel community.",
      url: `${siteUrl}/reviews`,
      type: "website",
    },
  };
}

const fallbackReviews = [
  {
    id: "1",
    name: "Ananya K.",
    role: "Bengaluru · Kazakhstan trip",
    quote:
      "Exoamb Travels felt less like a tour and more like traveling with friends who actually care. I booked again within a week of getting back.",
    rating: 5,
    avatarUrl: null as string | null,
  },
  {
    id: "2",
    name: "Rohan M.",
    role: "Mumbai · Thailand trip",
    quote:
      "Clear pricing, smooth token booking, and the group energy was unreal. The host is present and responsive the entire time. Already on my third trip.",
    rating: 5,
    avatarUrl: null as string | null,
  },
  {
    id: "3",
    name: "Priya S.",
    role: "Delhi · Uzbekistan trip",
    quote:
      "Finally a travel brand that respects your time and sanity. Itinerary had breathing room and magic — not back-to-back sightseeing like a class trip.",
    rating: 5,
    avatarUrl: null as string | null,
  },
  {
    id: "4",
    name: "Karan T.",
    role: "Hyderabad · Kazakhstan trip",
    quote:
      "Went solo, came back with four new friends I am still in touch with. That is what I was looking for and got exactly that.",
    rating: 5,
    avatarUrl: null as string | null,
  },
  {
    id: "5",
    name: "Meera L.",
    role: "Pune · Thailand trip",
    quote:
      "Small group size makes all the difference. You are not herded around — you are actually experiencing the place together.",
    rating: 5,
    avatarUrl: null as string | null,
  },
  {
    id: "6",
    name: "Arjun R.",
    role: "Chennai · Uzbekistan trip",
    quote:
      "From the moment I paid the token to when I landed back home, the communication was consistent and reliable. Zero anxiety trip.",
    rating: 4,
    avatarUrl: null as string | null,
  },
];

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I'd love to know more about upcoming trips.")}`
  : null;

export default async function ReviewsPage() {
  const sanityReviews = await getAllTestimonials();
  const reviews = sanityReviews.length > 0 ? sanityReviews : fallbackReviews;

  const totalReviews = reviews.length;
  const avgRating =
    reviews.reduce((sum, r) => sum + (r.rating ?? 5), 0) / (totalReviews || 1);

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <div className="section-shell">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">
            Wall of fame
          </p>
          <h1 className="display-heading mt-2 text-3xl font-semibold md:text-4xl">
            Traveler Reviews
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Real stories, real people, real trips. No editing, no stock photos.
          </p>
        </Reveal>

        {/* Stats strip */}
        <Reveal delayMs={60}>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="card-base flex items-center gap-4 p-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                <Star className="size-6" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900">
                  {avgRating.toFixed(1)}
                </p>
                <p className="text-sm text-slate-600">Average rating</p>
              </div>
            </div>
            <div className="card-base flex items-center gap-4 p-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600">
                <Users className="size-6" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900">500+</p>
                <p className="text-sm text-slate-600">Travelers hosted</p>
              </div>
            </div>
            <div className="card-base flex items-center gap-4 p-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                <HeartHandshake className="size-6" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900">92%</p>
                <p className="text-sm text-slate-600">Return or refer a friend</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Reviews grid */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, i) => (
            <Reveal key={review.id} delayMs={i * 50}>
              <article className="card-base flex h-full flex-col p-6 shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-start gap-3">
                  {review.avatarUrl ? (
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-amber-200/80">
                      <Image
                        src={review.avatarUrl}
                        alt={review.name}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500">
                      <span className="text-lg font-bold text-white">
                        {review.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{review.name}</p>
                    {review.role && (
                      <p className="truncate text-xs text-slate-500">{review.role}</p>
                    )}
                  </div>
                </div>
                {review.rating && (
                  <div className="mt-4 flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        className={`size-4 ${j < review.rating! ? "fill-current" : "text-slate-200"}`}
                      />
                    ))}
                  </div>
                )}
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* CTA */}
        <Reveal delayMs={100}>
          <div className="mt-14 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-8 text-center">
            <h2 className="display-heading text-2xl font-semibold">Ready to create your own story?</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
              Browse upcoming departures or reach out — we will find the right trip for you.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/trips" className="btn-primary">
                Browse trips
              </Link>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-emerald-500"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp us
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
