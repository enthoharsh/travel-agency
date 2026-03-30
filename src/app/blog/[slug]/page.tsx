import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin } from "lucide-react";
import { PortableTextBody } from "@/components/blog/portable-text-body";
import { JsonLd } from "@/components/seo/json-ld";
import { getBlogPostBySlug, getBlogPostSlugs } from "@/lib/sanity/posts";
import { buildBlogArticleJsonLd } from "@/lib/seo/blog-jsonld";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getBlogPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Post not found" };
  }
  const url = `${getSiteUrl()}/blog/${post.slug}`;
  return {
    title: `${post.title} | The Nomad Project`,
    description: post.excerpt?.trim() || post.title,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt?.trim() || post.title,
      url,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      images: post.coverUrl ? [{ url: post.coverUrl }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const jsonLd = buildBlogArticleJsonLd({
    title: post.title,
    slug: post.slug,
    publishedAt: post.publishedAt,
    excerpt: post.excerpt,
    coverUrl: post.coverUrl,
  });

  const dateLabel = formatDate(post.publishedAt);

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
        <div className="mx-auto w-full max-w-3xl px-5">
          <nav className="text-sm text-slate-500">
            <Link href="/blog" className="font-medium text-amber-800 hover:underline">
              Journal
            </Link>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-700">{post.title}</span>
          </nav>

          <header className="mt-6">
            {dateLabel ? (
              <p className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="size-4 shrink-0" aria-hidden />
                {dateLabel}
              </p>
            ) : null}
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold leading-tight tracking-tight text-slate-900 md:text-4xl">
              {post.title}
            </h1>
            {post.excerpt ? (
              <p className="mt-4 text-lg leading-relaxed text-slate-600">{post.excerpt}</p>
            ) : null}
          </header>

          {post.coverUrl ? (
            <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-100 shadow-lg shadow-slate-900/10">
              <Image
                src={post.coverUrl}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 48rem"
                priority
              />
            </div>
          ) : null}

          <div className="mt-10">
            <PortableTextBody value={post.body} />
          </div>

          {post.relatedTrips.length > 0 ? (
            <section className="mt-16 border-t border-slate-200 pt-12">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900">
                Related trips
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ready to go? Explore these departures — internal links for SEO and conversion.
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {post.relatedTrips.map((trip) => (
                  <li key={trip.id}>
                    <Link
                      href={`/trips/${trip.slug}`}
                      className="flex gap-4 rounded-xl border border-slate-200/90 bg-white p-3 transition-colors hover:border-amber-300/80 hover:bg-amber-50/40"
                    >
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {trip.imageUrl ? (
                          <Image
                            src={trip.imageUrl}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-snug text-slate-900">{trip.title}</p>
                        {trip.destination ? (
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="size-3 shrink-0" aria-hidden />
                            {trip.destination}
                          </p>
                        ) : null}
                        <span className="mt-2 inline-block text-sm font-medium text-amber-800">
                          View trip →
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="mt-14">
            <Link
              href="/blog"
              className="text-sm font-semibold text-amber-800 hover:underline"
            >
              ← Back to all posts
            </Link>
          </p>
        </div>
      </article>
    </>
  );
}
