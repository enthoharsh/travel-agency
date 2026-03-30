import type { PortableTextBlock } from "@portabletext/types";
import { hasSanityEnv, sanityClient } from "./client";
import { postBySlugQuery, postSlugsQuery, postsListQuery } from "./queries";
import type { BlogPost, BlogPostListItem, RelatedTripRef } from "@/types/blog";

type SanityPostListRow = {
  _id: string;
  slug: string;
  title: string;
  publishedAt?: string | null;
  excerpt?: string | null;
  coverUrl?: string | null;
};

type SanityPostDetail = SanityPostListRow & {
  body?: PortableTextBlock[];
  relatedTrips?: RelatedTripRef[] | null;
};

function toListItem(row: SanityPostListRow): BlogPostListItem {
  return {
    id: row._id,
    slug: row.slug,
    title: row.title,
    publishedAt: row.publishedAt ?? null,
    excerpt: row.excerpt ?? null,
    coverUrl: row.coverUrl ?? null,
  };
}

export async function getBlogPosts(): Promise<BlogPostListItem[]> {
  if (!hasSanityEnv || !sanityClient) {
    return [];
  }
  try {
    const data = await sanityClient.fetch<SanityPostListRow[]>(postsListQuery);
    return (data ?? []).map(toListItem);
  } catch (error) {
    console.error("Failed to fetch blog posts from Sanity", error);
    return [];
  }
}

export async function getBlogPostSlugs(): Promise<string[]> {
  if (!hasSanityEnv || !sanityClient) {
    return [];
  }
  try {
    const data = await sanityClient.fetch<string[]>(postSlugsQuery);
    return data ?? [];
  } catch (error) {
    console.error("Failed to fetch blog slugs from Sanity", error);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!hasSanityEnv || !sanityClient) {
    return null;
  }
  try {
    const data = await sanityClient.fetch<SanityPostDetail | null>(postBySlugQuery, { slug });
    if (!data?.slug) {
      return null;
    }
    return {
      ...toListItem(data),
      body: Array.isArray(data.body) ? data.body : [],
      relatedTrips: (data.relatedTrips ?? []).filter((t) => t?.slug),
    };
  } catch (error) {
    console.error("Failed to fetch blog post from Sanity", error);
    return null;
  }
}
