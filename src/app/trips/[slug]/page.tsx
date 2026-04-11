import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageCircle, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { TripPageHero } from "@/components/trip/trip-page-hero";
import { TripItinerary } from "@/components/trip/trip-itinerary";
import { TripEnquiryForm } from "@/components/trip/trip-enquiry-form";
import { TripMobileBookingBar } from "@/components/trip/trip-mobile-booking-bar";
import { TripReserveButton } from "@/components/trip/trip-reserve-button";
import { TripTestimonials } from "@/components/trip/trip-testimonials";
import { TripGallery } from "@/components/trip/trip-gallery";
import { buildTripJsonLd } from "@/lib/seo/trip-jsonld";
import { getSiteUrl } from "@/lib/site-url";
import { resolveTripImageUrl } from "@/lib/trip-media";
import { getTripBySlug } from "@/lib/sanity/trips";

type TripDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: TripDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) {
    return { title: "Trip | Exoamb Travels" };
  }
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}/trips/${trip.slug}`;
  const ogImage = resolveTripImageUrl(trip.slug, trip.imageUrl);

  return {
    title: `${trip.title} | Exoamb Travels`,
    description: `${trip.destination} — ${trip.duration}. Group trip with transparent pricing and token booking.`,
    alternates: { canonical },
    openGraph: {
      title: trip.title,
      description: `${trip.destination} — ${trip.duration}. From Rs. ${trip.priceFrom.toLocaleString("en-IN")}.`,
      url: canonical,
      type: "website",
      images: [{ url: ogImage, alt: trip.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: trip.title,
      description: `${trip.destination} · ${trip.duration}`,
    },
  };
}

export default async function TripDetailPage({ params }: TripDetailPageProps) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);

  if (!trip) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const tripJsonLd = buildTripJsonLd(trip, siteUrl);
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const waHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi! I'm interested in "${trip.title}" and have a few questions.`)}`
    : null;

  return (
    <div className="pb-28 lg:pb-12">
      <JsonLd data={tripJsonLd} />
      <TripPageHero trip={trip} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-10 md:pt-14">
        <section className="mb-8 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-amber-50/60 via-white to-white p-4 md:p-5">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 text-xs font-semibold uppercase tracking-wide text-slate-700 md:flex-wrap md:overflow-visible">
            <a href="#trip-highlights" className="rounded-full bg-white px-3 py-1.5 ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
              Highlights
            </a>
            <a href="#trip-itinerary" className="rounded-full bg-white px-3 py-1.5 ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
              Itinerary
            </a>
            <a href="#trip-inclusions" className="rounded-full bg-white px-3 py-1.5 ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
              Inclusions
            </a>
            <a href="#trip-enquiry" className="rounded-full bg-white px-3 py-1.5 ring-1 ring-slate-200 transition-colors hover:bg-slate-50">
              Talk to team
            </a>
            <span className="whitespace-nowrap rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-800 ring-1 ring-emerald-200">
              {trip.seatsLeft} seats currently available
            </span>
          </div>
        </section>
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-12">
          <div className="space-y-8">
            {trip.description && (
              <section className="scroll-mt-28 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
                <p className="text-base leading-relaxed text-slate-700">{trip.description}</p>
              </section>
            )}

            {(trip.images?.length ?? 0) > 0 && (
              <TripGallery images={trip.images!} tripTitle={trip.title} />
            )}

            <section id="trip-highlights" className="scroll-mt-28 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-amber-600" aria-hidden />
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
                  Trip Highlights
                </h2>
              </div>
              <ul className="mt-5 space-y-3">
                {trip.highlights.map((point) => (
                  <li key={point} className="flex gap-3 text-slate-700">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden />
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div id="trip-itinerary" className="scroll-mt-28">
              <TripItinerary days={trip.itinerary} />
            </div>

            <section id="trip-inclusions" className="scroll-mt-28 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
                Inclusions
              </h2>
              <ul className="mt-5 space-y-3">
                {trip.inclusions.map((item) => (
                  <li key={item} className="flex gap-3 text-slate-700">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:p-8">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900 md:text-2xl">
                Exclusions
              </h2>
              <ul className="mt-5 space-y-3">
                {trip.exclusions.map((item) => (
                  <li key={item} className="flex gap-3 text-slate-700">
                    <XCircle className="mt-0.5 size-5 shrink-0 text-rose-400" aria-hidden />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <TripTestimonials items={trip.testimonials} />

            <div id="trip-enquiry" className="scroll-mt-28">
              <TripEnquiryForm tripSlug={trip.slug} tripTitle={trip.title} />
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-900/10">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Starts from</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
                  Rs. {trip.priceFrom.toLocaleString("en-IN")}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Token: Rs. {trip.tokenAmount.toLocaleString("en-IN")}
                </p>
                <p className="mt-3 text-sm font-semibold text-amber-800">Only {trip.seatsLeft} seats left</p>
                <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/80 p-3 text-xs text-emerald-900">
                  <p className="inline-flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="size-4" />
                    Secure booking reassurance
                  </p>
                  <p className="mt-1.5 leading-relaxed">
                    Token payments are processed via Razorpay and each booking gets tracked against customer details.
                  </p>
                </div>

                <a
                  href="#trip-enquiry"
                  className="btn-primary mt-6 flex w-full"
                >
                  Enquire now
                </a>

                <div className="mt-3">
                  <TripReserveButton
                    tripSlug={trip.slug}
                    tripTitle={trip.title}
                    tokenAmount={trip.tokenAmount}
                    seatsLeft={trip.seatsLeft}
                  />
                </div>

                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500"
                  >
                    <MessageCircle className="size-4" />
                    Ask us on WhatsApp
                  </a>
                ) : (
                  <Link
                    href="/legal/contact-us"
                    className="mt-4 block text-center text-sm font-medium text-slate-700 underline underline-offset-4 hover:text-slate-900"
                  >
                    Need help? Talk to support
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <TripMobileBookingBar
        priceFrom={trip.priceFrom}
        tokenAmount={trip.tokenAmount}
        seatsLeft={trip.seatsLeft}
        tripSlug={trip.slug}
        tripTitle={trip.title}
        enquiryHref="#trip-enquiry"
        whatsappHref={waHref ?? undefined}
      />
    </div>
  );
}
