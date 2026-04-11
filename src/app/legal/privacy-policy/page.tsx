import type { Metadata } from "next";
import Link from "next/link";
import { getSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  return {
    title: "Privacy Policy | Exoamb Travels",
    description: "How Exoamb Travels collects, uses, and protects your personal data.",
    alternates: { canonical: `${siteUrl}/legal/privacy-policy` },
  };
}

const sections = [
  {
    title: "1. What we collect",
    content: [
      "When you enquire about or book a trip, we collect your full name, email address, and phone number. For token payments, we also collect the details of each traveler in your booking (name, age, gender, and any special requirements you choose to provide).",
      "Payment transactions are handled entirely by Razorpay — we do not store card numbers or banking credentials on our servers.",
    ],
  },
  {
    title: "2. How we use your data",
    content: [
      "We use your contact details to confirm your booking, send trip updates, respond to enquiries, and provide on-trip support. Traveler details are used solely for itinerary planning and operator coordination (e.g., room assignments, activity registrations).",
      "With your consent, we may send you information about future trips or promotions. You can opt out at any time by replying STOP to any message or contacting us directly.",
    ],
  },
  {
    title: "3. Data sharing",
    content: [
      "We do not sell, rent, or trade your personal data. We share your information only where necessary to deliver your trip — for example, with local ground operators, accommodation partners, or government bodies (e.g., for visa or entry requirements).",
      "Our technology service providers (including Razorpay, MongoDB, and Sanity) may process your data under their own privacy policies and data-processing agreements.",
    ],
  },
  {
    title: "4. Data storage and security",
    content: [
      "Your data is stored on secure, access-controlled cloud infrastructure. We apply industry-standard safeguards including encryption in transit (HTTPS/TLS) and at rest.",
      "Access to booking data is restricted to authorised operations staff only. We retain booking records for a minimum of 3 years for accounting and legal compliance purposes.",
    ],
  },
  {
    title: "5. Your rights",
    content: [
      "You have the right to request access to the personal data we hold about you, request corrections, or ask us to delete your data where legally permissible.",
      "To exercise any of these rights, contact us at the email address below. We will respond within 30 days.",
    ],
  },
  {
    title: "6. Cookies",
    content: [
      "Our website uses minimal cookies — primarily for analytics and session management. We do not use third-party advertising cookies. You can disable cookies in your browser settings without affecting your ability to browse the site.",
    ],
  },
  {
    title: "7. Changes to this policy",
    content: [
      "We may update this Privacy Policy from time to time. Material changes will be communicated via email or a notice on this page. Continued use of our services after changes take effect constitutes your acceptance of the updated policy.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white pb-20 pt-10 md:pt-14">
      <div className="mx-auto w-full max-w-3xl px-5">
        {/* Header */}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700/90">Legal</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-slate-600">
          Last updated: <time dateTime="2025-01-01">January 2025</time>
        </p>
        <p className="mt-4 text-slate-700 leading-relaxed">
          Exoamb Travels (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) is committed to protecting your
          personal information and your right to privacy. This policy explains what data we collect, why
          we collect it, and how we protect it.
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

        {/* Contact block */}
        <div className="mt-12 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-6">
          <h2 className="text-base font-semibold text-slate-900">Questions about this policy?</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Reach out to our team and we will respond within two business days.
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
            href="/legal/terms-and-conditions"
            className="font-medium text-amber-700 underline decoration-amber-500/40 underline-offset-4 hover:text-amber-600"
          >
            Terms and Conditions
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
