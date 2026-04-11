import groq from "groq";

export const tripsQuery = groq`*[_type == "trip"] | order(startDate asc) {
  _id,
  "slug": slug.current,
  title,
  destination,
  duration,
  startDate,
  priceFrom,
  tokenAmount,
  seatsLeft,
  inclusions,
  exclusions,
  highlights,
  description,
  themes,
  "imageUrl": coverImage.asset->url,
  "images": images[].asset->url,
  rating
}`;

export const tripBySlugQuery = groq`*[_type == "trip" && slug.current == $slug][0] {
  _id,
  "slug": slug.current,
  title,
  destination,
  duration,
  startDate,
  priceFrom,
  tokenAmount,
  seatsLeft,
  inclusions,
  exclusions,
  highlights,
  description,
  themes,
  "imageUrl": coverImage.asset->url,
  "images": images[].asset->url,
  rating,
  "itinerary": itinerary[] {
    dayNumber,
    title,
    summary,
    activities
  },
  "testimonials": featuredTestimonials[]-> {
    "id": _id,
    authorName,
    quote,
    authorRole,
    "avatarUrl": avatar.asset->url,
    rating
  }
}`;

export const siteSettingsQuery = groq`*[_type == "siteSettings"][0] {
  siteTitle,
  "logoUrl": brandLogo.asset->url,
  supportEmail,
  supportPhone,
  addressLine,
  instagramUrl,
  twitterUrl,
  facebookUrl
}`;

export const allTestimonialsQuery = groq`*[_type == "testimonial"] | order(_createdAt desc) {
  "id": _id,
  authorName,
  quote,
  authorRole,
  "avatarUrl": avatar.asset->url,
  rating
}`;

export const topTripsQuery = groq`*[_type == "trip"] | order(startDate asc)[0...3] {
  "slug": slug.current,
  title
}`;

export const postsListQuery = groq`*[_type == "post" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  publishedAt,
  excerpt,
  "coverUrl": coverImage.asset->url
}`;

export const postSlugsQuery = groq`*[_type == "post" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())].slug.current`;

export const postBySlugQuery = groq`*[_type == "post" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  publishedAt,
  excerpt,
  body,
  "coverUrl": coverImage.asset->url,
  "relatedTrips": relatedTrips[]-> {
    "id": _id,
    "slug": slug.current,
    title,
    destination,
    "imageUrl": coverImage.asset->url
  }
}`;
