export type ItineraryDay = {
  dayNumber: number;
  title: string;
  summary?: string | null;
  activities: string[];
};

export type TripTestimonial = {
  id: string;
  name: string;
  quote: string;
  role?: string | null;
  avatarUrl?: string | null;
  rating?: number | null;
};

export type Trip = {
  id: string;
  slug: string;
  title: string;
  destination: string;
  duration: string;
  startDate: string;
  priceFrom: number;
  tokenAmount: number;
  seatsLeft: number;
  inclusions: string[];
  exclusions: string[];
  highlights: string[];
  /** Optional cover image URL (Sanity asset or external). */
  imageUrl?: string;
  /** Additional gallery image URLs from Sanity. */
  images?: string[];
  /** Short introductory paragraph for the trip (2–4 sentences). */
  description?: string | null;
  /** Theme tags used for filtering on /destinations (e.g. "adventure", "mountains"). */
  themes?: string[];
  /** Optional average rating 1–5. */
  rating?: number;
  /** Day-by-day itinerary from Sanity (optional). */
  itinerary: ItineraryDay[];
  /** Curated testimonials for this trip (optional). */
  testimonials: TripTestimonial[];
};
