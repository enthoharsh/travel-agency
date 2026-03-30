import type { Trip } from "@/types/trip";
import { resolveTripImageUrl } from "@/lib/trip-media";

/**
 * JSON-LD graph: BreadcrumbList + Product (trip package with price offer).
 */
export function buildTripJsonLd(trip: Trip, siteUrl: string) {
  const pageUrl = `${siteUrl}/trips/${trip.slug}`;
  const imageUrl = resolveTripImageUrl(trip.slug, trip.imageUrl);
  const availability =
    trip.seatsLeft > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Trips", item: `${siteUrl}/trips` },
          { "@type": "ListItem", position: 3, name: trip.title, item: pageUrl },
        ],
      },
      {
        "@type": "Product",
        "@id": `${pageUrl}#trip`,
        name: trip.title,
        description: `${trip.destination} — ${trip.duration}. Group trip with transparent pricing and token booking.`,
        image: [imageUrl],
        brand: {
          "@type": "Brand",
          name: "The Nomad Project",
        },
        offers: {
          "@type": "Offer",
          url: pageUrl,
          priceCurrency: "INR",
          price: String(trip.priceFrom),
          availability,
          priceValidUntil: trip.startDate,
        },
      },
    ],
  };
}
