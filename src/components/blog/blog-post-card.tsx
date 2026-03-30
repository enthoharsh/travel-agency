import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";
import type { BlogPostListItem } from "@/types/blog";

function formatDate(iso: string | null) {
  if (!iso) return "Draft";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function BlogPostCard({ post }: { post: BlogPostListItem }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-200/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-200/80 hover:shadow-md hover:shadow-amber-900/5">
      <Link href={`/blog/${post.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          {post.coverUrl ? (
            <Image
              src={post.coverUrl}
              alt=""
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-amber-50/80 text-sm text-slate-400">
              The Nomad Project
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Calendar className="size-3.5 shrink-0" aria-hidden />
            {formatDate(post.publishedAt)}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-slate-900 group-hover:text-amber-900">
            {post.title}
          </h2>
          {post.excerpt ? (
            <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
          ) : null}
          <span className="mt-4 inline-flex text-sm font-semibold text-amber-800 group-hover:underline">
            Read article →
          </span>
        </div>
      </Link>
    </article>
  );
}
