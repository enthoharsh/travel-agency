"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

export function SiteNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onHero = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-all duration-500 ease-out",
        onHero
          ? "border-transparent bg-gradient-to-b from-slate-950/50 to-transparent"
          : "border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:h-[4.25rem]">
        <Link
          href="/"
          className={cn(
            "group flex items-center gap-2 text-lg font-semibold tracking-tight transition-colors",
            onHero ? "text-white" : "text-slate-900",
          )}
        >
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105",
              onHero
                ? "bg-white/15 text-amber-300 ring-1 ring-white/25"
                : "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/25",
            )}
          >
            <Compass className="size-5" strokeWidth={2} />
          </span>
          <span className="font-[family-name:var(--font-display)] text-base font-medium tracking-tight md:text-lg">
            The Nomad Project
          </span>
        </Link>

        <nav className="flex items-center gap-1 md:gap-2">
          {[
            { href: "/trips", label: "Trips" },
            { href: "/blog", label: "Journal" },
            { href: "/community", label: "Community" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative px-3 py-2 text-sm font-medium transition-colors after:absolute after:bottom-1 after:left-3 after:right-3 after:h-px after:origin-left after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100",
                onHero ? "text-white/90 hover:text-white" : "text-slate-600 hover:text-slate-900",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/legal/contact-us"
            className={cn(
              "ml-1 inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]",
              onHero
                ? "bg-white text-slate-900 shadow-lg shadow-black/20 hover:bg-amber-50"
                : "bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md shadow-slate-900/20 hover:from-slate-800 hover:to-slate-700",
            )}
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
