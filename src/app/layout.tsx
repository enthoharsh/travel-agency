import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNavbar } from "@/components/site/site-navbar";
import { getSiteSettings } from "@/lib/sanity/site-settings";
import { getTopTrips } from "@/lib/sanity/top-trips";
import { getSiteUrl } from "@/lib/site-url";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  const brand = siteSettings?.siteTitle?.trim() || "Exoamb Travels";
  const logo = siteSettings?.logoUrl?.trim() || "/logo.png";
  return {
    metadataBase: new URL(getSiteUrl()),
    title: `${brand} | Group Trips and Adventures`,
    description:
      "Discover high-energy group trips with clear itineraries, transparent pricing, and smooth token booking.",
    icons: {
      icon: logo,
      shortcut: logo,
      apple: logo,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteSettings, topTrips] = await Promise.all([getSiteSettings(), getTopTrips()]);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <SiteNavbar settings={siteSettings} />
        <main className="flex-1 pt-16">{children}</main>
        <SiteFooter settings={siteSettings} topTrips={topTrips} />
      </body>
    </html>
  );
}
