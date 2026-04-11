import Link from "next/link";
import Image from "next/image";
import { Home, Map, MessageCircle } from "lucide-react";

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I need some help finding something on your website.")}`
  : null;

export default function NotFound() {
  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-5 py-20">
      <Image
        src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=80&auto=format&fit=crop"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/70 to-slate-950/90" />

      <div className="relative z-10 mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/90">
          404 — Page not found
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-5xl font-semibold leading-tight tracking-tight text-white md:text-7xl">
          Lost?
        </h1>
        <p className="mt-4 text-lg font-medium text-slate-200">
          Even the best explorers take a wrong turn sometimes.
        </p>
        <p className="mt-2 text-slate-300/90">
          The page you are looking for does not exist or may have moved.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-lg transition-all hover:scale-105 hover:bg-amber-50 active:scale-95"
          >
            <Home className="size-4" />
            Back to home
          </Link>
          <Link
            href="/trips"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:scale-105 hover:border-white/50 hover:bg-white/20 active:scale-95"
          >
            <Map className="size-4" />
            Browse trips
          </Link>
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-emerald-600 px-7 py-3 text-sm font-semibold text-white shadow-md transition-all hover:scale-105 hover:bg-emerald-500 active:scale-95"
            >
              <MessageCircle className="size-4" />
              WhatsApp us
            </a>
          )}
        </div>

        <p className="mt-10 text-sm text-slate-400">
          Need help?{" "}
          <Link
            href="/contact"
            className="font-medium text-amber-300 underline decoration-amber-500/40 underline-offset-4 transition-colors hover:text-amber-200"
          >
            Contact our team
          </Link>
        </p>
      </div>
    </div>
  );
}
