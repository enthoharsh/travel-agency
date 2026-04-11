import { trips as fallbackTrips } from "@/lib/trips";
import { getDb } from "@/lib/mongodb";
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
  description?: string | null;
  themes?: string[] | null;
  imageUrl?: string | null;
  images?: (string | null)[] | null;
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
    description: item.description ?? null,
    themes: Array.isArray(item.themes) ? item.themes.filter(Boolean) : [],
    imageUrl: item.imageUrl ?? undefined,
    images: Array.isArray(item.images) ? (item.images.filter(Boolean) as string[]) : [],
    rating: item.rating ?? undefined,
    itinerary: normalizeItinerary(item.itinerary),
    testimonials: normalizeTestimonials(item.testimonials),
  };
}

async function getOccupiedSeatsByTripSlug(slug: string): Promise<number> {
  try {
    const db = await getDb();
    const now = new Date();
    const [capturedRow, heldRow] = await Promise.all([
      db.collection("payments").aggregate<{ total: number }>([
        { $match: { status: "captured", tripSlug: slug } },
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1],
              },
            },
          },
        },
      ]).next(),
      db.collection("booking_intents").aggregate<{ total: number }>([
        {
          $match: {
            status: "initiated",
            tripSlug: slug,
            expiresAt: { $gt: now },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1],
              },
            },
          },
        },
      ]).next(),
    ]);
    return Number(capturedRow?.total ?? 0) + Number(heldRow?.total ?? 0);
  } catch {
    return 0;
  }
}

async function getOccupiedSeatsByTripSlugs(slugs: string[]): Promise<Map<string, number>> {
  try {
    const db = await getDb();
    const now = new Date();
    const [capturedRows, heldRows] = await Promise.all([
      db.collection("payments").aggregate<{ _id: string; total: number }>([
        { $match: { status: "captured", tripSlug: { $in: slugs } } },
        {
          $group: {
            _id: "$tripSlug",
            total: {
              $sum: {
                $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1],
              },
            },
          },
        },
      ]).toArray(),
      db.collection("booking_intents").aggregate<{ _id: string; total: number }>([
        {
          $match: {
            status: "initiated",
            tripSlug: { $in: slugs },
            expiresAt: { $gt: now },
          },
        },
      {
        $group: {
            _id: "$tripSlug",
          total: {
            $sum: {
              $cond: [{ $gt: ["$personCount", 0] }, "$personCount", 1],
            },
          },
        },
        },
      ]).toArray(),
    ]);
    const out = new Map<string, number>();
    for (const row of capturedRows) out.set(row._id, Number(row.total) || 0);
    for (const row of heldRows) out.set(row._id, (out.get(row._id) ?? 0) + (Number(row.total) || 0));
    return out;
  } catch {
    return new Map();
  }
}

function withEffectiveSeats(base: Trip, paidSeats: number): Trip {
  const remaining = Math.max(0, base.seatsLeft - paidSeats);
  return { ...base, seatsLeft: remaining };
}

export async function getTrips() {
  if (!hasSanityEnv || !sanityClient) {
    const seatMap = await getOccupiedSeatsByTripSlugs(fallbackTrips.map((t) => t.slug));
    return fallbackTrips.map((t) => withEffectiveSeats(t, seatMap.get(t.slug) ?? 0));
  }

  try {
    const data = await sanityClient.fetch<SanityTrip[]>(tripsQuery);
    if (!data?.length) {
      return fallbackTrips;
    }
    const mapped = data.map(toTrip);
    const seatMap = await getOccupiedSeatsByTripSlugs(mapped.map((t) => t.slug));
    return mapped.map((t) => withEffectiveSeats(t, seatMap.get(t.slug) ?? 0));
  } catch (error) {
    console.error("Failed to fetch trips from Sanity", error);
    return fallbackTrips;
  }
}

export async function getTripBySlug(slug: string) {
  if (!hasSanityEnv || !sanityClient) {
    const trip = fallbackTrips.find((t) => t.slug === slug);
    if (!trip) return undefined;
    const occupiedSeats = await getOccupiedSeatsByTripSlug(slug);
    return withEffectiveSeats(trip, occupiedSeats);
  }

  try {
    const data = await sanityClient.fetch<SanityTrip | null>(tripBySlugQuery, { slug });
    if (!data) {
      return fallbackTrips.find((trip) => trip.slug === slug);
    }
    const trip = toTrip(data);
    const occupiedSeats = await getOccupiedSeatsByTripSlug(slug);
    return withEffectiveSeats(trip, occupiedSeats);
  } catch (error) {
    console.error("Failed to fetch trip by slug from Sanity", error);
    return fallbackTrips.find((trip) => trip.slug === slug);
  }
}
