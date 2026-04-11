import type { TripTestimonial } from "@/types/trip";
import { hasSanityEnv, sanityClient } from "./client";
import { allTestimonialsQuery } from "./queries";

type SanityTestimonial = {
  id: string;
  authorName?: string | null;
  quote?: string | null;
  authorRole?: string | null;
  avatarUrl?: string | null;
  rating?: number | null;
};

function normalize(row: SanityTestimonial): TripTestimonial {
  return {
    id: row.id,
    name: row.authorName?.trim() || "Traveler",
    quote: row.quote?.trim() ?? "",
    role: row.authorRole?.trim() ?? null,
    avatarUrl: row.avatarUrl ?? null,
    rating: typeof row.rating === "number" ? row.rating : null,
  };
}

export async function getAllTestimonials(): Promise<TripTestimonial[]> {
  if (!hasSanityEnv || !sanityClient) return [];
  try {
    const data = await sanityClient.fetch<SanityTestimonial[]>(allTestimonialsQuery);
    if (!data?.length) return [];
    return data.filter((t) => t?.id && t.quote?.trim()).map(normalize);
  } catch (error) {
    console.error("Failed to fetch testimonials from Sanity", error);
    return [];
  }
}
