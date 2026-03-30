/** Fallback hero images when CMS has no cover image (Unsplash — stable IDs). */
const FALLBACK_IMAGES: Record<string, string> = {
  "kazakhstan-summer-circuit":
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  "thailand-island-vibes":
    "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200&q=80",
  "uzbekistan-heritage-trail":
    "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200&q=80",
};

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80";

export function resolveTripImageUrl(slug: string, imageUrl?: string | null) {
  if (imageUrl) return imageUrl;
  return FALLBACK_IMAGES[slug] ?? DEFAULT_IMAGE;
}

export function resolveTripRating(rating?: number | null) {
  if (typeof rating === "number" && rating > 0 && rating <= 5) return rating;
  return 4.9;
}
