"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { SiteSettings } from "@/types/site-settings";
import { cn } from "@/lib/utils";
// import { Button } from "@/components/ui/button"; // Agar shadcn use kar rahe ho, nahi toh normal button use karo

const NAV_LINKS = [
  { href: "/trips", label: "Trips" },
  { href: "/destinations", label: "Destinations" },
  { href: "/blog", label: "Journal" },
  { href: "/community", label: "Community" },
];

type SiteNavbarProps = {
  settings?: SiteSettings | null;
};

export function SiteNavbar({ settings }: SiteNavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const isHome = pathname === "/";
  const brand = settings?.siteTitle?.trim() || "Exoamb Travels";
  const logoSrc = settings?.logoUrl?.trim() || "/logo.png";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const onHero = isHome && !scrolled && !isOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-in-out",
        onHero
          ? "bg-transparent py-4"
          : "border-b border-slate-200/60 bg-white/80 py-3 backdrop-blur-lg shadow-sm"
      )}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 md:px-6">
        {/* Logo Section */}
        <Link
          href="/"
          className={cn(
            "group flex items-center gap-2 text-lg font-semibold tracking-tight transition-colors",
            onHero ? "text-white" : "text-slate-900",
          )}
        >
          <span
            className={cn(
              "relative flex size-9 items-center justify-center overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-105",
              onHero
                ? "bg-white ring-1 ring-white/25"
                : "bg-white shadow-md shadow-orange-500/25",
            )}
          >
            <Image src={logoSrc} alt={`${brand} logo`} fill className="object-contain p-1" sizes="36px" priority />
          </span>
          <span className="font-[family-name:var(--font-display)] text-base font-medium tracking-tight md:text-lg">
            {brand}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                onHero 
                  ? "text-white/80 hover:bg-white/10 hover:text-white" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              )}
            >
              {item.label}
              {pathname === item.href && (
                <span className={cn(
                  "absolute inset-x-4 -bottom-1 h-0.5 rounded-full",
                  onHero ? "bg-amber-400" : "bg-orange-500"
                )} />
              )}
            </Link>
          ))}
          <Link
            href="/contact"
            className={cn(
              "ml-4 inline-flex min-h-[44px] items-center rounded-full px-5 py-2.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95",
              onHero
                ? "bg-white text-slate-900 shadow-xl"
                : "bg-slate-900 text-white shadow-md shadow-slate-900/20"
            )}
          >
            Contact
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
          className={cn(
            "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg md:hidden",
            onHero ? "text-white" : "text-slate-900",
          )}
        >
          {isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        id="mobile-nav-menu"
        className={cn(
          "absolute inset-x-0 top-full flex flex-col gap-4 border-b border-slate-200 bg-white p-6 shadow-xl transition-all duration-300 md:hidden",
          isOpen ? "translate-y-0 opacity-100" : "-translate-y-10 opacity-0 pointer-events-none"
        )}
      >
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3 py-2 text-lg font-medium transition-colors",
              pathname === item.href ? "bg-amber-50 text-amber-800" : "text-slate-900 hover:bg-slate-100",
            )}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/contact"
          className="btn-primary mt-2 w-full"
        >
          Contact Us
        </Link>
      </div>
    </header>
  );
}