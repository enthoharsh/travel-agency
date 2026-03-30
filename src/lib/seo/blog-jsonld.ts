import { getSiteUrl } from "@/lib/site-url";

export function buildBlogArticleJsonLd(params: {
  title: string;
  slug: string;
  publishedAt: string | null;
  excerpt: string | null;
  coverUrl: string | null;
}) {
  const base = getSiteUrl();
  const url = `${base}/blog/${params.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.excerpt?.trim() || params.title,
    datePublished: params.publishedAt ?? undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    ...(params.coverUrl
      ? {
          image: [params.coverUrl],
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: "The Nomad Project",
      url: base,
    },
  };
}
