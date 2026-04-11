import type { Metadata } from "next";
import Link from "next/link";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Terms and Conditions | Exoamb Travels",
    description:
      "Booking, payment, cancellation, and conduct terms for Exoamb Travels group trips.",
    alternates: { canonical: `${siteUrl}/legal/terms-and-conditions` },
  };
}

const sections = [
  {
    title: "1. Booking and confirmation",
    content: [
      "A booking is confirmed only after your token payment is successfully processed via Razorpay. Seats are allocated strictly on a first-paid basis. Submitting an enquiry or filling out the booking form does not constitute a confirmed reservation.",
      "After your token is paid you will receive a confirmation email. Your full seat allocation will be verified by our team within 24 hours.",
    ],
  },
  {
    title: "2. Token and full payment",
    content: [
      "The token amount secures your seat(s) for the trip. It is a partial payment that will be adjusted against the total trip cost. The remaining balance must be paid by the due date communicated at the time of booking.",
      "Failure to pay the remaining balance by the communicated deadline may result in forfeiture of your token and release of your seat(s).",
    ],
  },
  {
    title: "3. Cancellations and refunds",
    content: [
      "Cancellations made more than 30 days before the trip departure may be eligible for a partial refund, subject to vendor commitments incurred at the time of cancellation.",
      "Cancellations within 30 days of departure are generally non-refundable as commitments to accommodation, transport, and activity vendors are typically locked by this point.",
      "In the event that Exoamb Travels cancels a trip due to insufficient registrations, force majeure, or safety concerns, all participants will receive a full refund or be offered the option to transfer to another departure.",
      "Exact refund percentages and timelines are communicated in writing at the time of booking for each specific trip.",
    ],
  },
  {
    title: "4. Traveler responsibilities",
    content: [
      "You are responsible for ensuring you hold a valid passport and all required visas for the countries visited. Exoamb Travels does not provide visa assistance and is not liable for entry refusals.",
      "You are responsible for obtaining adequate travel and medical insurance before departure. We strongly recommend insurance covering trip cancellation, medical evacuation, and personal liability.",
      "Travelers must disclose any medical conditions, allergies, or mobility requirements that may affect their participation. Withholding material information that impacts safety may result in removal from the trip without refund.",
    ],
  },
  {
    title: "5. Code of conduct",
    content: [
      "All travelers are expected to treat fellow travelers, hosts, guides, and local communities with respect. Behavior that endangers or disturbs others, or that violates local laws, may result in removal from the trip at the traveler's own expense and without refund.",
      "Exoamb Travels reserves the right to make reasonable changes to itineraries due to weather, safety, operational requirements, or other circumstances outside our control. No compensation is due for changes made for safety reasons.",
    ],
  },
  {
    title: "6. Liability",
    content: [
      "Exoamb Travels acts as a trip organizer and does not own or operate the vehicles, accommodations, or activity providers used on any given trip. Our liability for any loss, damage, or personal injury is limited to direct damages arising from our own negligence.",
      "We are not liable for losses arising from force majeure events including but not limited to natural disasters, government travel advisories, pandemics, or civil unrest.",
    ],
  },
  {
    title: "7. Changes to these terms",
    content: [
      "We reserve the right to update these Terms and Conditions at any time. Changes will be published on this page. For bookings already confirmed, the terms in effect at the time of payment apply unless otherwise agreed in writing.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-10 md:pt-14">
      <div className="mx-auto w-full max-w-3xl px-5">
        {/* Header */}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">Legal</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-slate-600">
          Last updated: <time dateTime="2025-01-01">January 2025</time>
        </p>
        <p className="mt-4 leading-relaxed text-slate-700">
          Please read these Terms and Conditions carefully before booking. By paying a token or completing
          a booking you agree to be bound by these terms.
        </p>

        {/* Sections */}
        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
              <div className="mt-3 space-y-3">
                {section.content.map((para, i) => (
                  <p key={i} className="leading-relaxed text-slate-700">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Questions block */}
        <div className="mt-12 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-6">
          <h2 className="text-base font-semibold text-slate-900">Have questions?</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            If anything here is unclear or you would like to discuss specific terms before booking, our
            team is happy to help.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-slate-800"
          >
            Contact us
          </Link>
        </div>

        {/* Related links */}
        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <Link
            href="/legal/privacy-policy"
            className="font-medium text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600"
          >
            Privacy Policy
          </Link>
          <Link
            href="/legal/contact-us"
            className="font-medium text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
