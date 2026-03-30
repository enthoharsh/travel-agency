import { trips as fallbackTrips } from "@/lib/trips";
import type { ItineraryDay, Trip, TripTestimonial } from "@/types/trip";
import { hasSanityEnv, sanityClient } from "./client";
import { tripBySlugQuery, tripsQuery } from "./queries";

type SanityItineraryDay = {
  dayNumber?: number;
  title?: string;
  summary?: string | null;
  activities?: string[] | null;
};

type SanityTestimonialRow = {
  id: string;
  authorName?: string | null;
  quote?: string | null;
  authorRole?: string | null;
  avatarUrl?: string | null;
  rating?: number | null;
};

type SanityTrip = {
  _id: string;
  slug: string;
  title: string;
  destination?: string;
  duration?: string;
  startDate?: string;
  priceFrom?: number;
  tokenAmount?: number;
  seatsLeft?: number;
  inclusions?: string[];
  exclusions?: string[];
  highlights?: string[];
  imageUrl?: string | null;
  rating?: number | null;
  itinerary?: SanityItineraryDay[] | null;
  testimonials?: SanityTestimonialRow[] | null;
};

function normalizeItinerary(raw: SanityItineraryDay[] | null | undefined): ItineraryDay[] {
  if (!raw?.length) return [];
  return raw
    .filter((d) => d != null && typeof d.dayNumber === "number")
    .sort((a, b) => (a.dayNumber ?? 0) - (b.dayNumber ?? 0))
    .map((d) => ({
      dayNumber: d.dayNumber as number,
      title: d.title?.trim() || `Day ${d.dayNumber}`,
      summary: d.summary?.trim() || null,
      activities: Array.isArray(d.activities) ? d.activities.filter(Boolean) : [],
    }));
}

function normalizeTestimonials(raw: SanityTestimonialRow[] | null | undefined): TripTestimonial[] {
  if (!raw?.length) return [];
  return raw
    .filter((t) => t?.id && t.quote?.trim())
    .map((t) => ({
      id: t.id,
      name: t.authorName?.trim() || "Traveler",
      quote: t.quote!.trim(),
      role: t.authorRole?.trim() || null,
      avatarUrl: t.avatarUrl ?? null,
      rating: typeof t.rating === "number" ? t.rating : null,
    }));
}

function toTrip(item: SanityTrip): Trip {
  return {
    id: item._id,
    slug: item.slug,
    title: item.title,
    destination: item.destination ?? "Destination TBA",
    duration: item.duration ?? "Duration TBA",
    startDate: item.startDate ?? new Date().toISOString(),
    priceFrom: item.priceFrom ?? 0,
    tokenAmount: item.tokenAmount ?? 0,
    seatsLeft: item.seatsLeft ?? 0,
    inclusions: item.inclusions ?? [],
    exclusions: item.exclusions ?? [],
    highlights: item.highlights ?? [],
    imageUrl: item.imageUrl ?? undefined,
    rating: item.rating ?? undefined,
    itinerary: normalizeItinerary(item.itinerary),
    testimonials: normalizeTestimonials(item.testimonials),
  };
}

export async function getTrips() {
  if (!hasSanityEnv || !sanityClient) {
    return fallbackTrips;
  }

  try {
    const data = await sanityClient.fetch<SanityTrip[]>(tripsQuery);
    if (!data?.length) {
      return fallbackTrips;
    }
    return data.map(toTrip);
  } catch (error) {
    console.error("Failed to fetch trips from Sanity", error);
    return fallbackTrips;
  }
}

export async function getTripBySlug(slug: string) {
  if (!hasSanityEnv || !sanityClient) {
    return fallbackTrips.find((trip) => trip.slug === slug);
  }

  try {
    const data = await sanityClient.fetch<SanityTrip | null>(tripBySlugQuery, { slug });
    if (!data) {
      return fallbackTrips.find((trip) => trip.slug === slug);
    }
    return toTrip(data);
  } catch (error) {
    console.error("Failed to fetch trip by slug from Sanity", error);
    return fallbackTrips.find((trip) => trip.slug === slug);
  }
}
