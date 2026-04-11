import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/sanity/posts";
import { getTrips } from "@/lib/sanity/trips";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/trips",
    "/destinations",
    "/blog",
    "/community",
    "/reviews",
    "/faqs",
    "/contact",
    "/legal/privacy-policy",
    "/legal/terms-and-conditions",
  ];

  const staticPages = staticRoutes.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const trips = await getTrips();
  const tripPages = trips.map((trip) => ({
    url: `${baseUrl}/trips/${trip.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const blogPosts = await getBlogPosts();
  const blogPages = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));

  return [...staticPages, ...tripPages, ...blogPages];
}
