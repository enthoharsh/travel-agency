import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "FAQs | Exoamb Travels",
    description:
      "Answers to the most common questions about our group trips — cancellations, payments, group size, packing, and more.",
    alternates: { canonical: `${siteUrl}/faqs` },
    openGraph: {
      title: "FAQs | Exoamb Travels",
      description: "Everything you need to know before booking your group trip.",
      url: `${siteUrl}/faqs`,
      type: "website",
    },
  };
}

type FAQ = { q: string; a: string };
type FaqSection = { category: string; items: FAQ[] };

const faqSections: FaqSection[] = [
  {
    category: "Booking & Payment",
    items: [
      {
        q: "How does the token booking system work?",
        a: "To secure your seat, you pay a token amount (a partial advance). The remaining balance is due before departure. The token amount is shown clearly on every trip page before you pay.",
      },
      {
        q: "Is the token amount refundable?",
        a: "Token amounts are non-refundable unless the trip is cancelled by us. In that case, you receive a full refund. For traveler-initiated cancellations, please refer to our Terms & Conditions for the applicable policy.",
      },
      {
        q: "When is the full balance due?",
        a: "The full remaining balance is typically due 21–30 days before departure. We will message you with the exact due date and payment link once you have secured your seat.",
      },
      {
        q: "Can I pay in instalments?",
        a: "We currently support token + final balance in two payments. Flexible instalment plans are available on request for trips above Rs. 75,000 — reach out to us directly.",
      },
      {
        q: "What payment methods do you accept?",
        a: "We use Razorpay, which supports UPI, credit/debit cards, net banking, and major wallets. All payments are secured and you receive a payment receipt via email.",
      },
    ],
  },
  {
    category: "The Trip",
    items: [
      {
        q: "How many people are in each group?",
        a: "We keep groups between 10 and 16 travelers. This size creates real chemistry without losing the personal experience. You will know everyone by name within the first day.",
      },
      {
        q: "Are these trips suitable for solo travelers?",
        a: "Absolutely — most of our travelers join solo. Groups are intentionally small and host-led, so you are never left to figure things out alone. Many solo travelers end up traveling with us again.",
      },
      {
        q: "What is included in the trip price?",
        a: "Inclusions vary per trip and are listed in detail on each trip page. Typically: accommodation, internal transfers, some meals, and guided experiences. Flights and personal expenses are usually excluded.",
      },
      {
        q: "What is not included?",
        a: "International flights, travel insurance, visa fees, personal shopping, and meals/drinks not on the itinerary are typically not included. The exclusions list on each trip page is exhaustive.",
      },
      {
        q: "What fitness level do I need?",
        a: "Our trips are rated easy-to-moderate. You should be comfortable walking 5–8 km per day on varied terrain. Trips with specific fitness requirements are noted in the itinerary.",
      },
      {
        q: "What should I pack?",
        a: "A detailed packing list is shared in the traveler group after you book. Generally: light layers, comfortable walking shoes, a day bag, and any destination-specific items (e.g. modest clothing for cultural sites in Central Asia).",
      },
    ],
  },
  {
    category: "Cancellation & Changes",
    items: [
      {
        q: "What is the cancellation policy?",
        a: "Token amounts are non-refundable. If you cancel 30+ days before departure, the remaining balance (if paid) is refunded minus processing fees. Cancellations within 30 days of departure are non-refundable. Full policy is in our Terms & Conditions.",
      },
      {
        q: "What if the trip is cancelled due to unforeseen circumstances?",
        a: "In the rare case we cancel a trip (e.g. safety concerns, insufficient bookings), all payments including the token are refunded in full within 7 business days.",
      },
      {
        q: "Can I transfer my seat to another person?",
        a: "Yes, seat transfers to another traveler are allowed up to 14 days before departure. Contact us with the new traveler's details and we will sort it out.",
      },
    ],
  },
  {
    category: "Before You Go",
    items: [
      {
        q: "Do I need travel insurance?",
        a: "We strongly recommend it. Travel insurance covering medical emergencies, trip cancellation, and lost luggage is advisable for all international trips. We can suggest providers if needed.",
      },
      {
        q: "Do I need a visa?",
        a: "Visa requirements depend on your nationality and destination. We share detailed visa guidance in the traveler group after booking. Indian passport holders get visa-on-arrival or e-visa for most of our current destinations.",
      },
      {
        q: "Will there be a WhatsApp group for my trip?",
        a: "Yes. Once your booking is confirmed, you will be added to a dedicated WhatsApp group for your departure. This is where we share updates, packing lists, itinerary changes, and you can connect with fellow travelers beforehand.",
      },
      {
        q: "How do I reach you if I have more questions?",
        a: "The fastest way is WhatsApp (link below) or the enquiry form on any trip page. We typically reply within a few hours on weekdays.",
      },
    ],
  },
];

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const waHref = whatsappNumber
  ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Hi! I have a question about your trips.")}`
  : null;

export default function FaqsPage() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-6 md:pt-10">
      <div className="section-shell max-w-3xl">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">
            Help centre
          </p>
          <h1 className="display-heading mt-2 text-3xl font-semibold md:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Everything you need to know before locking in your seat. If your question is not here, we are
            one message away.
          </p>
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500"
            >
              <MessageCircle className="size-4" />
              Ask us on WhatsApp
            </a>
          )}
        </Reveal>

        <div className="mt-12 space-y-12">
          {faqSections.map((section, si) => (
            <Reveal key={section.category} delayMs={si * 60}>
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                  {section.category}
                </h2>
                <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                  {section.items.map((item, qi) => (
                    <details
                      key={qi}
                      className="group px-6 py-4"
                    >
                      <summary className="flex cursor-pointer items-start justify-between gap-4 text-left">
                        <span className="text-sm font-semibold text-slate-900 leading-relaxed">{item.q}</span>
                        <ChevronDown
                          className="mt-0.5 size-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                          aria-hidden
                        />
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={100}>
          <div className="mt-12 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-6 text-center">
            <p className="font-semibold text-slate-900">Still have a question?</p>
            <p className="mt-2 text-sm text-slate-600">
              Our team is available on WhatsApp and via the contact form — typically responding within a few
              hours on working days.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-500"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp us
                </a>
              )}
              <Link href="/legal/contact-us" className="btn-dark">
                Contact form
              </Link>
              <Link href="/trips" className="btn-primary">
                Browse trips
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
