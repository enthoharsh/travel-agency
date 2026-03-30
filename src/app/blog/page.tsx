import type { Metadata } from "next";
import { BlogPostCard } from "@/components/blog/blog-post-card";
import { Reveal } from "@/components/ui/reveal";
import { getBlogPosts } from "@/lib/sanity/posts";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Travel Stories & Tips | The Nomad Project",
  description:
    "Guides, stories, and trip inspiration from The Nomad Project — group travel done right.",
  openGraph: {
    title: "Travel Stories & Tips | The Nomad Project",
    description:
      "Guides, stories, and trip inspiration from The Nomad Project — group travel done right.",
    url: `${getSiteUrl()}/blog`,
    type: "website",
  },
};

export const revalidate = 60;

export default async function BlogIndexPage() {
  const posts = await getBlogPosts();

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <section className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">Journal</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            Travel Stories &amp; Tips
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Inspiration for your next group adventure — with links to real departures when you are ready
            to book.
          </p>
        </Reveal>

        {posts.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-12 text-center text-slate-600">
            No posts yet. Add a <strong className="text-slate-800">Blog Post</strong> in Sanity Studio to
            publish here.
          </p>
        ) : (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <Reveal key={post.id} delayMs={i * 60}>
                <BlogPostCard post={post} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
