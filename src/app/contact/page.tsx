import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, Phone, MapPin, Clock } from "lucide-react";
import { ContactForm } from "./contact-form";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Contact Us | Exoamb Travels",
    description:
      "Have a question about a trip or want to book? Reach out — our team typically responds within a few hours.",
    alternates: { canonical: `${siteUrl}/contact` },
    openGraph: {
      title: "Contact Us | Exoamb Travels",
      description: "Get in touch with Exoamb Travels team.",
      url: `${siteUrl}/contact`,
      type: "website",
    },
  };
}

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I'd love to know more about upcoming group trips.")}`
  : null;

export default function ContactPage() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-10 md:pt-14">
      <div className="section-shell">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">
            Get in touch
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            We&rsquo;d love to hear from you
          </h1>
          <p className="mt-3 text-slate-600 leading-relaxed">
            Thinking about a trip? Have a question about booking or a custom group? Just reach out — our
            team is responsive and friendly.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-5">
          {/* Left — contact info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Contact details</h2>
              <ul className="mt-5 space-y-4">
                <li className="flex items-start gap-3 text-sm">
                  <Mail className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-medium text-slate-900">Email</p>
                    <a
                      href="mailto:support@exoambtravels.example"
                      className="text-slate-600 hover:text-amber-700 transition-colors"
                    >
                      support@exoambtravels.example
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <Phone className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-medium text-slate-900">Phone</p>
                    <a
                      href="tel:+919000000000"
                      className="text-slate-600 hover:text-amber-700 transition-colors"
                    >
                      +91 90000-00000
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-medium text-slate-900">Address</p>
                    <p className="text-slate-600">Registered business address, India</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 text-sm">
                  <Clock className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-medium text-slate-900">Response time</p>
                    <p className="text-slate-600">Within 2–6 hours on working days</p>
                  </div>
                </li>
              </ul>
            </div>

            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50 p-5 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <MessageCircle className="size-5" />
                </div>
                <div>
                  <p className="font-semibold text-emerald-900">Chat on WhatsApp</p>
                  <p className="text-sm text-emerald-700">Fastest way to reach us</p>
                </div>
              </a>
            )}

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">Quick links</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/trips" className="text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600">
                    Browse upcoming trips →
                  </Link>
                </li>
                <li>
                  <Link href="/faqs" className="text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600">
                    Frequently asked questions →
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms-and-conditions" className="text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600">
                    Booking terms →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Right — form */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-semibold text-slate-900">Send us a message</h2>
              <p className="mt-1 text-sm text-slate-600">
                Fill in your details and we&apos;ll get back to you shortly.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
