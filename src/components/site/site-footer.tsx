import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/types/site-settings";
import type { TopTrip } from "@/lib/sanity/top-trips";

const FALLBACK_EMAIL = "support@exoambtravels.example";

type SiteFooterProps = {
  settings?: SiteSettings | null;
  topTrips?: TopTrip[];
};

export function SiteFooter({ settings, topTrips = [] }: SiteFooterProps) {
  const brand = settings?.siteTitle?.trim() || "Exoamb Travels";
  const logoSrc = settings?.logoUrl?.trim() || "/logo.png";
  const email = settings?.supportEmail?.trim() || FALLBACK_EMAIL;
  const phone = settings?.supportPhone?.trim();
  const address = settings?.addressLine?.trim();
  const ig = settings?.instagramUrl?.trim() || null;
  const x = settings?.twitterUrl?.trim() || null;
  const fb = settings?.facebookUrl?.trim() || null;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const waHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I'm interested in your group trips.")}`
    : null;

  return (
    <footer className="border-t border-slate-200/80 bg-slate-950 text-slate-300">
      <div className="section-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative size-10 overflow-hidden rounded-full bg-white">
              <Image src={logoSrc} alt={`${brand} logo`} fill className="object-contain p-1" sizes="40px" />
            </div>
            <p className="font-[family-name:var(--font-display)] text-lg font-medium text-white">{brand}</p>
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            High-conversion group trips with clear itineraries, transparent pricing, and a community
            you will want to travel with again.
          </p>
          <div className="flex flex-wrap gap-3">
            {ig && (
              <a
                href={ig}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-amber-500/90 hover:text-slate-950"
                aria-label="Instagram"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 7.2c-2.65 0-4.8 2.15-4.8 4.8s2.15 4.8 4.8 4.8 4.8-2.15 4.8-4.8-2.15-4.8-4.8-4.8zm0 7.95c-1.74 0-3.15-1.41-3.15-3.15S10.26 8.85 12 8.85s3.15 1.41 3.15 3.15-1.41 3.15-3.15 3.15zm6.3-8.55c0 .66-.54 1.2-1.2 1.2-.66 0-1.2-.54-1.2-1.2 0-.66.54-1.2 1.2-1.2.66 0 1.2.54 1.2 1.2zM12 4.8c2.48 0 2.78.01 3.76.06.96.05 1.48.21 1.82.35.46.18.79.4 1.14.75.35.35.57.68.75 1.14.14.34.3.86.35 1.82.05.98.06 1.28.06 3.76s-.01 2.78-.06 3.76c-.05.96-.21 1.48-.35 1.82-.18.46-.4.79-.75 1.14-.35.35-.68.57-1.14.75-.34.14-.86.3-1.82.35-.98.05-1.28.06-3.76.06s-2.78-.01-3.76-.06c-.96-.05-1.48-.21-1.82-.35-.46-.18-.79-.4-1.14-.75-.35-.35-.57-.68-.75-1.14-.14-.34-.3-.86-.35-1.82-.05-.98-.06-1.28-.06-3.76s.01-2.78.06-3.76c.05-.96.21-1.48.35-1.82.18-.46.4-.79.75-1.14.35-.35.68-.57 1.14-.75.34-.14.86-.3 1.82-.35.98-.05 1.28-.06 3.76-.06zm0-1.8c-2.52 0-2.83.01-3.82.06-.99.05-1.67.22-2.26.47-.61.24-1.13.57-1.65 1.09-.52.52-.85 1.04-1.09 1.65-.25.59-.42 1.27-.47 2.26-.05.99-.06 1.3-.06 3.82s.01 2.83.06 3.82c.05.99.22 1.67.47 2.26.24.61.57 1.13 1.09 1.65.52.52 1.04.85 1.65 1.09.59.25 1.27.42 2.26.47.99.05 1.3.06 3.82.06s2.83-.01 3.82-.06c.99-.05 1.67-.22 2.26-.47.61-.24 1.13-.57 1.65-1.09.52-.52.85-1.04 1.09-1.65.25-.59.42-1.27.47-2.26.05-.99.06-1.3.06-3.82s-.01-2.83-.06-3.82c-.05-.99-.22-1.67-.47-2.26-.24-.61-.57-1.13-1.09-1.65-.52-.52-1.04-.85-1.65-1.09-.59-.25-1.27-.42-2.26-.47-.99-.05-1.3-.06-3.82-.06z" />
                </svg>
              </a>
            )}
            {x && (
              <a
                href={x}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-amber-500/90 hover:text-slate-950"
                aria-label="X (Twitter)"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            )}
            {fb && (
              <a
                href={fb}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-amber-500/90 hover:text-slate-950"
                aria-label="Facebook"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full bg-emerald-600/80 text-white transition-colors hover:bg-emerald-500"
                aria-label="WhatsApp"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-400/90">
            Company
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/blog" className="transition-colors hover:text-white">
                Journal
              </Link>
            </li>
            <li>
              <Link href="/community" className="transition-colors hover:text-white">
                Community &amp; Host
              </Link>
            </li>
            <li>
              <Link href="/reviews" className="transition-colors hover:text-white">
                Reviews
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="transition-colors hover:text-white">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/legal/terms-and-conditions" className="transition-colors hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/legal/privacy-policy" className="transition-colors hover:text-white">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-400/90">
            Destinations
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/destinations" className="transition-colors hover:text-white">
                Browse all destinations
              </Link>
            </li>
            {topTrips.length > 0
              ? topTrips.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/trips/${t.slug}`} className="transition-colors hover:text-white">
                      {t.title}
                    </Link>
                  </li>
                ))
              : null}
            <li>
              <Link href="/trips" className="font-medium text-amber-300/90 hover:text-amber-200">
                View all trips →
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-400/90">
            Support
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-amber-500/80" />
              <a href={`mailto:${email}`} className="hover:text-white">
                {email}
              </a>
            </li>
            {phone ? (
              <li className="text-slate-400">
                <span className="text-slate-500">Phone: </span>
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-white">
                  {phone}
                </a>
              </li>
            ) : null}
            {waHref && (
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-emerald-400 hover:text-emerald-300"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp us
                </a>
              </li>
            )}
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-amber-500/80" />
              <span>{address || "Registered address on Contact page"}</span>
            </li>
            <li>
              <Link
                href="/legal/contact-us"
                className="inline-flex font-medium text-amber-300/90 hover:text-amber-200"
              >
                Contact us →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="section-shell flex flex-col items-center justify-between gap-3 py-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {brand}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/legal/terms-and-conditions" className="hover:text-slate-300">
              Terms
            </Link>
            <Link href="/legal/privacy-policy" className="hover:text-slate-300">
              Privacy
            </Link>
            <Link href="/legal/contact-us" className="hover:text-slate-300">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
