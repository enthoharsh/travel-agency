import type { PortableTextBlock } from "@portabletext/types";

export type BlogPostListItem = {
  id: string;
  slug: string;
  title: string;
  publishedAt: string | null;
  excerpt: string | null;
  coverUrl: string | null;
};

export type RelatedTripRef = {
  id: string;
  slug: string;
  title: string;
  destination?: string | null;
  imageUrl?: string | null;
};

export type BlogPost = BlogPostListItem & {
  body: PortableTextBlock[];
  relatedTrips: RelatedTripRef[];
};
